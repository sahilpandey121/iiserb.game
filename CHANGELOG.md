# 2.8.0-preview.1 · local only

Base 2.7.1-secure.1 plus the manual commits through 92085f4, including FLYOVERME, mouse control, the revised speed display, fullscreen credits and existing QR flow.

- Per-camera cell visibility, tiered geometry, compact mesh storage, incremental uploads, responsive loading milestones and lazy court details.
- Lower traffic query costs and transform allocations. Preserved doors, collision buckets, campus geography, companion state and sports rewards.
- Performance, Low, Medium, High, Ultra, Adaptive and Custom graphics. Camera and accessibility controls. Native controls support keyboard and touch.
- Eight protected original tracks, byte seeking, automatic direction, manual and shuffle playback, mixer, streamer mode, gesture start and interruption handling. Vehicle tone, stereo environmental effects and surface-specific steps.
- Saved cycle restore, passenger entry and walking directions fixed. Standalone profiler, paired route measurements, additional regression and playback tests.

## Changed paths

| Area | Files |
|---|---|
| Root | .gitattributes, .vercelignore, package.json, package-lock.json, vercel.json, README.md |
| Client additions under src/client | audio.js, graphics.js, visibility.js, interiors.js |
| Client updates under src/client | activities.js, architecture.js, campus.js, companions.js, dogs.js, driving.js, game.css, interface.js, models.js, movement.js, order.json, play.html, renderer.js, session.js, start.js, streets.js, terrain.js, tour.js, vehicles.js |
| Other application files | src/access/index.html, src/server/handler.mjs, src/server/media.mjs, src/music/01.mp3 through 08.mp3 |
| Scripts | analyze-audio.py, build.mjs, check.mjs, encode.mjs, monitor.mjs, repo.mjs |
| Tests | benchmark.mjs, preview.mjs, regression.mjs, security.test.mjs, stability.mjs, startup.mjs, game/benchmark.js, game/immersion.js, game/monitor.js |
| Documentation | ARCHITECTURE.md, AUDIO_PLAN.md, CHANGELOG.md, FUTURE_DEVELOPMENT.md, FUTURE_ROADMAP.md, OPTIMIZATION_GUIDE.md, PERFORMANCE_REPORT.md, PROGRESS.md, TEST_REPORT.md, UPDATE_PLAN.md |

The pre-existing .gitignore edit remains unstaged. The audio masters and generated screenshots are local only.

## Release and rollback

The preview has no database migrations. Stay on the feature branch for local testing. For local rollback stop the dev process, preserve unrelated edits, switch to the unchanged main branch and rebuild. Return to feature/performance-immersion-audio to resume. Use git log to find isolated checkpoints. No reset or force push is required.

After approval only, check the existing Vercel project, production origin, pool settings, CSP, included protected files and function size. Keep all existing session and invite settings. Verify a signed-in 206 seek and missing-session 401 on an approved trial, then use the documented release check with a dedicated temporary account. The current Node response budget for a nonstreamed response is 4.5 MB and ordinary function bundle limit is 250 MB per [Vercel limits](https://vercel.com/docs/functions/limitations). The largest individual MP3 is 3,601,004 B. [Streaming](https://vercel.com/docs/functions/streaming-functions) and partial reads are implemented, but the hosted runtime and final traced bundle have not been tested. Retain the previous successful deployment for rollback without reverting the database.
