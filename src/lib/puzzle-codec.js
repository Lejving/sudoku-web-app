import { parseEdgeMarks, normalizeEdgeMarks, edgeMarkQuery } from './edge-marks';
import { expandPuzzleDigits } from './string-utils';

// V1: bit-packed puzzle definition (not progress). The leading 1 is the format version.
// Header: diagonal, difficulty (3 bits), sparse digits, edges present, bitmap edges, XV-only.
// Digit positions and edge positions use fixed ordering; all trailing padding must be zero.
const SYMBOLS = 'XVWBLG';
const EDGES = [];
for (let i = 0; i < 81; i++) {
    if (i % 9 !== 8) EDGES.push(i + 'h');
    if (i < 72) EDGES.push(i + 'v');
}
function writer() {
    let bits = '';
    return {
        put(n, width) { bits += n.toString(2).padStart(width, '0'); },
        finish() {
            const padded = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
            let raw = '';
            for (let i = 0; i < padded.length; i += 8) raw += String.fromCharCode(parseInt(padded.slice(i, i + 8), 2));
            return '1' + btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
    };
}
function reader(code) {
    if (typeof code !== 'string' || !/^1[A-Za-z0-9_-]{2,180}$/.test(code)) throw Error('Unsupported or invalid puzzle code');
    const raw = atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
    const bits = Array.from(raw, c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('');
    let pos = 0;
    return {
        get(width) {
            if (pos + width > bits.length) throw Error('Incomplete puzzle code');
            const value = parseInt(bits.slice(pos, pos + width), 2);
            pos += width;
            return value;
        },
        done() {
            if (bits.length - pos >= 8 || /1/.test(bits.slice(pos))) throw Error('Invalid puzzle padding');
        }
    };
}
export function encodePuzzle({initialDigits, diagonal = false, edgeMarks = '', difficultyLevel = ''}) {
    if (!/^\d{81}$/.test(initialDigits || '')) throw Error('Expected 81 puzzle digits');
    const digits = Array.from(initialDigits, Number);
    const givens = digits.map((digit, index) => ({digit, index})).filter(x => x.digit);
    const marks = parseEdgeMarks(edgeMarks);
    const marked = EDGES.map((key, index) => ({key, index, symbol: marks[key]})).filter(e => e.symbol);
    const sparse = 7 + 11 * givens.length < 324;
    const bitmap = marked.length > 17;
    const xv = marked.length > 0 && marked.every(e => 'XV'.includes(e.symbol));
    const difficulty = /^[1-5]$/.test(String(difficultyLevel)) ? Number(difficultyLevel) : 0;
    const w = writer();
    w.put(diagonal ? 1 : 0, 1); w.put(difficulty, 3); w.put(sparse ? 1 : 0, 1);
    w.put(marked.length ? 1 : 0, 1); w.put(bitmap ? 1 : 0, 1); w.put(xv ? 1 : 0, 1);
    if (sparse) {
        w.put(givens.length, 7);
        givens.forEach(({digit, index}) => { w.put(index, 7); w.put(digit, 4); });
    } else digits.forEach(d => w.put(d, 4));
    if (marked.length) {
        if (bitmap) EDGES.forEach(key => w.put(marks[key] ? 1 : 0, 1));
        else w.put(marked.length, 8);
        marked.forEach(({index, symbol}) => {
            if (!bitmap) w.put(index, 8);
            w.put(SYMBOLS.indexOf(symbol), xv ? 1 : 3);
        });
    }
    return w.finish();
}
export function decodePuzzle(code) {
    const r = reader(code);
    const diagonal = !!r.get(1), difficulty = r.get(3), sparse = !!r.get(1);
    const hasEdges = !!r.get(1), bitmap = !!r.get(1), xv = !!r.get(1);
    if (difficulty > 5 || (!hasEdges && (bitmap || xv))) throw Error('Invalid puzzle header');
    const digits = Array(81).fill(0);
    if (sparse) {
        const count = r.get(7);
        if (count > 81) throw Error('Too many givens');
        let previous = -1;
        for (let i = 0; i < count; i++) {
            const index = r.get(7), digit = r.get(4);
            if (index >= 81 || index <= previous || digit < 1 || digit > 9) throw Error('Invalid given');
            digits[index] = digit; previous = index;
        }
    } else {
        for (let i = 0; i < 81; i++) {
            const d = r.get(4);
            if (d > 9) throw Error('Invalid digit');
            digits[i] = d;
        }
    }
    const marks = [];
    if (hasEdges) {
        const positions = bitmap ? EDGES.map((_, i) => r.get(1) ? i : -1).filter(i => i >= 0) : null;
        const count = positions ? positions.length : r.get(8);
        if (!count || count > EDGES.length) throw Error('Invalid edge count');
        let previous = -1;
        for (let i = 0; i < count; i++) {
            const index = positions ? positions[i] : r.get(8), symbol = r.get(xv ? 1 : 3);
            if (index >= EDGES.length || index <= previous || symbol >= SYMBOLS.length) throw Error('Invalid edge');
            marks.push(EDGES[index] + SYMBOLS[symbol]); previous = index;
        }
    }
    r.done();
    return {initialDigits: digits.join(''), diagonal, difficultyLevel: difficulty ? String(difficulty) : '', edgeMarks: normalizeEdgeMarks(marks.join('.'))};
}
export function puzzleQuery(definition, shorten = true) {
    const {initialDigits, diagonal, difficultyLevel, edgeMarks} = definition;
    if (shorten && /^\d{81}$/.test(initialDigits || '')) return '?p=' + encodePuzzle(definition);
    return '?s=' + encodeURIComponent(initialDigits || '') + (diagonal ? '&x=1' : '') +
        (difficultyLevel ? '&d=' + encodeURIComponent(difficultyLevel) : '') + edgeMarkQuery(edgeMarks);
}
export function puzzleDefinition(params) {
    if (params.has('p')) return decodePuzzle(params.get('p'));
    return {initialDigits: params.get('s'), difficultyLevel: params.get('d'), diagonal: params.get('x') === '1', edgeMarks: params.get('m')};
}
export function fullDigits(value) {
    return /^\d{81}$/.test(value || '') ? value : expandPuzzleDigits(value || '');
}
