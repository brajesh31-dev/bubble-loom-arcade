# Security and privacy

Bubble Loom Arcade is a local silent puzzle. It does not accept uploads, arbitrary user text or board files, person records, accounts, credentials, payments, wagers, external rewards, telemetry or backend requests. Game state remains in memory; refresh resets it. There is no player tracking or storage. No audio or protected media is used.

The only automatic fetch loads the fixed local level catalogue. Content Security Policy restricts runtime scripts, styles, images and connections to the origin and denies other resources and form targets. Catalogue validation checks exact generated masks and shape; model validates bounded cells and masks. The optional solver enumerates a fixed finite 65,536-state space, cached only in memory. History is bounded to 256 previous states. Rendering creates DOM nodes, fixed attributes and textContent rather than interpreting arbitrary HTML. External conceptual links navigate only if clicked.

Report suspected software defects via private vulnerability reporting if enabled using the invented pattern, coordinate, input action and affected source version. Do not include personal information, credentials or unrelated services. Local tests and security scans do not establish comprehensive security certification.
