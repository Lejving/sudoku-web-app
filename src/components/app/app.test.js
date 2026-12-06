import { render, fireEvent, screen } from '@testing-library/react';
import App from './app';

beforeEach(() => {
    localStorage.clear();
});
afterEach(() => {
    window.history.replaceState(null, '', '/');
});

test('direct variant link renders marks in solve mode', () => {
    window.history.replaceState(null, '', '/?s=' + '0'.repeat(81) + '&m=0hX.0vV');
    const {container} = render(<App />);
    expect(container.querySelector('.mode-solve')).toBeInTheDocument();
    expect(Array.from(container.querySelectorAll('#main-grid .edge-clue-symbol'), node => node.textContent)).toEqual(['X', 'V']);
});

test('starting a manually entered variant preserves edge clues and updates the URL', () => {
    window.history.replaceState(null, '', '/');
    const {container} = render(<App />);
    fireEvent.click(screen.getByRole('button', {name:'Enter a new puzzle'}));
    fireEvent.click(screen.getByRole('button', {name:'X', exact:true}));
    fireEvent.keyDown(screen.getByRole('button', {name:'Place clue at R1C1 right'}), {key:'Enter'});
    expect(container.querySelector('#main-grid .edge-clue-symbol')).toHaveTextContent('X');
    fireEvent.click(screen.getByRole('link', {name:'Start'}));
    expect(container.querySelector('.mode-solve')).toBeInTheDocument();
    expect(container.querySelector('#main-grid .edge-clue-symbol')).toHaveTextContent('X');
    expect(new URLSearchParams(window.location.search).get('m')).toBe('0hX');
    expect(container.querySelector('.edge-clue-target')).not.toBeInTheDocument();
});
