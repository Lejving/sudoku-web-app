export const HIGHLIGHT_MODES = [
    { id: 'original', label: 'Original' },
    { id: 'border', label: 'Thick border' },
    { id: 'corners', label: 'Corners' },
    { id: 'digit', label: 'Matching digits' },
    { id: 'border-digit', label: 'Border + digits' },
    { id: 'dim', label: 'Dim non-matches' },
    { id: 'strong', label: 'Strong highlight' },
];

export function nextHighlightMode(current) {
    const index = HIGHLIGHT_MODES.findIndex(mode => mode.id === current);
    return HIGHLIGHT_MODES[(index + 1) % HIGHLIGHT_MODES.length].id;
}
