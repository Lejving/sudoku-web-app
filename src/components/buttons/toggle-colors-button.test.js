import { useState } from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import ToggleColorsButton from './toggle-colors-button';

test('color toggle reflects its state and switches in both directions', () => {
    function TestButton() {
        const [visible, setVisible] = useState(true);
        return <ToggleColorsButton showColors={visible} onToggle={() => setVisible(v => !v)} />;
    }
    render(<TestButton />);
    const button = screen.getByRole('button', { name: 'Show cell colors' });
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
});
