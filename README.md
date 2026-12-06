This project implements the Sudoku web app used on [SudokuExchange.com](https://sudokuexchange.com).

Features include:

* Enter a puzzle into a blank grid (e.g: transcribe a printed puzzle)
* Check that the puzzle has a unique solution (in case you made a typo)
* Share a puzzle as a link [like this](https://sudokuexchange.com/play/?s=000001230123008040804007650765000000000000000000000123012300804080400765076500000)
* Two types of pencilmarks (for Snyder notation and doubles/triples or simple candidate lists)
* Cell colouring
* An optional dark mode theme
* Keyboard shortcuts for desktop browsers (including Ctrl-Z/Y Undo/Redo)
* Touchscreen support for mobile or tablet browsers
* Help option on the menu to access user guide
* Multi-cell selections for entering pencil marks
* Flexible display: scales up to huge screens or down to small screens, adapts
  automatically to portrait vs landscape orientation, and supports full screen mode
  to remove distractions
* Configurable options so you can turn on the features you find helpful and turn
  off the features you find annoying
* Free to use and no ads
* Full source code available

## Copyright and License

This software is copyright (c) 2019 Grant McLean <grant@mclean.net.nz> and is
released as free software under the terms of the GNU Affero General Public
License (AGPL) version 3 or later.  You may use, copy, modify and share the
software under the terms of that license.

## Puzzle finder
The Pages build imports a randomized-order sample of the public-domain
[SudokuExchange puzzle bank](https://github.com/grantm/sudoku-exchange-puzzle-bank)
at commit d8c8ebaee0c08c412cfba96af1923dfa61c83317. Easy/Medium/Hard use
the original ratings; Expert is 5.0–6.9 and Master is 7.0+.
A subset is analyzed using the experimental GPL-3.0-or-later
[HoDoKu TypeScript port](https://github.com/gil/HoDoKu-ts/tree/e5b01c91b9dca647a5cf276d69f311a1517c7fcb).
The exact corresponding analyzer source is available at that link;
the build serves its license as hodoku-license.txt. Technique matches refer
to a completed logical solver path, not techniques proven unavoidable.
The app can analyze additional puzzles in a web worker on demand.
Sudoku X uses a separate diagonal-aware generator, uniqueness solver and
approximate technique-based grading. The five X tiers are not Sukaku ratings.
For local development the Pages workflow shows the commands required to
generate public/puzzle-bank.json and public/puzzle-analyzer.js.

## Custom edge clues
Enter a new puzzle and select X, V, a white/black dot, or an inequality, then click a shared edge. Select Digits to return to normal input. Marks are carried into solve mode, saved puzzles and share URLs. They are visual only: the app skips uniqueness checks, hints and automatic completion for these puzzles. Standard row, column and box conflict checks and automatic candidate calculation remain available. Automatic candidates do not enforce custom edge clues. Variant rules must be verified by the player.

## Compact puzzle links
With Shorten links enabled (default), puzzles use a versioned URL-safe binary code in `?p=1…`. The code includes givens, diagonal mode, difficulty and all custom edge markings. Old `?s=...` links remain supported. No server or lookup registry is needed. Progress is kept separately in local storage using the existing puzzle save keys.

Use Menu > Copy board as ASCII to copy the current board (including entered digits, edge clues and pencil marks) as plain text.
