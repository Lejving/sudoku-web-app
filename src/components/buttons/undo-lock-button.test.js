import { render, screen, fireEvent } from '@testing-library/react';
import UndoLockButton from './undo-lock-button';

test('button indicates lock state and number of undoable actions', () => {
    const onToggle = jest.fn();
    const {rerender} = render(<UndoLockButton undoDepth={3} onToggle={onToggle} />);
    const button = screen.getByRole('button', {name: 'Undo lock'});
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(<UndoLockButton lockDepth={3} undoDepth={5} onToggle={onToggle} />);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.title).toContain('2 actions until lock');
});
