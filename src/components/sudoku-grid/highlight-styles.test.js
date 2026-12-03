import { render } from '@testing-library/react';
import { Map, List } from 'immutable';
import SudokuCellBackground from './sudoku-cell-background';
import SudokuCellPencilMarks from './sudoku-cell-pencil-marks';

const cell = Map({digit: '0', colorCode: '7', innerPencils: List(['1', '3']), outerPencils: List()});
const dim = {index: 0, x: 0, y: 0};

test('border and corners follow matching digits without removing manual color', () => {
    const background = (highlightMode, matchDigit) => <svg>
        <SudokuCellBackground cell={cell} dim={dim} cellSize={100} matchDigit={matchDigit}
            showPencilmarks={true} simplePencilMarking={true} highlightMode={highlightMode} />
    </svg>;
    const {container, rerender} = render(background('border', '1'));
    expect(container.querySelector('.match-border')).toBeTruthy();
    expect(container.querySelector('.color-code-7')).toBeTruthy();
    rerender(background('corners', '1'));
    expect(container.querySelector('.match-corners')).toBeTruthy();
    expect(container.querySelector('.match-border')).toBeNull();
    rerender(background('corners', '2'));
    expect(container.querySelector('.match-corners')).toBeNull();
});

test('only the matching inner candidate is emphasized', () => {
    const {container} = render(<svg><SudokuCellPencilMarks cell={cell} dim={dim} cellSize={100}
        simplePencilMarking={false} pencilOffsets={[]} emphasizedDigit="1" /></svg>);
    expect(container.querySelector('.match-digit-emphasis').textContent).toBe('1');
    expect(container.querySelectorAll('.match-digit-emphasis')).toHaveLength(1);
    expect(container.querySelector('.inner-pencil').textContent).toBe('13');
});
