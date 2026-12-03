import TimerWithPause from '../timer-with-pause/timer-with-pause';
import MenuButton from '../buttons/menu-button';
import SettingsButton from '../buttons/settings-button';
import HintButton from '../buttons/hint-button';
import FullscreenButton from '../buttons/fullscreen-button';
import ToggleColorsButton from '../buttons/toggle-colors-button';
import HighlightModeButton from '../buttons/highlight-mode-button';
import UndoLockButton from '../buttons/undo-lock-button';


import './status-bar.css';

const stopPropagation = (e) => e.stopPropagation();


function SiteLink () {
    return (
        <div className="site-link">
            <a href="https://sudokuexchange.com/">
                <svg className="site-domain-image" version="1.1" viewBox="0 0 650 120" title="SudokuExchange.com">
                    <use href="#site-domain" />
                </svg>
            </a>
        </div>
    );
}

function StatusBar ({
    showTimer, startTime, intervalStartTime, endTime, pausedAt, hintsUsedCount,
    showPencilmarks, menuHandler, pauseHandler, initialDigits, showColors, toggleColors, highlightMode, cycleHighlightMode, colorPreset,
    undoLockDepth, undoDepth, toggleUndoLock, undoLockDisabled
}) {
    const timer = showTimer
        ? (
            <TimerWithPause
                startTime={startTime}
                intervalStartTime={intervalStartTime}
                endTime={endTime}
                pausedAt={pausedAt}
                pauseHandler={pauseHandler}
                hintsUsedCount={hintsUsedCount}
            />
        )
        : null;
    return (
        <div className="status-bar" onMouseDown={stopPropagation}>
            <SiteLink />
            {timer}
            <div className="status-bar-buttons">
                <ToggleColorsButton showColors={showColors} onToggle={toggleColors} />
                <HighlightModeButton mode={highlightMode} onCycle={cycleHighlightMode} />
                <UndoLockButton lockDepth={undoLockDepth} undoDepth={undoDepth}
                    onToggle={toggleUndoLock} disabled={undoLockDisabled} />
                <FullscreenButton />
                <HintButton menuHandler={menuHandler} />
                <SettingsButton menuHandler={menuHandler} />
                <MenuButton
                    initialDigits={initialDigits}
                    colorPreset={colorPreset}
                    showPencilmarks={showPencilmarks}
                    menuHandler={menuHandler}
                />
            </div>
        </div>
    );
}

export default StatusBar;
