import { parseEdgeMarks } from './edge-marks';

const asciiSymbol = {X:'X', V:'V', W:'o', B:'*', L:'<', G:'>'};
function symbol(mark, vertical) {
    if (vertical && mark === 'L') return 'v';
    if (vertical && mark === 'G') return '^';
    return asciiSymbol[mark];
}
function coordinate(index) {
    return 'r' + (Math.floor(index / 9) + 1) + 'c' + (index % 9 + 1);
}
export function boardAsAscii(grid) {
    const cells = grid.get('cells').toArray();
    const marks = parseEdgeMarks(grid.get('edgeMarks'));
    const lines = [];
    function separator(row) {
        const strong = row % 3 === 0;
        return '+' + Array.from({length: 9}, (_, col) => {
            const mark = row > 0 && row < 9 && symbol(marks[(row - 1) * 9 + col + 'v'], true);
            const dash = strong ? '=' : '-';
            return mark ? dash + mark + dash : dash.repeat(3);
        }).join('+') + '+';
    }
    for (let row = 0; row < 9; row++) {
        lines.push(separator(row));
        let line = '|';
        for (let col = 0; col < 9; col++) {
            const index = row * 9 + col;
            const digit = cells[index].get('digit');
            line += ' ' + (digit === '0' ? '.' : digit) + ' ';
            line += col === 8 ? '|' : symbol(marks[index + 'h'], false) || (col % 3 === 2 ? '|' : ':');
        }
        lines.push(line);
    }
    lines.push(separator(9));
    if (grid.get('diagonal')) lines.push('Both main diagonals contain 1-9.');
    if (Object.keys(marks).length) lines.push('Edge symbols: X, V, o = white dot, * = black dot, < > ^ v = inequalities.');
    const givens = cells.filter(c => c.get('isGiven')).map(c => coordinate(c.get('index')) + '=' + c.get('digit'));
    if (givens.length) lines.push('Givens: ' + givens.join(' '));
    const notes = cells.filter(c => c.get('digit') === '0').map(c => {
        const inner = c.get('innerPencils').toArray().sort().join('');
        const outer = c.get('outerPencils').toArray().sort().join('');
        if (!inner && !outer) return '';
        return coordinate(c.get('index')) + ':' + (inner ? ' center=' + inner : '') + (outer ? ' corner=' + outer : '');
    }).filter(Boolean);
    if (notes.length) lines.push('Pencil marks:', ...notes);
    return lines.join('\n');
}
