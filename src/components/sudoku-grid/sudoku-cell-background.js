function cellHasPencilledDigit(cell, d, simplePencilMarking) {
    return cell.get('innerPencils').includes(d) || (!simplePencilMarking && cell.get('outerPencils').includes(d));
}

export function cellMatchesDigit(cell, matchDigit, showPencilmarks, simplePencilMarking) {
    return /^[1-9]$/.test(matchDigit || '') &&
        (cell.get('digit') === matchDigit ||
            (showPencilmarks && cellHasPencilledDigit(cell, matchDigit, simplePencilMarking)));
}

export default function SudokuCellBackground({cell, dim, cellSize, matchDigit, showPencilmarks, simplePencilMarking, showColors = true, highlightMode = 'original', presetColor}) {
    // Presets are view-only; the puzzle's original annotation is never modified.
    const bgColorCode = !showColors ? '1' :
        presetColor !== undefined ? presetColor :
        showPencilmarks ? cell.get('colorCode') : '1';
    const bgClasses = [ 'cell-bg' ];
    if (cell.get('isGiven')) {
        bgClasses.push('given');
    }
    if (cell.get('isSelected')) {
        bgClasses.push('selected');
    }
    if (cell.get('errorMessage') !== undefined) {
        bgClasses.push('error');
    }
    const matched = cellMatchesDigit(cell, matchDigit, showPencilmarks, simplePencilMarking);
    if (matched) bgClasses.push('matched');
    const inset = cellSize * 0.075;
    const corner = cellSize * 0.23;
    const x = dim.x + inset;
    const y = dim.y + inset;
    const right = dim.x + cellSize - inset;
    const bottom = dim.y + cellSize - inset;
    return (
        <g className={bgClasses.join(' ')}
            data-cell-index={dim.index}
            data-row={dim.row}
            data-col={dim.col}
            data-box={dim.box}
            data-ring={dim.ring}
        >
            <rect
                className={`color-code-${bgColorCode}`}
                x={dim.x}
                y={dim.y}
                width={cellSize}
                height={cellSize}
            />
            <rect
                className="cell-select-match-overlay"
                x={dim.x}
                y={dim.y}
                width={cellSize}
                height={cellSize}
            />
            {matched && (highlightMode === 'border' || highlightMode === 'border-digit') &&
                <rect className="match-border" x={x} y={y}
                    width={cellSize - 2 * inset} height={cellSize - 2 * inset} />}
            {matched && highlightMode === 'corners' &&
                <path className="match-corners" d={`M${x} ${y + corner} V${y} H${x + corner}
                    M${right - corner} ${y} H${right} V${y + corner}
                    M${right} ${bottom - corner} V${bottom} H${right - corner}
                    M${x + corner} ${bottom} H${x} V${bottom - corner}`} />}
        </g>
    );
}
