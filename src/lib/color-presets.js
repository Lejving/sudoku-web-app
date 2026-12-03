// Static set-equivalence coloring presets. No puzzle values are inspected.
// Use the existing yellow (4) and purple (6) palette entries.
export function presetColorCode(preset, index) {
    if (preset !== 'regular' && preset !== 'shifted') return undefined;
    const r = Math.floor(index / 9) + 1;
    const c = index % 9 + 1;
    const inMiddle = n => n >= 4 && n <= 6;
    if (preset === 'regular') {
        const outer = n => n <= 2 || n >= 8;
        if (outer(r) && outer(c)) return '4';
        if (r >= 3 && r <= 7 && c >= 3 && c <= 7 &&
            (r === 3 || r === 7 || c === 3 || c === 7)) return '6';
    } else {
        const innerCorner = n => n === 2 || n === 3 || n === 7 || n === 8;
        const edge = n => n === 1 || n === 9;
        if (innerCorner(r) && innerCorner(c)) return '4';
        if ((edge(r) && (edge(c) || inMiddle(c))) ||
            (edge(c) && inMiddle(r))) return '6';
    }
    // While viewing a preset, show only its two sets.
    return '1';
}
