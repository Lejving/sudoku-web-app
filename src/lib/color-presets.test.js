import { presetColorCode } from './color-presets';

const indexes = Array.from({length: 81}, (_, i) => i);
const colors = preset => indexes.map(i => presetColorCode(preset, i));
const cellsOf = (preset, code) => indexes.filter(i => presetColorCode(preset, i) === code)
    .map(i => `r${Math.floor(i / 9) + 1}c${i % 9 + 1}`);

test.each(['regular', 'shifted'])('%s has two disjoint 16-cell sets', preset => {
    const result = colors(preset);
    expect(result.filter(c => c === '4')).toHaveLength(16);
    expect(result.filter(c => c === '6')).toHaveLength(16);
    expect(result.filter(c => c === '1')).toHaveLength(49);
});

test('regular preset has the outside corner blocks and center ring', () => {
    expect(cellsOf('regular', '4')).toEqual([
        'r1c1','r1c2','r1c8','r1c9','r2c1','r2c2','r2c8','r2c9',
        'r8c1','r8c2','r8c8','r8c9','r9c1','r9c2','r9c8','r9c9'
    ]);
    expect(cellsOf('regular', '6')).toEqual([
        'r3c3','r3c4','r3c5','r3c6','r3c7','r4c3','r4c7','r5c3',
        'r5c7','r6c3','r6c7','r7c3','r7c4','r7c5','r7c6','r7c7'
    ]);
});

test('shifted preset has the inner corner blocks and outside edge set', () => {
    expect(cellsOf('shifted', '4')).toEqual([
        'r2c2','r2c3','r2c7','r2c8','r3c2','r3c3','r3c7','r3c8',
        'r7c2','r7c3','r7c7','r7c8','r8c2','r8c3','r8c7','r8c8'
    ]);
    expect(cellsOf('shifted', '6')).toEqual([
        'r1c1','r1c4','r1c5','r1c6','r1c9','r4c1','r4c9','r5c1',
        'r5c9','r6c1','r6c9','r9c1','r9c4','r9c5','r9c6','r9c9'
    ]);
});

test('no active preset leaves manual colors alone', () => {
    expect(colors(null)).toEqual(indexes.map(() => undefined));
});

test.each(['regular','shifted'])('%s balances the Sudoku row/column and box incidence coefficients', preset => {
    const lines = preset === 'regular' ? [3,7] : [1,9];
    for (const i of indexes) {
        const row = Math.floor(i / 9) + 1;
        const col = i % 9 + 1;
        const cornerBox = (row <= 3 || row >= 7) && (col <= 3 || col >= 7);
        const difference = Number(cornerBox) - Number(lines.includes(row)) - Number(lines.includes(col));
        expect(presetColorCode(preset,i)).toBe(difference === 1 ? '4' : difference === -1 ? '6' : '1');
    }
});
