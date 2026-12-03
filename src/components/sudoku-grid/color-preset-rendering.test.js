import { render } from '@testing-library/react';
import { Map, List } from 'immutable';
import SudokuCellBackground from './sudoku-cell-background';

test('a preset can be shown, hidden and removed without changing annotations', () => {
    const cell = Map({digit: '0', colorCode: '7', innerPencils: List(), outerPencils: List()});
    const dim = {index: 0, x: 0, y: 0};
    const background = (presetColor, showColors) => <svg>
        <SudokuCellBackground cell={cell} dim={dim} cellSize={100} showPencilmarks={true}
            simplePencilMarking={true} presetColor={presetColor} showColors={showColors} />
    </svg>;
    const {container, rerender} = render(background('4', true));
    expect(container.querySelector('.color-code-4')).toBeTruthy();
    rerender(background('4', false));
    expect(container.querySelector('.color-code-1')).toBeTruthy();
    rerender(background(undefined, true));
    expect(container.querySelector('.color-code-7')).toBeTruthy();
    expect(cell.get('colorCode')).toBe('7');
});
