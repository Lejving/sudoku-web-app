export default function UndoLockButton({lockDepth, undoDepth, onToggle, disabled}) {
    const locked = Number.isInteger(lockDepth);
    const remaining = locked ? Math.max(0, undoDepth - lockDepth) : 0;
    const label = locked
        ? `Undo lock active: ${remaining} actions until lock. Click to unlock.`
        : 'Undo lock: protect the current history. Click to lock.';
    return (
        <button id="undo-lock-button" type="button" aria-label="Undo lock"
            aria-pressed={locked} title={label} onClick={onToggle} disabled={disabled}
            onMouseDown={e => e.preventDefault()}
            onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
            }}>
            <svg className="button-icon" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M8 16 L2 22 L8 28 M3 22 H17 C26 22 28 31 21 35 H13"
                    stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"
                    strokeLinejoin="round" fill="none" />
                <rect x="25" y="21" width="21" height="19" rx="3"
                    fill={locked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" />
                <path d={locked ? 'M29 21 V15 A6.5 6.5 0 0 1 42 15 V21' :
                    'M29 21 V15 A6.5 6.5 0 0 1 42 15'}
                    fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <circle cx="35.5" cy="30" r="2" fill={locked ? 'var(--background-color)' : 'currentColor'} />
            </svg>
        </button>
    );
}
