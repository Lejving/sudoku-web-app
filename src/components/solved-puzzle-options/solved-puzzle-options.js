import { useCallback, useState } from 'react';
import { TECHNIQUE_GROUPS } from '../../lib/puzzle-search';

import { secondsAsHMS } from '../../lib/string-utils';

import "./solved-puzzle-options.css";


export default function SolvedPuzzleOptions({elapsedTime, hintsUsedCount, menuHandler, initialDigits}) {
    const [revealTechniques, setRevealTechniques] = useState(false);
    let techniques = [];
    try { techniques = JSON.parse(sessionStorage.getItem('puzzle-techniques:' + initialDigits) || '[]'); } catch (error) { /* storage optional */ }
    const names = new Map(TECHNIQUE_GROUPS.flatMap(group => group.items));
    const clickHandler = useCallback(
        e => {
            const menuAction = e.target.dataset.menuAction;
            if (menuAction) {
                e.preventDefault();
                menuHandler(menuAction);
            }
        },
        [menuHandler]
    );
    const hintCount = hintsUsedCount > 0
        ? (
            <span className="hints-used-final"><br />
                with {`${hintsUsedCount} hint${hintsUsedCount === 1 ? "" : "s"} used`}
            </span>
        )
        : null;
    return (
        <div className="solved-puzzle-options" onClick={clickHandler}>
            <p>Puzzle solved in {secondsAsHMS(elapsedTime)}{hintCount}</p>
            {Array.isArray(techniques) && techniques.length > 0 && <div>
                <button type="button" onClick={() => setRevealTechniques(v => !v)}>{revealTechniques ? 'Hide' : 'Show'} analyzer techniques</button>
                {revealTechniques && <p className="solved-techniques">{techniques.map(t => names.get(t) || t.replaceAll('_', ' ')).join(' · ')}</p>}
            </div>}
            <button data-menu-action="show-share-modal">Share this puzzle</button>
            <button data-menu-action="restart-puzzle">Restart this puzzle</button>
            <button data-menu-action="show-puzzle-finder">Find another puzzle</button>
            <a href="./" className="btn">New puzzle</a>
        </div>
    )
}
