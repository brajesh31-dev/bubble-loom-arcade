# Bubble Loom Arcade

![Original pearlescent glass bubble illustration](site/loom.svg)

**A quiet original 4 × 4 glass-bubble puzzle.** Activate a cell to reverse that cell and its orthogonal neighbors. Clear all sixteen bubbles to win. Play with a mouse, touch or keyboard; request a mathematically exact hint when you want one, undo a move, or reset the chosen pattern.

There is no timer, audio, account, tracking, payment, wager, reward economy, multiplayer service or personal data. The visual design uses original layered CSS bubbles and a decorative hand-authored SVG. The board state is a real deterministic puzzle, not a picture of gameplay.

## Start locally

Node 20+ runs the native model tests without an outside dependency. Serve the static folder over ordinary HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the local level catalogue is fetched over HTTP. Runtime, model, catalogue, CSS and artwork have deterministic content-version references. No remote runtime service is used.

## How to play

Every cell is either bubble present or quiet. Activating any cell reverses its own state and that of its immediately adjacent up/down/left/right cells, where they exist. Corners affect three cells, noncorner edges four, interior cells five. Diagonals never change and rows do not wrap. A quiet cell may be activated just like a present bubble. The goal is an entirely quiet plate, not to avoid touching empty cells.

1. Select one of three original starting patterns. Quiet Crossing begins with six bubbles. Pearl Frame and Tidal Weave each begin with twelve in different arrangements.
2. Touch, click or focus a cell and press Space or Enter to toggle its cross. Arrow keys move focus without a move; Home/End reach current row ends, Ctrl+Home/End reach board ends.
3. The move count tracks the current path. Undo restores the previous plate and subtracts one from that count. Undo can retain the latest 256 steps. Reset restores the original selected pattern with zero moves and clears hint/history.
4. Choose Find a hint to calculate an exact minimum remaining move count for the current board and highlight one suggested cell. This is optional; no move is played automatically. A hint becomes stale after an action, so it clears when you move, undo or reset. Request another if wanted.
5. With all sixteen cells quiet, the board is locked: native cell buttons are disabled, win receipt appears, and further cell activation cannot mutate the solved plate. Undo or Reset makes it playable again. Selecting another level begins a new puzzle.

## Original level patterns

Coordinates here use one-based row and column. The underlying row-major bit index starts from zero.

| Pattern | Initial present bubbles | Minimum moves from start | Original generated mask |
|---|---:|---:|---:|
| Quiet Crossing | 6 | 2 | 19506 |
| Pearl Frame | 12 | 4 | 63903 |
| Tidal Weave | 12 | 6 | 31167 |

Each pattern was created by applying a small, authored move list to the quiet board. This makes it solvable by construction. The exact minimum is established separately by exhaustive search, not inferred from how a pattern was drawn. For example, Quiet Crossing can be solved by Row 2 Column 2 then Row 3 Column 3. Undo after winning restores the penultimate board with five bubbles and one move. The two denser levels can be played using the hint system or unaided.

### Why the hint is exact

The same move twice cancels, and toggling operations commute. Every possible continuation therefore reduces to the parity of the sixteen available moves. The solver enumerates all 65,536 binary move masks, selects minimum-popcount masks that clear the current board, and resolves equal minima by the lowest numerical mask. It recommends the lowest-index move in that mask. The computation occurs only when Hint is first requested and is cached in local memory for subsequent requests. The board's state does not change during the computation.

```text
16 Boolean cell states
         |
activate a self + orthogonal cross
         |
 parity XOR + exact move path + undo
     /                    \
 current plate             clear-board win
     |
 explicit hint request
     |
 all 2^16 parity masks / exact minimum / one cell
```

The [model guide](docs/MODEL.md) gives the precise coordinate semantics, proof, tie rule, history cap and independently enumerated oracle. No external optimization service is used.

## Verified hosted preview

The first complete 28-file source snapshot ([177f027d207a2999bd53c1decc7977f1d79892b5](https://github.com/brajesh31-dev/bubble-loom-arcade/commit/177f027d207a2999bd53c1decc7977f1d79892b5)) passed the [Pages model/browser deployment gate](https://github.com/brajesh31-dev/bubble-loom-arcade/actions/runs/52401633920) and [CodeQL gate](https://github.com/brajesh31-dev/bubble-loom-arcade/actions/runs/52401633882). [Play the hosted preview](https://brajesh31-dev.github.io/bubble-loom-arcade/).

Independent live browser checks confirmed Quiet Crossing opens with six bubbles and zero moves; requesting a hint recommends Row 2 Column 2 with an exact minimum of two without playing it. Activating that cell leaves five bubbles and one move; the next hint is Row 3 Column 3 with one move remaining. Activating it clears the plate in two moves, disables all sixteen cells and the Hint control, and displays the win state. Undo restores five bubbles and one move; Reset restores six and zero. Pearl Frame starts with twelve bubbles and zero moves, and its first hint gives four remaining moves and Row 1 Column 1 without applying a move.

The repository's four inspected security alert lists had zero open alerts at this verification point. These checks are snapshot evidence, not a guarantee of future operation or security. The separate broad direct-byte audit of public routes and deployed custom 404 was deferred due to the environment's access boundary; the local loopback and hosted browser fixture evidence are distinct. This source preview does not grant a separate distribution license or publish any packages or releases.

## Theme context and maintenance

The official [Global Game Jam 2025 retrospective](https://globalgamejam.org/news/thanks-making-ggj-2025-best-one-yet) confirms the broad Bubble theme. Bubble Loom Arcade is an independently authored puzzle inspired only by that word/theme, using general Boolean-toggle arithmetic. It is not a jam entry, participant adaptation, winner, award, official or affiliated project. No entrant games, participant code, art, recordings or other protected assets were used.

- [Game mathematics and exact solver](docs/MODEL.md)
- [Original pattern and artwork provenance](docs/PROVENANCE.md)
- [Native keyboard, touch and reduced motion](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

The original game uses no music, audio or other protected media, and no network computation. Refresh discards play state. Source preview only; no separate reuse license, package registry or release action.
