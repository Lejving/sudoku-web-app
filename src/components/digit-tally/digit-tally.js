import './digit-tally.css';

const digits = '123456789'.split('');

export function countPlacedDigits(cells) {
    const counts = Object.fromEntries(digits.map(digit => [digit, 0]));
    cells.forEach(cell => {
        const digit = cell.get('digit');
        if (/^[1-9]$/.test(digit)) counts[digit]++;
    });
    return counts;
}

export default function DigitTally({cells, matchDigit, onHighlight, disabled, width}) {
    const counts = countPlacedDigits(cells);
    return (
        <section className="digit-tally" aria-label="Digit tally" style={{width}}
            onMouseDown={e => e.stopPropagation()}>
            <div className="digit-tally-label">Digits remaining</div>
            <div className="digit-tally-buttons">
                {digits.map(digit => {
                    const placed = counts[digit];
                    const remaining = Math.max(0, 9 - placed);
                    const status = placed > 9 ? 'excess' : placed === 9 ? 'complete' : '';
                    const active = digit === matchDigit;
                    const countLabel = placed > 9 ? `+${placed - 9}` : remaining;
                    const label = `Highlight ${digit}: ${placed} placed, ${remaining} remaining${placed > 9 ? ', too many placed' : ''}`;
                    return (
                        <button key={digit} type="button" className={`digit-tally-button ${status}`}
                            aria-label={label} aria-pressed={active} title={label}
                            disabled={disabled} onClick={() => onHighlight(digit)}
                            onMouseDown={e => e.preventDefault()}
                            onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
                            }}>
                            <span className="tally-digit">{digit}</span>
                            <span className="tally-count">{countLabel}</span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
