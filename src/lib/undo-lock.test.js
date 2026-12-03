import { newSudokuModel, modelHelpers, SETTINGS } from './sudoku-model';

const initialDigits = '000001230123008040804007650765000000000000000000000123012300804080400765076500000';
const newGrid = () => newSudokuModel({initialDigits, skipCheck: true});
function place(grid, index, digit) {
    return modelHelpers.updateSelectedCells(modelHelpers.applySelectionOp(grid, 'setSelection', index), 'setDigit', digit);
}

test('1000 undo attempts cannot cross the lock, and unlocking restores older history', () => {
    let grid = place(newGrid(), 0, '6');
    const checkpoint = grid.get('currentSnapshot');
    grid = modelHelpers.toggleUndoLock(grid);
    expect(grid.get('undoLockDepth')).toBe(1);
    grid = place(grid, 1, '5');
    grid = place(grid, 2, '7');
    for (let i = 0; i < 1000; i++) grid = modelHelpers.undoOneAction(grid);
    expect(grid.get('currentSnapshot')).toBe(checkpoint);
    expect(grid.get('undoList').size).toBe(1);
    expect(grid.get('redoList').size).toBe(2);
    expect(modelHelpers.undoOneAction(grid)).toBe(grid);
    grid = modelHelpers.redoOneAction(grid);
    expect(grid.get('undoList').size).toBe(2);
    grid = modelHelpers.undoOneAction(grid);
    grid = modelHelpers.toggleUndoLock(grid);
    expect(grid.get('undoLockDepth')).toBeUndefined();
    grid = modelHelpers.undoOneAction(grid);
    expect(grid.get('currentSnapshot')).toBe('');
});

test('a lock at depth zero works and restart clears the lock', () => {
    let grid = modelHelpers.toggleUndoLock(newGrid());
    expect(grid.get('undoLockDepth')).toBe(0);
    grid = place(grid, 0, '6');
    grid = modelHelpers.undoOneAction(grid);
    expect(grid.get('currentSnapshot')).toBe('');
    expect(grid.get('undoLockDepth')).toBe(0);
    grid = modelHelpers.applyRestart(grid);
    expect(grid.get('undoLockDepth')).toBeUndefined();
});

test('new actions after undo preserve the lock and discard the old redo branch', () => {
    let grid = modelHelpers.toggleUndoLock(place(newGrid(), 0, '6'));
    grid = place(grid, 1, '5');
    grid = modelHelpers.undoOneAction(grid);
    grid = place(grid, 2, '7');
    expect(grid.get('redoList').size).toBe(0);
    grid = modelHelpers.undoOneAction(grid);
    expect(modelHelpers.undoOneAction(grid)).toBe(grid);
    expect(grid.get('undoLockDepth')).toBe(1);
});

test('a saved puzzle preserves the undo boundary', () => {
    let grid = modelHelpers.toggleUndoLock(place(newGrid(), 0, '6'));
    grid = grid.set('settings', {...grid.get('settings'), [SETTINGS.autoSave]: true});
    grid = place(grid, 1, '5');
    modelHelpers.persistPuzzleState(grid);
    const key = grid.get('puzzleStateKey');
    try {
        let restored = modelHelpers.restoreFromPuzzleState(newGrid(), key);
        expect(restored.get('undoLockDepth')).toBe(1);
        restored = modelHelpers.undoOneAction(restored);
        expect(modelHelpers.undoOneAction(restored)).toBe(restored);
    } finally {
        localStorage.removeItem(key);
    }
});
