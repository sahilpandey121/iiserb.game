# Preview verification · 26 December 2026

## Second pass results

**Ready for local review.** Final code c34c6cf passed a separate pristine detached Git checkout of the feature branch, fresh npm ci with development dependencies and scripts disabled, build:secure, 17/17 tests, repo:check on 106 paths, browser, regression and preview:test. No .local directory, WAV masters, existing node_modules or production database were used. A browser path was supplied through CHROME for testing only. Output was 300,761 B public, 19,823,341 B protected and 437,967 B for the gated client. The preview manifest matched the clean build. Authenticated PGlite checks cover login, replacement, expiry, revocation, ranges, credit transactions and server validation. Hosted PostgreSQL and Vercel edge behavior remain untested.

The final suite passed 64 stops, 11 activities, 552/552 shuttle drives, 47 Campus Life, 65 release and 40 immersion checks, sports, hut and both touch layouts. Separate bbf912c checks passed the monitor and 152 s compiled stability test with 30 recovery cycles and context restoration. The final HUD change preferred a signed stop within 10 m. I reviewed the gate, H7, evening avenue, Library, night mirror and small-screen radio. The doorway label now reads Central Library. The E-rickshaw retains its silhouette at distance and the dropped passenger leaves view before resetting. The entry animation can briefly intersect the step. Individual screenshots cannot establish that all camera angles, texture shimmer, shadow transitions or clipping are clear.

### Continuous gameplay

The c9a22ae game with the revised six-minute driver ran for **1,800.106 real seconds** in one authenticated Chrome session at 1280 × 720, 30 FPS cap, native rAF. The Auto selection, twig, notification, passenger reset, interrupted manual selection and location-label fixes followed this run. The complete 30 minutes were not repeated on c34c6cf.

- 52,710 play frames, 9,969 m driving with five Main Gate to Ideation Hut crossings, 144 m walking, 68 m cycling, five offers and validated passenger arrivals, 25 basketball and football shots, 10 map visits, five settings visits, all presets, day through night and 82 radio switches. The controller used steering and throttle for the crossings, with traffic disabled on those legs. Traffic was enabled during interactions. Setup, passenger drop-off and court positioning used controlled placement. Server time and shot animation ran in real time.
- Raw baseline and 30 minute samples are in [endurance.json](test-results-RX0dnN/endurance.json). Post-GC JS heap in KiB for minutes 1–30 was 9997, 10241, 10421, 10078, 10439, 10496, 10732, 10860, 10907, 10763, 10717, 10585, 10860, 10890, 10951, 10882, 10793, 10677, 10826, 10847, 10846, 10815, 10849, 10696, 10853, 10910, 10932, 10823, 10916, 10738. Same-view heap rose 242 KiB from minute 6 to 30. This is small residual growth worth watching. Repeated checks cannot rule out slow leaks.
- Comparable night mirror samples at minutes 6, 12, 18, 24 and 30 averaged 114.9, 102.3, 104.6, 109.6 and 110.4 draws. Each sustained 30.0 FPS. Minute rates ranged 29.29–30.02 with P95 33.5–34.8 ms. Other local diagnostics ran during some early samples. Listeners rose on first settings creation then settled at 315 on every repeated check, with 16–18 live audio nodes across minute samples, at most two music decks and no pending load observed longer than 220 ms.
- Mesh storage remained 187,656,010 B. Net GL change from ready was one mirror texture, framebuffer and renderbuffer, zero additional buffers or VAOs at each minute. No GL errors, context loss, stuck rooms, duplicate IDs or changing population counts (145 people, 277 vehicles). Counters cover live handles. Driver VRAM was unavailable.
- The independent radio probe observed a peak 0.143 full-scale on the default music bus and maximum sampled sum of squared gains 1.00 in the final run. No sampled fade spike. A real focus change paused playback and the playhead advanced only 0.034 s across the interruption. Chrome did not emit a hidden event in headless mode, so that branch was separately simulated. The compiled checks passed eight streams, previous/next and pause, recovery, persistence, streamer shutdown and six layouts. See [audio delivery estimates](AUDIO_PLAN.md) and [frame results](PERFORMANCE_REPORT.md).

### Review files and local save

[Gate](test-results-HSdDra/High-gate-1.jpg) · [Avenue](test-results-RX0dnN/minute-4.jpg) · [Library](test-results-hGRUmq/library.jpg) · [Compact radio](test-results-qSc0cE/radio-740.jpg) · [Potato mirror](test-results-FEIok2/Potato-mirror-1.jpg). Captures and raw samples are local ignored files.

After stopping the prior preview to refresh it, the original .local/dev-db would not reopen. A diagnostic copy reported an invalid PostgreSQL WAL checkpoint. Neither database was reset or deleted. The verified preview uses the existing invite with separate .local/playtest-c34c6cf data. Its ignored launcher is .local/preview-c34c6cf.mjs. After stopping that preview, use `node .local/preview-c34c6cf.mjs` with the existing build to reopen this profile. The old save has not been recovered. No remote operations were performed.

### Files changed from d5fdb18

- .gitignore (WAV rule only), scripts/repo.mjs
- src/client/audio.js, campus.js, companions.js, driving.js, game.css, graphics.js, interface.js, renderer.js, streets.js, vehicles.js
- tests/endurance.mjs, lab.mjs, pacing.mjs, preview.mjs, radio.mjs, security.test.mjs
- tests/game/endurance.js, immersion.js, pacing.js, radio.js
- AUDIO_PLAN.md, PERFORMANCE_REPORT.md, PROGRESS.md, TEST_REPORT.md

## Earlier preview verification

Code checkpoint b27b2c9. Windows, Node 24.7, Chrome 159.0.8154.113, RTX 3050 Laptop, D3D11. All automated tests used loopback and disposable PGlite databases. The local preview separately reuses the original .local profile.

| Check | Result |
|---|---|
| npm run build and npm run build:secure | Passed. Five public files total 300,761 B. Protected output 19,821,788 B including internal manifest. |
| npm test and npm run check | 17 passed. Includes source separation, hashed file checks and no source maps, ticket ordering, login, exact origin, throttling, account isolation, expiry, replacement and revocation, transaction replay and racing requests, balances, purchases, fares, five-shot rules and protected range requests. |
| npm run browser | Passed compiled build, access UI, Free roam at Library, flight toggle, F entry and exit, pointer lock and map search. Screens in test-results-0ka8AT. |
| npm run regression | Passed 64 stop and 11 activity coordinates, 552/552 shuttle drives, sports and hut, 47 Campus Life, 65 release and 35 new checks. Both 844 × 390 and 740 × 360 touch fixtures passed. No WebGL errors. Data in test-results-quxHJz. |
| npm run preview:test | Passed eight real media streams, two-deck cap, pause/resume, prior volume, streamer blocking, interrupted playback, failed fetch recovery, all presets, Custom, camera motion switch, frame cap and six radio layouts. Screens in test-results-aCB6ay. |
| node scripts/monitor.mjs --test | Passed both toggles. Spot sample at 764 × 485 used an asynchronous 2.01 ms GPU query. This is a single home frame. |
| npm run benchmark and node tests/startup.mjs | See PERFORMANCE_REPORT.md for the paired runs, caveats and route percentiles. |
| npm run stability | 154 s on the pre-final HUD version. 31 drive/map/recovery cycles followed by simulated WebGL context loss and successful authenticated reload. |
| npm run repo:check | Passed tracked-path and common credential checks. No WAVs, local account state, generated folders or private test captures staged. |
| Local preview | Loopback HTTP 200 and preview version confirmed. Signed-out gameplay, world and music each returned 401 with private, no-store. |

## Findings and fixes

The sandbox blocked connections to the temporary HTTP listener. The same tests passed with loopback permission. The first full release test uncovered an undefined spawn point while restoring saved cycles. The restore check now runs only where a spawn is supplied, preserving the initial exclusion zone. No assertion was removed. A test of changing Custom width exposed a closed control group, now opened by selecting the preset. Failed entry no longer abandons a ride before validating the seat. Walking routes and arrow distances use the player.

## Review before publication

Live Vercel invocation behavior, existing hosted invitations, production account values, DB pool load and edge caching have not been probed. No production records or invitation lists were used or changed. Authentication and reward compatibility were exercised with test accounts. Device coverage is Chrome desktop with resized windows and simulated touch inputs. Real phones, Safari audio unlocking, integrated GPUs, multi-hour resource growth and every camera occlusion edge case still need testing. There are no hard performance guarantees.
