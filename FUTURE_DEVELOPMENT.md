# First-run review and engineering follow-up

| Priority | Finding | Action |
|---|---|---|
| P0 | Session and wallet integrity, private assets | Preserved server checks. Only hashed derivatives are available to a valid session. Local tests cover revoked and missing access. |
| P0 | Cycle restore could dereference an omitted spawn | Fixed and verified with the original release fixture. |
| P1 | Too much off-camera geometry and temporary pose work | Added measured cell bounds, per-pass culling, tiered indices, compact vertices and direct transforms. |
| P1 | Distant traffic repeatedly checked full lists | Shortlisted braking corridors and staggered distant sensing. Existing 60 Hz handling and vehicle identity remain. |
| P1 | Loading hid the actual work and showed a timed bar | Show real phases and completed cell counts. Major procedural generation still occupies the main thread. |
| P1 | Foot navigation could refer to the parked vehicle | Changed path origin and marker distance. Failed entry no longer cancels the passenger. |
| P2 | Moving exit attempts gave little feedback | Added a slow-down prompt. Keep the user’s compact HUD and flight controls. |
| P2 | Changing music could require a full menu | Compact radio, shortcuts and per-profile mixer. Every track is optional during play. |
| P2 | Camera bob and shake, compact input targets | Reduced motion, adjustable view, HUD tool scaling and native controls. Custom opens its settings automatically. |
| P3 | Larger environments and accurately enterable buildings | Follow FUTURE_ROADMAP.md before adding rooms, streaming terrain or expanding the service. |

The first-run path still asks for an invite, mode, character and starting place. The Library, court practice and campus ride loop give distinct reasons to explore. The most valuable remaining polish is an optional short guide to entering a vehicle, choosing a destination and earning the first fare. Keep repeat play fast. The largest technical uncertainty is frame pacing under shared or integrated GPU load. Collect more traces on the slower AB1 and H7 runs before making more aggressive cuts.
