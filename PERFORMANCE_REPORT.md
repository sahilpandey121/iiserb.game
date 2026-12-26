# Campus Drive performance

## Second pass on 2.8.0-preview.1

### Pacing in matched drives

Windows Chrome 159, ANGLE D3D11 on the RTX 3050 Laptop, 1280 × 720, High, no frame cap. Compared d5fdb18 with 3b76dbb. The subsequent passenger, interrupted radio and entrance-label fixes were checked separately. The local authenticated source harness ran three seeded passes, 300 measured display intervals per scene per pass, with a fixed physics tick and 14 excluded warm-up frames per scene. Mirror includes the repeated High returns, 2,700 frames total. Locations denote starting points. These straight-input stress probes can hit obstacles. The extended run and route suite exercise steering.

Each pair shows before → after. Low FPS uses the mean duration of the slowest 1%, converted to FPS. P95 and P99 use nearest rank in ms. CPU includes simulation, submission and HUD. GPU uses asynchronous WebGL timers for rendering. These overlap and exclude browser composition. Local data in test-results-LwIQe5 and test-results-HSdDra.

| Scene | 1% low | P95 | P99 | >33.3 ms | >50 ms | CPU P95 | GPU P95 |
|---|---:|---:|---:|---:|---:|---:|---:|
| AB1 | 30.6 → 61.1 | 11.2 → 8.5 | 18.4 → 12.2 | 1 → 0 | 1 → 0 | 1.4 → 1.1 | 8.1 → 6.5 |
| Sunbird H7 | 36.6 → 90.8 | 16.1 → 8.5 | 23.0 → 8.8 | 1 → 0 | 0 → 0 | 6.5 → 1.3 | 8.3 → 3.8 |
| Main Gate | 39.7 → 87.1 | 16.0 → 8.5 | 23.3 → 8.6 | 0 → 0 | 0 → 0 | 4.4 → 0.8 | 6.6 → 5.1 |
| Central Library | 33.3 → 53.8 | 18.2 → 10.5 | 24.1 → 16.5 | 2 → 0 | 0 → 0 | 7.2 → 1.7 | 7.1 → 5.9 |
| Flag | 36.7 → 58.4 | 16.6 → 8.6 | 21.8 → 13.9 | 2 → 0 | 0 → 0 | 4.1 → 0.9 | 5.0 → 5.2 |
| LHC night | 52.9 → 55.8 | 8.7 → 8.6 | 16.7 → 15.6 | 0 → 0 | 0 → 0 | 1.5 → 1.4 | 9.1 → 8.6 |
| LHC night mirror | 29.7 → 54.2 | 18.4 → 8.6 | 28.6 → 16.3 | 11 → 0 | 0 → 0 | 7.2 → 1.3 | 10.7 → 8.8 |
| Badminton hall | 49.5 → 85.1 | 13.5 → 8.5 | 17.5 → 8.8 | 0 → 0 | 0 → 0 | 5.1 → 0.9 | 6.3 → 6.1 |
| AB1 with music | 31.5 → 73.6 | 16.7 → 8.5 | 21.4 → 11.2 | 3 → 0 | 0 → 0 | 1.7 → 0.9 | 6.5 → 5.8 |
| **9,900 frames each** | **32.9 → 58.6** | **16.8 → 8.5** | **23.8 → 14.6** | **20 → 0** | **1 → 0** | — | — |

Average FPS was 107.6 → 118.7, near the 120 Hz ceiling. The Library still had the slowest individual measured frame at 27.7 ms. Independent runs varied with browser scheduling, shader warm-up and machine load. Timing gains cannot all be assigned to the changes.

- **AB1, x 289.9, z −117.7.** The 130.2 ms baseline interval had 1.1 ms CPU, 3.7 ms scene GPU and no overlapping GC. A detailed reproduction showed a 205.7 ms Chrome raster flush during a 221.5 ms interval. Only hiding the notification eliminated the spike among individual HUD removals. Lighting changes trigger this notification. A static wrapping pill removed the scaled gradient animation and blurred shadows. The follow-up trace had a 12.7 ms P99. This first-use cost could occur elsewhere. Trace directories end in WgZYCc, vOpdUX and nQOchd.
- **LHC, x 71.5, z 16.6.** Night lamps plus the rear pass had the highest GPU P95. One 47.7 ms interval spent 44.5 ms in JS and driver calls but only 5.3 ms rendering. Lower presets use fewer lights, cheaper glass, shorter distances and smaller, rate-limited rear targets. Mirrors still show traffic. High mirror triangles averaged 802,447 → 725,817. At H7 the busy scene still averaged 234 draws. Thin twigs and wheel spokes now drop at distance while trunk, crown and collision shapes remain. H7 work fell from 306,740 to 299,849 triangles. The longest H7 interval at −513.2, −62.5 was largely outside measured simulation and rendering.
- **GC and uploads.** Maximum overlapping main-thread GC event duration summed per frame was 3.70 → 0.83 ms. No mesh upload, bufferData or texImage2D occurred in the measured High frames. The hall loaded 11,284 bytes once per approach during warm-up, with 1.0–1.4 ms total CPU on those frames. Music switch frames peaked at 16.2 → 8.9 ms for six scripted skips per build. Asynchronous decode can finish later. Neither GC nor music consistently explained the largest stalls.
- **Changing quality.** Measured separately outside timed frames. Six returns to High took 247.7–447.9 ms before and 2.2–2.8 ms after. The 4096-wide lightmap reuses its filtered 2048 level instead of rebaking terrain. Starting on low detail still allocates 2048. The first upgrade from a low start still needs a full bake. A high-to-low switch retains the high texture until reload. The first resize can also stall.

### Low-end rendering

Potato is optional. At 16:9 it uses 608 × 342, 42% fewer pixels than Performance at 800 × 450. In the same 1366-wide mirror scene Potato submitted 220,345 triangles versus 286,649 on Performance and 360,286 on Low. Performance previously submitted 354,609 and Low 395,643. Depth maps are 512 / 640 / 896 and rear targets 96 / 160 / 160. Map and HUD stay at CSS resolution. The frame cap, motion settings and camera controls remain available. No integrated GPU was tested.

Final c34c6cf results in test-results-5PW4T7. Each cell is 1% low FPS / P95 ms / P99 ms / count above 33.3 ms / count above 50 ms. Each row used 120 measured frames per viewport in the LHC night mirror. The last column uses simulated 4× Chrome CPU throttling. Adaptive starts at Medium and Custom uses defaults. Short samples can fall below an adaptation window. The initial run in test-results-FEIok2 overlapped a clean build and browser launch, with 49 frames over 33.3 ms and 21 over 50 ms for throttled Custom. The table uses a separate run after regression. Compare the workload as well as the variable tails.

| Preset | 1280 × 720 | 1366 × 768 | 1920 × 1080 | 1366 × 768 CPU 4× |
|---|---:|---:|---:|---:|
| Potato | 114.94 / 8.6 / 8.7 / 0 / 0 | 115.61 / 8.5 / 8.6 / 0 / 0 | 79.05 / 8.5 / 8.7 / 0 / 0 | 102.04 / 8.7 / 9.6 / 0 / 0 |
| Performance | 116.28 / 8.5 / 8.6 / 0 / 0 | 57.64 / 13.8 / 17.2 / 0 / 0 | 116.28 / 8.5 / 8.5 / 0 / 0 | 113.64 / 8.6 / 8.8 / 0 / 0 |
| Low | 114.94 / 8.5 / 8.6 / 0 / 0 | 109.29 / 8.6 / 9 / 0 / 0 | 114.94 / 8.5 / 8.7 / 0 / 0 | 42.19 / 10.3 / 23.5 / 0 / 0 |
| Medium | 50.25 / 13.4 / 19.5 / 0 / 0 | 47.17 / 19.2 / 21.1 / 0 / 0 | 57.47 / 11 / 16.9 / 0 / 0 | 35.97 / 19.4 / 26.2 / 0 / 0 |
| High | 116.96 / 8.5 / 8.5 / 0 / 0 | 116.96 / 8.5 / 8.5 / 0 / 0 | 46.95 / 19.6 / 21.2 / 0 / 0 | 95.24 / 9.1 / 9.8 / 0 / 0 |
| Ultra | 116.96 / 8.5 / 8.5 / 0 / 0 | 116.28 / 8.5 / 8.6 / 0 / 0 | 45.56 / 17.9 / 21.5 / 0 / 0 | 112.36 / 8.7 / 8.8 / 0 / 0 |
| Adaptive | 62.31 / 10.4 / 13 / 0 / 0 | 53.76 / 13 / 18.3 / 0 / 0 | 117.65 / 8.4 / 8.5 / 0 / 0 | 37.17 / 10.4 / 26.4 / 0 / 0 |
| Custom | 57.97 / 12 / 16.7 / 0 / 0 | 116.28 / 8.5 / 8.6 / 0 / 0 | 114.29 / 8.5 / 8.7 / 0 / 0 | 107.53 / 8.8 / 9.1 / 0 / 0 |


### Implementation audit

| System | Status | What runs |
|---|---|---|
| World streaming | Partial | Loading yields between cell uploads. All 846 static cells remain resident. No moving network tile window. |
| Spatial partitioning | Full | Static draw cells and 20 m collision and road buckets restrict queries. |
| Interior streaming | Partial | Registered badminton room loads on approach or visibility and releases beyond 185 m. Other campus shells stay resident. |
| Level of detail | Partial | Three index ranges with hysteresis, separate pass scales, reduced twig and vehicle detail. No building impostors. |
| Occlusion culling | Deferred | Depth testing handles covered pixels. No explicit occlusion queries. No measured benefit to justify extra passes or readbacks. |
| Frustum culling | Full | Six planes test conservative emitted bounds separately for main, shadow and rear views. Actors use visibility tests too. |
| GPU instancing | Partial | Glow sprites are instanced. Trees share cell draws. Animated people and vehicles submit separate meshes. |
| Static geometry batching | Full | Interleaved indexed meshes with one VAO per cell and reusable index prefixes. |
| Dynamic NPC simulation | Full | Stable identities, analytic route positions and nearby animation. Interactions get priority. Dropped passengers now remain until away from both endpoints. |
| Traffic optimization | Full | Vehicles beyond 184 m sleep. Hazard sensing runs every tick near the player and every two or four ticks farther away. |
| Physics optimization | Full | Fixed 60 Hz simulation, bounded accumulated time, nearby colliders and cached fleet candidates. |
| Asset caching | Partial | Reused in-memory meshes, atlas, lightmap, static shadows and streams. Disposed protected assets require fresh authorization. |
| Network optimization | Partial | Hashed minified build, one world bootstrap and selected MP3 ranges. Session checks and serialized validated writes remain. |
| Adaptive graphics | Full | Sustained pressure adjusts mirror rate, light count, particles, shadows and render scale. Hysteresis restores quality. |
| Memory management | Partial | CPU staging released, bounded particles, two decks, disconnected voices, room and mirror disposal. No whole-world eviction or direct VRAM measurement. |

## 26 December 2026 · baseline 92085f4 and preview b27b2c9

Chrome 159 on Windows reported hardware ANGLE D3D11, NVIDIA GeForce RTX 3050 Laptop GPU. High preset, uncapped, 1280 × 720, DPR 1, compact sample 740 × 360. No hardware claims for integrated graphics, phones or software rendering. Source fixtures in test-results-3g33bg and test-results-GolCKk stay private. The benchmark harness was added in 2a54bf1 with the original game unchanged.

### Comparison

| Measurement | Base | Preview |
|---|---:|---:|
| 3D display cadence, FPS | 95.87 | 110.72 |
| Total draws per 3D frame | 200.22 | 154.05 |
| Submitted triangles per 3D frame | 728,509 | 608,521 |
| Simulation / submission / HUD, ms per 3D frame | .64 / 1.98 / .24 | .20 / .96 / .16 |
| 3D frames over 33.3 / 50 ms | 14 / 1 | 5 / 2 |
| Static and actor mesh storage at ready | 202.03 MiB | 178.92 MiB |
| Peak JS heap sampled in routes | 37.47 MiB | 30.39 MiB |
| Median compiled page heap near ready | 12.25 MiB | 15.99 MiB |
| Median game navigation to menu | 6,774 ms | 5,185 ms |
| Protected JavaScript | 417,955 B | 436,201 B |
| Median browser transfer, access and play | 2,039,401 B | 2,060,803 B |
| Music before gesture | 0 B | 0 B |

3,840 timed 3D frames per build. Average FPS is total frames divided by total elapsed time, reconstructed from per-route rates. Calls and work are weighted by frames. The full map uses Canvas 2D and is reported separately. Geometry work fell across the tested views. Frame pacing was mixed. The academic drive had two preview frames above 50 ms, and the Library, hostel and speed routes had slower tails. Chrome often capped near 120 Hz. The longer sample improved from 85.97 to 116.79 FPS and P95 from 21.1 to 10.6 ms. Independent samples varied, so timing differences cannot all be assigned to the code change. The lower draw and triangle counts are the more robust result.

### Frame distribution

Each cell shows base → preview. Low is the reciprocal of the mean slowest 1% frame duration rounded up to whole samples. Median FPS uses reciprocal median time. Percentiles are nearest rank in ms.

| Scenario | Avg FPS | Median FPS | Low FPS | Median ms | P95 | P99 | >33.3 | >50 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| library | 120 → 117.11 | 120.48 → 120.48 | 92.59 → 55.87 | 8.3 → 8.3 | 8.5 → 8.5 | 9.9 → 15.8 | 0 → 0 | 0 → 0 |
| academic | 111.33 → 94.82 | 120.48 → 119.05 | 15.63 → 15.18 | 8.3 → 8.4 | 8.5 → 17.8 | 11.8 → 24.1 | 2 → 2 | 1 → 2 |
| hostels | 119.99 → 109.94 | 120.48 → 120.48 | 98.36 → 29.62 | 8.3 → 8.3 | 8.5 → 15.2 | 8.9 → 29.4 | 0 → 1 | 0 → 0 |
| speed | 118.04 → 115.24 | 120.48 → 120.48 | 60.73 → 49.92 | 8.3 → 8.3 | 9.1 → 11.4 | 16.1 → 17.6 | 0 → 0 | 0 → 0 |
| crowd | 87.01 → 111.22 | 119.05 → 120.48 | 28.82 → 48.31 | 8.4 → 8.3 | 20.1 → 16 | 29.7 → 19.3 | 1 → 0 | 0 → 0 |
| traffic | 93.72 → 96.51 | 119.05 → 119.05 | 29.79 → 32.61 | 8.4 → 8.4 | 18.9 → 17.6 | 32.4 → 27.1 | 1 → 1 | 0 → 0 |
| night | 78.56 → 107.86 | 90.91 → 119.05 | 29.64 → 34.13 | 11 → 8.4 | 26.2 → 16.6 | 31.9 → 25.4 | 1 → 0 | 0 → 0 |
| mirror | 91.68 → 98.32 | 119.05 → 119.05 | 29.24 → 32.02 | 8.4 → 8.4 | 20 → 18.9 | 26 → 29.9 | 2 → 0 | 0 → 0 |
| map | 120.01 → 120.01 | 120.48 → 120.48 | 92.31 → 87.46 | 8.3 → 8.3 | 8.6 → 8.6 | 10 → 8.9 | 0 → 0 | 0 → 0 |
| doors | 105.12 → 112.51 | 119.05 → 120.48 | 37.36 → 41.49 | 8.4 → 8.3 | 17.3 → 15.1 | 24.3 → 17.4 | 0 → 1 | 0 → 0 |
| sport | 91.31 → 113.39 | 119.05 → 119.05 | 29.21 → 43.99 | 8.4 → 8.4 | 20.4 → 15.4 | 33.1 → 21 | 2 → 0 | 0 → 0 |
| mobile | 119.92 → 119.99 | 120.48 → 120.48 | 75 → 110.29 | 8.3 → 8.3 | 8.8 → 8.6 | 9.2 → 8.9 | 0 → 0 | 0 → 0 |
| continuous | 85.97 → 116.79 | 101.01 → 120.48 | 29.11 → 54.23 | 9.9 → 8.3 | 21.1 → 10.6 | 30.1 → 16.7 | 5 → 0 | 0 → 0 |

### Work per frame

CPU columns are milliseconds measured in JavaScript. Submission measures the render call including driver backpressure. It is separate from GPU execution time. Heap values are sampled bytes.

| Scenario | Draws | Triangles | Tick or map | Submit | HUD | Peak heap |
|---|---:|---:|---:|---:|---:|---:|
| library | 201 → 156.94 | 736531 → 581644 | 0.14 → 0.14 | 0.73 → 0.62 | 0.12 → 0.11 | 28456248 → 20763599 |
| academic | 167.47 → 143.85 | 864837 → 809480 | 0.1 → 0.16 | 0.58 → 1.21 | 0.11 → 0.19 | 29229884 → 21678849 |
| hostels | 283.96 → 245.32 | 345519 → 314549 | 0.25 → 0.36 | 0.82 → 1.18 | 0.11 → 0.15 | 30063971 → 22231030 |
| speed | 147.16 → 119.63 | 531017 → 477824 | 0.1 → 0.1 | 0.56 → 0.59 | 0.13 → 0.12 | 29928352 → 22432332 |
| crowd | 308 → 209.53 | 475045 → 373807 | 1.13 → 0.23 | 2.41 → 1.21 | 0.21 → 0.16 | 31016542 → 23162042 |
| traffic | 154.12 → 128.29 | 874197 → 797705 | 0.27 → 0.21 | 1.14 → 1.11 | 0.26 → 0.26 | 30586729 → 23229437 |
| night | 165.91 → 128.45 | 800689 → 647548 | 1.54 → 0.23 | 3 → 1.27 | 0.42 → 0.22 | 31115827 → 23578658 |
| mirror | 183.19 → 143.55 | 891336 → 803151 | 0.88 → 0.26 | 2.4 → 1.86 | 0.36 → 0.24 | 31226696 → 23773927 |
| map | 0 → 0 | 0 → 0 | 0.68 → 0.7 | 0 → 0 | 0 → 0 | 31193545 → 23845182 |
| doors | 194.33 → 143.75 | 734453 → 577408 | 0.79 → 0.46 | 1.33 → 0.99 | 0.19 → 0.13 | 31858700 → 24329372 |
| sport | 165 → 134.04 | 938213 → 832348 | 0.13 → 0.03 | 2.18 → 0.79 | 0.26 → 0.2 | 31786494 → 24533074 |
| mobile | 202 → 155.82 | 736839 → 605712 | 0.29 → 0.15 | 0.89 → 0.56 | 0.17 → 0.12 | 32316891 → 24759599 |
| continuous | 206.29 → 151.14 | 745493 → 583032 | 0.92 → 0.16 | 3.14 → 0.79 | 0.29 → 0.13 | 39292144 → 31865932 |

### Protocol and limits

Run node tests/startup.mjs, then set SAMPLES=240 and run npm run benchmark on each revision. Use the harness from 2a54bf1 on the original. It injects the shared source into an authenticated temporary PGlite game, freezes the normal frame scheduler, warms 10 frames and runs one 1/60 s simulation step per animation callback, drawing HUD every third frame. Each route measures 240 callbacks, continuous measures 1,200. Constant inputs and camera starts permit comparisons. Hails, particles and system scheduling can vary. The benchmark measures scene throughput with music off. It does not reproduce live input pacing.

Library uses stop 44 on foot, academic AB1, hostel H7, speed a 61 km/h initial rickshaw at Main Gate, crowd Ideation Hut, traffic Flag, night and rear mirror LHC. The speed run can decelerate or hit obstacles. Doors switched 50 times including warm-up. Sport starts a verified basketball practice. Map repeatedly repaints after opening. The continuous run holds acceleration at the Library. Test results include four paired JPEGs. FFmpeg SSIM scores were Library .993, hostel .984, night .997 and compact .974. The new HUD button and dynamic hails account for visible differences. These checks do not guarantee every view or threshold.

Startup used three fresh contexts per build, with compiled scripts and the production gate on loopback. The play navigation samples were 6774 / 5150 / 7112 ms and 6272 / 5156 / 5185 ms. Median CDP main-thread task duration fell from 6.43 s to 4.70 s. Sampled event listeners at ready were 258 vs 266. Median local API login took 11.3 vs 12.5 ms. CDP transfers include the access and game navigations, excluding the harness login POST, hosted compression, TLS and cold starts. A browser-context run recorded 10–11 completed requests. The new private package is 19,821,788 bytes including 18,157,792 of on-demand audio. Continuous listening at 160 kb/s costs about 72 MB/hour plus overlaps and aborted reads. No external player traffic was generated.

The 846 cells, 145 crowd members and 277 fleet entries remain. The atlas uses about 85.3 MiB with mipmaps. The estimated atlas, lightmap and depth total is about 144 MiB on High plus framebuffer and driver storage. No GPU memory counter was available. JS heap sampling varies substantially with collection. Temporary typed arrays can keep hundreds of MB live at startup. One injected preview sample before collection reported 497,466,034 bytes. No evidence supports a lower peak for the entire browser process. A developer overlay spot check used asynchronous GPU timers. Detailed GC pauses, per-function physics, shader occupancy, fragments, exact per-frame allocations, production DB cost and GPU timings for each route remain unmeasured.

### Stability

A separate compiled-client sample before final HUD and matrix cleanup ran for 154 s using normal animation scheduling. It completed 31 driving, map and recovery loops with repeated lighting, music, settings and viewport changes. Forced collections for this test alone showed 10.39 MB at start, 11.39 MB at 103 s and 11.13 MB at finish. Listeners returned to 281, nodes went from 8480 to 8527. WebGL context loss recovered by authenticated reload. This is a short stress check. Multi-hour leak and thermal behavior are open.
