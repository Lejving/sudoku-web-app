import { HIGHLIGHT_MODES, nextHighlightMode } from '../../lib/highlight-modes';

export default function HighlightModeButton({mode, onCycle}) {
    const index = HIGHLIGHT_MODES.findIndex(item => item.id === mode);
    const current = HIGHLIGHT_MODES[index] || HIGHLIGHT_MODES[0];
    const next = HIGHLIGHT_MODES.find(item => item.id === nextHighlightMode(mode));
    const label = `Highlight: ${current.label}. Click for ${next.label}.`;
    return (
        <button id="highlight-mode-button" type="button" title={label}
            aria-label={label} onClick={onCycle}
            onMouseDown={e => e.preventDefault()}
            onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
            }}>
            <svg className="button-icon" viewBox="0 0 48 48" aria-hidden="true">
                <rect x="4" y="4" width="40" height="40" rx="5"
                    stroke="currentColor" strokeWidth="2" fill={mode === 'strong' ? '#6797ed' : mode === 'original' ? '#c8dbff' : 'none'} />
                {(mode === 'border' || mode === 'border-digit') &&
                    <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="4" />}
                {mode === 'corners' && <path d="M8 17 V8 H17 M31 8 H40 V17 M40 31 V40 H31 M17 40 H8 V31"
                    stroke="currentColor" strokeWidth="3" fill="none" />}
                {mode === 'dim' && <rect x="4" y="4" width="40" height="40" rx="5" fill="currentColor" opacity=".22" />}
                <text x="24" y="31" fontSize="21" fontWeight="bold"
                    textAnchor="middle" fill="currentColor">{index + 1}</text>
            </svg>
        </button>
    );
}
