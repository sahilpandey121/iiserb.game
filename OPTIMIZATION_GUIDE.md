# Profiling and tuning

Use Node 24 and local Chrome. Run npm run build:secure first. Set CHROME to the Chrome executable for tests. No production session or remote database is needed.

| Command | Purpose |
|---|---|
| npm run monitor | Opens a temporary local game with F9 stats and F10 spatial view. Close Chrome to finish. |
| node scripts/monitor.mjs --test | Headless toggle and instrumentation test |
| node tests/startup.mjs | Three new contexts against the compiled app, including CDP transfer and main-thread samples |
| npm run benchmark | Seeded client fixture. Set SAMPLES to 240 for comparison. SOFTWARE_GL=1 explicitly requests SwiftShader. Check the reported GPU. |
| npm run stability | Repeated driving and menu interactions. SOAK_SECONDS defaults to 150. |
| npm run preview:test | Radio, interruption, graphics persistence and six viewport checks |
| npm run regression | Route, activity, release, rendering and compact touch fixtures |

F9 reports rolling frame time, average and slowest 1%, CPU simulation and render submission, available asynchronous GPU timing, draws, triangles, unique visible and resident cells, nearby and distant actors, traffic, audio source estimate, render scale, mesh and texture estimates. The spatial view shows visible cell footprints, 20/55/78 m rings, nearby obstacle outlines, crowd and current path. Counts describe pass submissions and proximity, not pixel visibility. GPU timing depends on EXT_disjoint_timer_query_webgl2. The monitor script is appended only inside the separate temporary Chrome harness. It never ships in either build output.

## Graphics defaults

| Preset | Max long edge | Shadow edge | Range m | Lights | Mirror Hz | NPC budget | Particle budget |
|---|---:|---:|---:|---:|---:|---:|---:|
| Performance | 800 | 768 | 205 | 6 | 4 | 9 | 24 |
| Low | 930 | 1024 | 235 | 10 | 5 | 9 | 50 |
| Medium | 1350 | 1536 | 335 | 16 | 8 | 13 | 80 |
| High | 1980 | 2048 | 465 | 24 | 15 | 16 | 120 |
| Ultra | 2880 | 3072 | 545 | 24 | 24 | 22 | 120 |
| Adaptive | 1350 × 65–100% | 1024–1536 | 335 | 8–16 | 4–8 | 13 | 24–80 |
| Custom | 800–2880 | 768–3072 | 205–545 | 6–24 | 4–24 | 9–22 | 0–120 |

Max dimensions are ceilings. A 1280 × 720 display at DPR 1 will use 1280 at High. The legacy Balanced setting maps to Medium. Fresh touch profiles default to Adaptive, desktop to High. In Settings choose Custom for individual budgets. Pixel ratio, camera sensitivity, field of view, shake, HUD tool size, reduced motion and the frame cap are independent. WebGL anti-aliasing is applied at context creation on the next load. Shadow range is coupled to wide views. Mirror refresh can react early to motion. The single texture atlas and baked terrain map prevent independent live quality changes for every surface. No costly post-processing chain has been added.

src/client/graphics.js uses 1.6 second measurement windows. Two slow windows lower mirror, light, particle and shadow costs before resolution. Three fast windows restore a step. At refresh lock, a slower probe permits recovery. Targets and frame caps support 30, 45, 60, 90, 120 or 144 FPS. The cap may also be uncapped. Browser v-sync and timer scheduling still apply.

For comparisons keep power mode, hardware, browser, viewport, preset and sample count identical. Close other graphics-intensive apps. Check the JSON, screenshots and emitted file sizes before changing thresholds. Increasing scene complexity should first trigger a bounded-cell review. Do not lower navigation, collision or server validation quality to change benchmark numbers.
