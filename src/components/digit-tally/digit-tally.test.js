import { render, fireEvent, screen } from '@testing-library/react';
import { List, Map } from '../../lib/not-mutable';
import { modelHelpers } from '../../lib/sudoku-model';
import DigitTally, { countPlacedDigits } from './digit-tally';

const cells = List([
    Map({ digit: '1', isGiven: true }),
    Map({ digit: '1', isGiven: false }),
    Map({ digit: '2', isGiven: true }),
    Map({ digit: '0', innerPencils: List(['1', '3']) }),
]);

test('counts givens and entered digits, not candidate marks', () => {
    const counts = countPlacedDigits(cells);
    expect(counts['1']).toBe(2);
    expect(counts['2']).toBe(1);
    expect(counts['3']).toBe(0);
});

test('clicking the tally requests highlighting rather than digit entry', () => {
    const onHighlight = jest.fn();
    const {rerender} = render(<DigitTally cells={cells} matchDigit="0" onHighlight={onHighlight} width={300} />);
    const button = screen.getByRole('button', {name: 'Highlight 1: 2 placed, 7 remaining'});
    fireEvent.click(button);
    expect(onHighlight).toHaveBeenCalledWith('1');
    rerender(<DigitTally cells={cells} matchDigit="1" onHighlight={onHighlight} width={300} />);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    rerender(<DigitTally cells={cells} matchDigit="1" onHighlight={onHighlight} width={300} disabled />);
    fireEvent.click(button);
    expect(onHighlight).toHaveBeenCalledTimes(1);
});

test('highlight changes only matchDigit, leaving selection and undo history intact', () => {
    const grid = Map({cells, matchDigit: '0', focusIndex: 2, undoList: List(['previous'])});
    const highlighted = modelHelpers.toggleMatchDigit(grid, '1');
    expect(highlighted.get('matchDigit')).toBe('1');
    expect(highlighted.get('cells')).toBe(cells);
    expect(highlighted.get('focusIndex')).toBe(2);
    expect(highlighted.get('undoList')).toBe(grid.get('undoList'));
    expect(modelHelpers.toggleMatchDigit(highlighted, '1').get('matchDigit')).toBe('0');
    expect(modelHelpers.toggleMatchDigit(grid, '0')).toBe(grid);
});
