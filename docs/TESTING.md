# Verification and deployment

Run npm test from the root using Node 20+. Eight native tests cover all sixteen exact cross masks and no wrapping; every 65,536 move mask and every 65,536 possible board against an independent output-oriented parity/minimum oracle; the 4,096 reachable boards and all 61,440 unreachable cases, exact minimum and tie choice, and next-hint minimum decrease; all three authored level generators and minimum solve lengths; exact win/undo/reset state; 256-step history cap and net path counting; 96 arrow/row endpoint and 32 global endpoint checks; invalid masks, indices and catalogue; and exact canonical, CSP and version references. The native suite needs no package install or external data.

Run node --check on the model, adapter and both test files. The main HTML uses deterministic version queries containing the first twelve SHA-256 hex digits of style.css, loom.svg and app.mjs; the application imports model and fetches the catalogue with their own exact hashes. The 404 stylesheet also uses its content hash. Static tests compare leaf bytes against their reference strings. If changing runtime, compute leaf model/catalogue/style/art hashes, update app import/fetch references, then recalculate app hash for HTML. These are cache identifiers, not cryptographic authentication metadata.

The actual browser fixture requires an approved existing Chrome-family browser and pinned test-only playwright@1.62.1. In a permitted environment install without lifecycle scripts or browser installers, set CHROMIUM_PATH to the existing executable and run npm run test:browser. If missing, the gate fails instead of downloading a browser. The fixture serves only static files through loopback under /bubble-loom-arcade/ at an ephemeral port.

Eight actual journeys cover widths 1280, 768, 390 and 320 CSS pixels in both standard and reduced motion. Each verifies the correct default board mask, present cells and moves, real pearlescent/quiet appearance difference, reduced-motion transition, optional exact hint without a move, keyboard roving focus and Space/Enter moves, solve lock and actual native disabled activation, Undo/reset, global/row keyboard endpoints, all four exact intermediate board masks for Pearl Frame (using touch tap at narrow widths), all six move masks for Tidal Weave, exact win counts, no document overflow, no outside network requests and no uncaught page errors. A separate malformed local catalogue interception ensures Retry restores a valid game and tests actual fixture HTTP 404. Local static/model/HTTP verification does not substitute for actual hosted browser execution.

Pinned Pages runs native model tests and actual browser verification before uploading only site; a separate deployment job receives necessary Pages and identity-token permissions. Separate CodeQL scans JavaScript/TypeScript and Actions with full SHA action pins. No audio runtime, dependencies, external account, data collection, backend, separate license, release or registry operation is configured.

Troubleshooting: serve over local HTTP, not file URLs. If the catalogue fails, check the bundled file and Retry. If a board is solved, further moves are intentionally disabled; Undo or Reset. The hint is calculated on request and does not apply a move. A quiet cell can be activated to toggle its cross. Move count is current-path moves, not lifetime attempts; Undo changes it. Refresh restores the starting pattern. No payment, external rewards, time clock or audio is involved.


## Initial hosted verification record

The exact initial main snapshot was 177f027d207a2999bd53c1decc7977f1d79892b5 with all 28 source paths verified against their local Git blob IDs. The Pages workflow [52401633920](https://github.com/brajesh31-dev/bubble-loom-arcade/actions/runs/52401633920) passed its configured model and actual browser gates and deployment. The separate CodeQL [52401633882](https://github.com/brajesh31-dev/bubble-loom-arcade/actions/runs/52401633882) passed. The four inspected alert lists reported zero open alerts at that point. Main was the only branch; open issues and pull requests were both zero. Repository website/About, sixteen topics, Discussions and branch cleanup were also independently checked. These settings and checks describe the observed snapshot only.

### Independent live interaction evidence

| Action | Observed receipt |
| --- | --- |
| Open Quiet Crossing | 6 present, 0 moves |
| Request Hint | 2 remaining, Row 2 Column 2; no move |
| Activate Row 2 Column 2 | 5 present, 1 move |
| Request Hint | 1 remaining, Row 3 Column 3 |
| Activate Row 3 Column 3 | cleared, 2 moves; all 16 native cells and Hint disabled |
| Undo | 5 present, 1 move |
| Reset | 6 present, 0 moves |
| Select Pearl Frame | 12 present, 0 moves |
| Request Hint | 4 remaining, Row 1 Column 1; no move |

This is an independently observed live sequence, separate from the exhaustive local oracle and eight hosted responsive/motion fixture journeys. It does not assert that every live route or asset was separately byte checked: the broad direct public HTTP exact-byte and deployed custom-404 checks were deferred explicitly because of the environment's access boundary. Local loopback exact-byte and fixture 404 checks remain valid within their respective environments; they do not substitute for that deferred public audit. No runtime, artwork, tests or workflow changes are needed for this documentation record. The documentation-only follow-up will trigger its own hosted verification; initial gate results above must not be conflated with future workflow results.
