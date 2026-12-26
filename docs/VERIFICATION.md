# Verification record · Bhouri 2.7.1 private playtest

Prepared on 23 December 2026. This package is for a fresh private repository. No GitHub repository, hosted database or Vercel deployment was created during these tests.

## Source and boundaries

The standalone Campus Life 2.7.1 file matched the index in the latest 2.7.1 handoff byte for byte. The source was 2,449,445 bytes with SHA-256 `50346ae5576ef1d5b32e5b5ebc87d59ec259b8e72706aa11e5290e46454e62e7`. The separate 3.0.1 branch was excluded. The old HTML and historical project files are not in this archive.

The public directory builds to five files. The sign-in HTML is 1,279 bytes and references the access form script, stylesheet, logo and rickshaw preview. The four private gameplay files are a 34,902-byte HTML document, a 416,069-byte minified client, a 77,874-byte stylesheet and a 1,104,905-byte texture atlas. The world is served separately by the game API. The original geometry, client sources, server sources, test fixtures and source maps are absent from the public output. Generated files stay out of the source archive.

## Local tests

| Check | Observed result |
| --- | --- |
| Clean build | Installed from the lockfile in a new folder with Node 24.24.0, with lifecycle scripts disabled. The secure build passed 16 tests. |
| Dependency scan | The npm audit response for the locked dependencies reported zero known advisories at the time of the check. This is a point-in-time result. |
| Access control | Verified rejected unauthenticated asset requests, invalid codes, foreign origins, expired and revoked logins, logout, cookie attributes, body size and rate limiting. |
| Wallet | Verified purchases, insufficient funds, incorrect prices, repeated actions, two concurrent commands, rejected early travel, wrong destinations, five-shot limits and account isolation. |
| PostgreSQL | Ran a disposable local PostgreSQL 19 instance with verified TLS and schema migration. The production API adapter and release verifier ran against a local HTTPS endpoint. In a separate eight-request race using the same revision, one debit committed and seven stale requests were rejected. |
| Local development | Tested the loopback development server, persistent embedded database, local access code and bootstrap request. Confirmed the Git ignore rules cover local data and build output. |
| Browser | Chromium 138 with software WebGL 2. Checked the sign-in screen at desktop and phone sizes, authenticated launch, game menu, character selection, Free roam at the Library, map and search. No external game requests were required. |
| Timing regression | A delayed practice cancellation could arrive after a new ride request. A new test reproduced that order before the fix and verified the corrected sequence. The client now queues the cancellation before later actions. |

## Gameplay tests

The secure-build tests use disposable data. The separate browser regression harness injects its fixtures only within the isolated browser process. It pauses automatic animation updates, supplies controlled input and advances the test server's clock for trips and shots. The game stays free of test hooks. Rejection of impossible timing is tested separately with explicit negative cases. The map check compares 64 destinations, seven shops and four sports locations with the server's coordinates.

The final run completed without fixture failures, rejected game requests or sampled WebGL errors.

| Area | Result |
| --- | --- |
| Driving | 64 arrivals, 552 connected pairs, 552 clearance sweeps, 552 of 552 controlled Shuttle drives, 192 off-road traversals and eight Time Trial legs |
| Campus | 56 campus views, 10 sports gate passes, 16 dogs and 19,200 dog pose samples |
| Campus Life | 47 checks passed, including sports, a café purchase, a passenger ride, a walk, saved progress and a cycle |
| Release | 65 checks passed, including interaction range, vehicle possession, impact thresholds, repair timing, ride fares, steps and pause behavior |
| Compact layout | Synthetic interaction and layout checks passed at 844 × 390 and 740 × 360 |

The structured results are in [GAMEPLAY.json](GAMEPLAY.json). The original runner used synchronous credit updates. The private fixtures now await server acknowledgements and check persisted progress against the authenticated server response. The long route sweep uses controlled driving with traffic off. The route results come from simulated inputs.

## Still to check in the new environment

1. Create the private remote and deployment, verify TLS against the chosen database provider, check host settings and preview access, and run npm run verify:live against the real production origin.
2. Play on the actual target PCs and phones. Verify sustained FPS, real multitouch, audio, orientation, network loss, crowded driving and a natural passenger trip. Software rendering cannot predict device performance. The long original standalone benchmark was stopped after its gameplay checks.
3. Confirm the intended audience and invite list. Protect old public copies separately. A code holder can inspect the delivered client and runtime world. The game server validates submitted actions and owns the wallet. It cannot prove a human actually performed each movement or shot.
