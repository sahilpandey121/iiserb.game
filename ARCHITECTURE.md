# Campus Drive 2.8 preview architecture

## Boot and access

The existing single-player WebGL 2 engine remains a shared private closure. scripts/build.mjs joins src/client/order.json, substitutes hashed names, minifies with Terser and emits no source maps. The five public dist files contain the access screen. The deployment function reads protected/files.json and serves only its allowlisted files after host, origin, session, invitation and rate checks. The private manifest also identifies the eight MP3s. The authenticated world response supplies their hashes alongside geometry and the existing wallet. src/server/media.mjs supports one byte range, open-ended and suffix requests. Invalid ranges return 416. A disconnected reader stops the stream.

No service worker, public media cache, multiplayer channel, new dependency, analytics, new table or migration. Assets remain private and no-store, including range responses. Existing requests are serialized by revision and idempotency key. The server locks the account and validates locations, timing and rewards. Session probes are deduplicated, skip hidden pages and refresh on visibility changes. The TLS pool remains limited to three connections per function instance. Tests use ephemeral PGlite instances. The persistent local preview uses only .local.

## Geometry and visibility

World geometry, roads, activation and physics all use metres with east X, south Z and up Y. The 20 m terrain buckets and navigation graph remain authoritative for proximity and travel. 55 m static cells are assigned while generating geometry. A cell can include a building or road extending beyond its nominal grid square. renderer.js records actual vertex extrema, packs each vertex into 28 bytes and reuses the first and third corner of a quad. Positions and UVs stay float32. Normals and colour are three bytes each. An unsigned short retains the special mirror material.

visibility.js finalizes one GPU mesh per nonempty cell in time-sliced batches, discards temporary arrays and maintains per-pass detail state. The main camera, rear camera and cached static depth pass use their own matrices. Six clip planes test the full vertex bounds with a 1 m safety margin. Complete tiny boxes and tubes are put at the end of the index buffer. Moving the draw limit changes detail without reallocating GPU buffers. Large surfaces, signs, glazing, terrain and road alignment retain their original vertices. Change the span thresholds in renderer.js and distance bands in cellTier together.

Resident cells avoid high-speed network requests, duplicate spawns and cancellation races. There is no building occlusion approximation that could hide a courtyard through an opening. The separate actor, dog, vehicle and bird passes use conservative bounds and existing distance limits. Traffic sensors reuse a shortlist per braking corridor and stagger at 55 and 115 m, sleeping beyond 184 m. Visible movement keeps the original time step. Walking routes derive position from time, with route bounds gating updates. Passenger decisions, companion trails and rewards are independent of render detail. Physics remains 60 Hz with up to 100 ms elapsed per render, reset on suspension. Context restore reloads the authenticated scene and may end a transient activity.

## Interior authoring

The existing glazed badminton hall has a fixed shell, perimeter, steps and entrance sign. Only the pre-existing playing surface, striping and net are generated on approach. interiors.js prepares it within 35 m of the doorway or in view within 145 m and releases its VAO, index and vertex buffers beyond 185 m. The original building perimeter stays closed. Interior meshes receive normal world lighting. No new enterable floors, furniture or invented rooms.

Use registerInterior once per approved room/floor. Set center, entrance, base and build(state), with a stable id. Use visible(camera,state) to keep appropriate windows and floors visible. Optional contains(player) and activate(inside,state) hooks may switch verified local collision, lighting and audio. Clear room effects on exit. State survives mesh disposal during a session. Never open an entrance without reference floor heights, doorway widths, stairs, exterior sightlines, access boundaries and a tested exit. A survey or floor plan and photos are still needed for other buildings.

## Editing the campus

- Add a footprint or road to the private world source and use the existing architecture helpers, chunk assignment, collision and map trace. Validate stop names, camera shots and the route graph. Review changes to locations.json manually before updating server rules.
- For vehicles add one stable kind, handling configuration, collision discs, model and fleet entry. Keep id, repair data and possession separate from visual detail. Verify every door and gear, speed limit and quick restart.
- For students use a stable slot and a clear sidewalk route or bench. Preserve identity through greetings, rides and drop-offs. Test a passenger at every detail level.
- For sound placement and adding tracks see AUDIO_PLAN.md. Add effects to the appropriate mixer channel. For environmental emitters reuse ambientScene and cull by listener distance before allocating nodes.
- For a future multiplayer service, isolate authoritative state from this single-player renderer, use cell subscriptions and a bounded snapshot buffer with interpolation. Authentication and the wallet must remain server-owned. No multiplayer endpoint exists here.
