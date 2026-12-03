const allDigits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

function SudokuCellOuterPencilMarks({cell, dim, cellSize, offsets, emphasizedDigit}) {
    const pm = cell.get('outerPencils');
    if (cell.get('digit') !== '0' || pm.size === 0) {
        return null;
    }
    const fontSize = 26 * cellSize / 100;
    let i = 0;
    const marks = allDigits
        .filter(d => pm.includes(d))
        .map((d) => {
            const offset = offsets[i++];
            return (
                <text
                    key={offset.key}
                    x={dim.x + offset.x}
                    y={dim.y + offset.y}
                    fontSize={fontSize}
                    className={d === emphasizedDigit ? 'match-digit-emphasis' : undefined}
                    textAnchor="middle"
                >
                    {d}
                </text>
            );
        });
    return <g className="outer-pencil">{marks}</g>;
}

function SudokuCellInnerPencilMarks({cell, dim, cellSize, emphasizedDigit}) {
    const pm = cell.get('innerPencils');
    if (cell.get('digit') !== '0' || pm.size === 0) {
        return null;
    }
    const fontSize = 26 * cellSize / 100;
    const digits = allDigits.filter(d => pm.includes(d)).join('');
    return (
        <text
            className="inner-pencil"
            x={dim.x + 49 * cellSize / 100}
            y={dim.y + 61 * cellSize / 100}
            fontSize={fontSize}
            textAnchor="middle"
        >
            {emphasizedDigit && digits.includes(emphasizedDigit)
                ? digits.split('').map(d => <tspan key={d} className={d === emphasizedDigit ? 'match-digit-emphasis' : undefined}>{d}</tspan>)
                : digits}
        </text>
    );
}

function SudokuCellSimplePencilMarks({cell, dim, cellSize, offsets, emphasizedDigit}) {
    const pm = cell.get('innerPencils');
    if (cell.get('digit') !== '0' || pm.size === 0) {
        return null;
    }
    const fontSize = 26 * cellSize / 100;
    const marks = allDigits
        .filter(d => pm.includes(d))
        .map((d) => {
            const offset = offsets[d];
            return (
                <text
                    key={d}
                    x={dim.x + offset.x}
                    y={dim.y + offset.y}
                    fontSize={fontSize}
                    className={d === emphasizedDigit ? 'match-digit-emphasis' : undefined}
                    textAnchor="middle"
                >
                    {d}
                </text>
            );
        });
    return <g className="outer-pencil">{marks}</g>;
}

export default function SudokuCellPencilMarks({simplePencilMarking, cell, dim, cellSize, pencilOffsets, emphasizedDigit}) {
    if (simplePencilMarking) {
        return <SudokuCellSimplePencilMarks cell={cell} dim={dim} cellSize={cellSize} offsets={pencilOffsets} emphasizedDigit={emphasizedDigit}/>
    }
    else {
        return <>
            <SudokuCellOuterPencilMarks cell={cell} dim={dim} cellSize={cellSize} offsets={pencilOffsets} emphasizedDigit={emphasizedDigit}/>
            <SudokuCellInnerPencilMarks cell={cell} dim={dim} cellSize={cellSize} emphasizedDigit={emphasizedDigit} />
        </>;
    }
}
