import {normalizeEdgeMarks, toggleEdgeMark, edgeMarkQuery, puzzleSaveKey} from './edge-marks';
test('validates, deduplicates and sorts clues', () => {
    expect(normalizeEdgeMarks('7hV.8hX.72vV.0vX.0hV.7hX.80hV.1vZ')).toBe('0hV.0vX.7hX');
});
test('places, replaces and removes a clue', () => {
    expect(toggleEdgeMark('', '0h', 'X')).toBe('0hX');
    expect(toggleEdgeMark('0hX', '0h', 'V')).toBe('0hV');
    expect(toggleEdgeMark('0hV', '0h', 'V')).toBe('');
    expect(toggleEdgeMark('0hV', '0h', 'erase')).toBe('');
    expect(toggleEdgeMark('', '8h', 'X')).toBe('');
});
test('preserves classic keys while distinguishing variant puzzles', () => {
    expect(puzzleSaveKey('abc', false, '')).toBe('save-abc');
    expect(puzzleSaveKey('abc', true, '')).toBe('save-x-abc');
    expect(puzzleSaveKey('abc', false, '0hX')).not.toBe(puzzleSaveKey('abc', false, '0hV'));
    expect(edgeMarkQuery('0hX')).toBe('&m=0hX');
});
