import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ModalPuzzleFinder from './modal-puzzle-finder';

test('mode and technique selection do not launch a search; Start puzzle does', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
        ok: true, json: async () => ({classic: [], diagonal: []}),
    });
    try {
        render(<ModalPuzzleFinder modalHandler={jest.fn()} />);
        fireEvent.click(screen.getByRole('button', {name:'Technique finder'}));
        const start = screen.getByRole('button', {name:'Start puzzle'});
        await waitFor(() => expect(start.disabled).toBe(false));
        const strict = screen.getByRole('button', {name:'Strict'});
        const random = screen.getByRole('button', {name:'Random!'});
        const surprise = screen.getByRole('button', {name:'Surprise me!'});
        expect(strict.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(random);
        expect(random.getAttribute('aria-pressed')).toBe('true');
        expect(strict.getAttribute('aria-pressed')).toBe('false');
        expect(screen.queryByText(/Mark at least one technique/)).toBeNull();
        fireEvent.click(start);
        expect(screen.getByText(/Mark at least one technique/)).toBeTruthy();
        fireEvent.change(screen.getByLabelText('X-Wing', {selector:'select'}), {target:{value:'required'}});
        fireEvent.click(strict);
        expect(screen.queryByText(/No unplayed puzzles/)).toBeNull();
        fireEvent.click(surprise);
        expect(surprise.getAttribute('aria-pressed')).toBe('true');
        expect(screen.queryByText(/No unplayed puzzles/)).toBeNull();
        fireEvent.click(start);
        expect(screen.getByText(/No unplayed puzzles/)).toBeTruthy();
    } finally { global.fetch = originalFetch; }
});
