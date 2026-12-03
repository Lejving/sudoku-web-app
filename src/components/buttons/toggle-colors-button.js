export default function ToggleColorsButton({showColors, onToggle}) {
    const label = showColors ? 'Hide cell colors' : 'Show cell colors';
    const handleKeyDown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
        }
    };
    return (
        <button id="toggle-colors-button" type="button" title={label}
            aria-label="Show cell colors" aria-pressed={showColors}
            onClick={onToggle} onKeyDown={handleKeyDown}>
            <svg className="button-icon" viewBox="0 0 48 48" aria-hidden="true">
                <g stroke="currentColor" strokeWidth="2">
                    <rect x="7" y="7" width="15" height="15" rx="2" fill="#ffffb6" />
                    <rect x="26" y="7" width="15" height="15" rx="2" fill="#c8f7ff" />
                    <rect x="7" y="26" width="15" height="15" rx="2" fill="#caf9ca" />
                    <rect x="26" y="26" width="15" height="15" rx="2" fill="#f1dbff" />
                </g>
                {!showColors && <>
                    <path d="M5 5 L43 43" stroke="var(--background-color)" strokeWidth="8" />
                    <path d="M5 5 L43 43" stroke="currentColor" strokeWidth="4" />
                </>}
            </svg>
        </button>
    );
}
