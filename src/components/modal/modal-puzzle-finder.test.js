import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ModalPuzzleFinder from './modal-puzzle-finder';

test('random rerolls visible filters, surprise conceals them, and only Start searches', async () => {
    const originalFetch = global.fetch;
    const randomSpy = jest.spyOn(Math,'random').mockReturnValue(0);
    global.fetch = jest.fn().mockResolvedValue({
        ok:true, json:async()=>({classic:[{digits:'1'.repeat(81),level:'hard',
            techniques:['NAKED_SINGLE','X_WING','SKYSCRAPER']}],diagonal:[]}),
    });
    try {
        render(<ModalPuzzleFinder modalHandler={jest.fn()} />);
        fireEvent.click(screen.getByRole('button',{name:'Technique finder'}));
        const start=screen.getByRole('button',{name:'Start puzzle'});
        await waitFor(()=>expect(start.disabled).toBe(false));
        const custom=screen.getByRole('button',{name:'Custom'});
        const random=screen.getByRole('button',{name:'Random!'});
        const surprise=screen.getByRole('button',{name:'Surprise me!'});
        const difficulty=screen.getByLabelText('Difficulty');
        expect(custom.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(random);
        expect(random.getAttribute('aria-pressed')).toBe('true');
        expect(difficulty.value).toBe('hard');
        expect([screen.getByLabelText('X-Wing').value,screen.getByLabelText('Skyscraper').value]).toContain('required');
        const readFilters=()=>Array.from(document.querySelectorAll('.finder-technique select')).map(s=>s.value);
        const first=readFilters();
        fireEvent.click(random);
        expect(readFilters()).not.toEqual(first);
        expect(screen.queryByText(/No unplayed puzzles/)).toBeNull();
        fireEvent.click(surprise);
        expect(surprise.getAttribute('aria-pressed')).toBe('true');
        expect(difficulty.value).toBe('hidden');
        expect(difficulty.selectedOptions[0].textContent).toBe('?');
        expect(difficulty.disabled).toBe(true);
        expect(screen.getByText('? required · ? excluded')).toBeTruthy();
        expect(screen.queryByLabelText('X-Wing')).toBeNull();
        fireEvent.click(surprise);
        expect(screen.getByText('? required · ? excluded')).toBeTruthy();
        fireEvent.click(custom);
        expect(difficulty.disabled).toBe(false);
        expect(screen.getByLabelText('X-Wing')).toBeTruthy();
        fireEvent.change(difficulty,{target:{value:'easy'}});
        expect(screen.queryByText(/No unplayed puzzles/)).toBeNull();
        fireEvent.click(start);
        expect(screen.getByText(/No unplayed puzzles/)).toBeTruthy();
    } finally { randomSpy.mockRestore();global.fetch=originalFetch; }
});
