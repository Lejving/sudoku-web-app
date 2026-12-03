import { render } from '@testing-library/react';
import { Map, List } from 'immutable';
import SudokuCellBackground from './sudoku-cell-background';

test('hiding manual colors preserves match and selection overlays and restores colors', () => {
    const cell = Map({
        colorCode: '7',
        digit: '0',
        innerPencils: List(['1']),
        outerPencils: List(),
        isSelected: true,
    });
    const dim = { index: 0, x: 0, y: 0 };
    const background = showColors => (
        <svg>
            <SudokuCellBackground cell={cell} dim={dim} cellSize={100}
                matchDigit="1" showPencilmarks={true}
                simplePencilMarking={true} showColors={showColors} />
        </svg>
    );
    const { container, rerender } = render(background(true));
    expect(container.querySelector('.cell-bg.selected.matched .color-code-7')).toBeTruthy();
    rerender(background(false));
    expect(container.querySelector('.cell-bg.selected.matched .color-code-1')).toBeTruthy();
    expect(container.querySelector('.cell-select-match-overlay')).toBeTruthy();
    expect(cell.get('colorCode')).toBe('7');
    rerender(background(true));
    expect(container.querySelector('.cell-bg.selected.matched .color-code-7')).toBeTruthy();
});
