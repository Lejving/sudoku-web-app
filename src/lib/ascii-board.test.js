import { boardAsAscii } from './ascii-board';
import { newSudokuModel, modelHelpers } from './sudoku-model';

test('copies the current digits, edge clues and candidates without solving', () => {
    let grid = newSudokuModel({initialDigits:'2'+'0'.repeat(80), edgeMarks:'0hX.0vV.1hW.1vG'});
    grid = modelHelpers.applySelectionOp(grid, 'setSelection', 1);
    grid = modelHelpers.updateSelectedCells(grid, 'setDigit', '3');
    grid = modelHelpers.applySelectionOp(grid, 'setSelection', 2);
    grid = modelHelpers.updateSelectedCells(grid, 'toggleInnerPencilMark', '4');
    const ascii = boardAsAscii(grid);
    expect(ascii).toContain('| 2 X 3 o . ');
    expect(ascii).toContain('+-V-+-^-+');
    expect(ascii).toContain('Givens: r1c1=2');
    expect(ascii).toContain('r1c3: center=4');
    expect(ascii.split('\n').slice(0,19).every(line => line.length === 37)).toBe(true);
    expect(/^[\x00-\x7f]*$/.test(ascii)).toBe(true);
});
