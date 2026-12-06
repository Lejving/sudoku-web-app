import { render, fireEvent, screen } from '@testing-library/react';
import App from './app';
import { encodePuzzle, decodePuzzle } from '../../lib/puzzle-codec';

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
    expect(decodePuzzle(new URLSearchParams(window.location.search).get('p')).edgeMarks).toBe('0hX');
    expect(container.querySelector('.edge-clue-target')).not.toBeInTheDocument();
});

test('compressed link reconstructs the original givens and edge clues', () => {
    const code = encodePuzzle({initialDigits: '2' + '0'.repeat(80), edgeMarks: '0hX.0vV'});
    window.history.replaceState(null, '', '/?p=' + code);
    const {container} = render(<App />);
    expect(container.querySelector('.mode-solve')).toBeInTheDocument();
    expect(container.querySelector('#main-grid .edge-clue-symbol')).toHaveTextContent('X');
    expect(container.querySelector('#main-grid .digit.given')).toHaveTextContent('2');
});
