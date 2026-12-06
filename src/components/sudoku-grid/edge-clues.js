import { EDGE_SYMBOLS, parseEdgeMarks } from '../../lib/edge-marks';
export default function EdgeClues({dim, value, tool, onPlace}) {
    const marks = parseEdgeMarks(value);
    const edges = [];
    for (let index = 0; index < 81; index++) {
        const cell = dim.cell[index];
        for (const direction of ['h', 'v']) {
            if ((direction === 'h' && index % 9 === 8) || (direction === 'v' && index >= 72)) continue;
            const key = index + direction;
            const mark = marks[key];
            if (!mark && !tool) continue;
            const x = cell.x + (direction === 'h' ? dim.cellSize : dim.cellSize / 2);
            const y = cell.y + (direction === 'v' ? dim.cellSize : dim.cellSize / 2);
            const rotate = direction === 'v' && (mark === 'L' || mark === 'G');
            edges.push(<g key={key} transform={'translate(' + x + ' ' + y + ')'} className="edge-clue">
                {mark && <g pointerEvents="none">
                    <circle r="20" className="edge-clue-bg" fill="var(--background-color, white)"/>
                    <text className="edge-clue-symbol" fontSize="36" fill="var(--given-digit-color, black)" textAnchor="middle" dominantBaseline="central"
                        transform={rotate ? 'rotate(90)' : undefined}>{EDGE_SYMBOLS[mark]}</text>
                </g>}
                {tool && <rect x={-23} y={-23} width={46} height={46} rx={4}
                    className="edge-clue-target" fill="transparent" role="button" tabIndex={0}
                    aria-label={'Place clue at ' + cell.location + ' ' + (direction === 'h' ? 'right' : 'below')}
                    onPointerDown={e => { if(e.button !== 0) return; e.stopPropagation(); e.preventDefault(); onPlace(key); }}
                    onMouseDown={e => e.stopPropagation()}
                    onTouchStart={e => e.stopPropagation()}
                    onTouchMove={e => e.stopPropagation()}
                    onTouchEnd={e => e.stopPropagation()}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); onPlace(key); } }}
                />}
            </g>);
        }
    }
    return <g className="edge-clues" pointerEvents={tool ? 'auto' : 'none'}>{edges}</g>;
}
