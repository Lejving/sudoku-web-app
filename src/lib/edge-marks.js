// Compact canonical edge clues: zero-based cell index, h (right) or v (down), symbol.
export const EDGE_SYMBOLS = {X: 'X', V: 'V', W: '○', B: '●', L: '<', G: '>'};
export function parseEdgeMarks(value) {
    const marks = {};
    if (typeof value !== 'string') return marks;
    for (const token of value.slice(0, 1000).split('.')) {
        const match = /^(0|[1-9][0-9]?)([hv])([XVWBLG])$/.exec(token);
        if (!match) continue;
        const index = Number(match[1]);
        const direction = match[2];
        if (index >= 81 || (direction === 'h' && index % 9 === 8) ||
            (direction === 'v' && index >= 72)) continue;
        marks[index + direction] = match[3];
    }
    return marks;
}
export function normalizeEdgeMarks(value) {
    const marks = parseEdgeMarks(value);
    return Object.keys(marks).sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b))
        .map(key => key + marks[key]).join('.');
}
export function toggleEdgeMark(value, key, symbol) {
    const marks = parseEdgeMarks(value);
    if (symbol === 'erase' || marks[key] === symbol) delete marks[key];
    else if (Object.prototype.hasOwnProperty.call(EDGE_SYMBOLS, symbol)) marks[key] = symbol;
    return normalizeEdgeMarks(Object.keys(marks).map(k => k + marks[k]).join('.'));
}
export function edgeMarkQuery(value) {
    const marks = normalizeEdgeMarks(value);
    return marks ? '&m=' + encodeURIComponent(marks) : '';
}
export function puzzleSaveKey(digits, diagonal, edgeMarks) {
    const marks = normalizeEdgeMarks(edgeMarks);
    return (diagonal ? 'save-x-' : 'save-') + digits + (marks ? '-m-' + marks : '');
}
