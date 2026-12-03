import { HIGHLIGHT_MODES, nextHighlightMode } from './highlight-modes';

test('cycles through all seven styles and returns to original', () => {
    let mode = 'original';
    const visited = [];
    for (let i = 0; i < HIGHLIGHT_MODES.length; i++) {
        visited.push(mode);
        mode = nextHighlightMode(mode);
    }
    expect(visited).toEqual(HIGHLIGHT_MODES.map(item => item.id));
    expect(new Set(visited).size).toBe(7);
    expect(mode).toBe('original');
});
