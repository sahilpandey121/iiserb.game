# Campus radio

All eight WAVs stayed in the ignored audio-incoming directory. These working titles and automatic assignments are editorial choices. All are 48 kHz stereo. FFprobe identified signed little-endian 16 or 24 bit PCM. I listened to five seconds from 00:19 of each, in sequence, and measured the full files. The tempo estimates are onset autocorrelation candidates and can be half or double the musical beat.

| ID · title | Seconds / bits | BPM est. | Integrated LUFS | Peak dBTP | Range LU | Mono RMS dBFS | Centroid Hz | Quiet head / tail s | MP3 MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 First Light | 40 / 16 | 64 or 128 | -19.53 | -5.10 | 4.7 | -18.3 | 715 | .02 / 0 | .80 |
| 02 Campus Loop | 180 / 24 | 107 | -9.31 | -1.00 | 2.9 | -8.3 | 1525 | .07 / .36 | 3.60 |
| 03 Quiet Stacks | 180 / 24 | 80 | -18.18 | -1.50 | 5.6 | -17.8 | 353 | 0 / 0 | 3.60 |
| 04 Shuttle Run | 164.44 / 16 | 107 | -9.24 | -1.00 | 2.9 | -8.2 | 1543 | 0 / 0 | 3.29 |
| 05 Full Charge | 180 / 24 | 64 or 128 | -13.87 | -1.32 | 3.6 | -13.1 | 1588 | 0 / 0 | 3.60 |
| 06 Golden Hour | 65 / 16 | 115 | -15.37 | -2.75 | 7.9 | -16.4 | 1698 | .17 / .67 | 1.30 |
| 07 After Hours | 50 / 16 | 111 | -18.15 | -5.28 | 7.8 | -18.0 | 1313 | 0 / .70 | 1.00 |
| 08 Court Time | 48 / 16 | 100 | -17.40 | -4.85 | 2.2 | -14.1 | 1076 | .02 / 0 | .96 |

## Placement and transitions

- **01** opens the menu and character picker after a gesture. Sustained, mellow chords and light plucks leave room for instructions.
- **02** backs ordinary daytime rickshaw and bike driving. A steady dance pulse carries a long ride.
- **03** suits daytime walks and bicycles. Sparse warm guitar and the lowest spectral centroid leave space for footsteps.
- **04** has a similar rhythmic bed to 02. Cars, shuttle shifts and boarded passengers use it for continuity.
- **05** brings a denser, faster-feeling band arrangement to Endurance, Time Trial and sustained fast or boosted driving.
- **06** has a bright, open guitar and drum sound with greater dynamics. It takes golden hour and sunset exploration.
- **07** gives night exploration a slower-feeling melodic lead, with room between phrases.
- **08** gives court practice a short percussive groove that fits repeated shots.

Sports take precedence in play, then racing, mission transport, time of day and travel type. Pause and map preserve the current context. Normal context switches wait for 3 seconds of stable intent and at least 15 seconds on the current track. Menu and sports react earlier. Automatic fades last 2.5 to 6 seconds. Manual changes use 1.15 seconds. A pair of media elements feeds equal-power gain curves, with the outgoing source detached at the end. Use [ and ] to change tracks, backslash to pause, or the music button. Manual skips select Manual mode. Shuffle avoids consecutive repeats. Streamer mode tears down both decks and retains effects.

The candidate loop for each file is the full musical body between the quiet margins in the table. No sample-accurate seamless edit is assumed. Auto and Manual loop the current media element until the selection changes. Selecting a live track keeps its playhead. Shuffle requests another track about 2.5 seconds before the end and overlaps by 2 seconds. Slow connections or unbuffered seeks can still cause a gap. The default mix sets master to 80% and music to 32%. The effects mixer separates vehicles, environment, characters, interactions, interface and sports. Short voices are capped at 16. Nearby traffic and birds use stereo panning and distance falloff.

## Delivery review for preview.1

All eight protected files matched the corresponding Git MP3s byte for byte in the clean build. Sizes in track order are 801,164 / 3,601,004 / 3,601,004 / 3,289,964 / 3,601,004 / 1,301,324 / 1,001,324 / 961,004 bytes. No WAV or database is required. The public dist directory contains no music. The Node function packages protected/** through vercel.json. Its largest track fits even the ordinary 4.5 MB response ceiling. Vercel exempts streaming responses. The roughly 20 MB protected directory leaves room under the usual 250 MB uncompressed bundle limit, which also includes dependencies and runtime layers. Actual packaged size and the configured 30 s timeout on a slow remote connection remain unverified. See [Vercel Functions limits](https://vercel.com/docs/functions/limitations).

The handler validates origin, session, asset quota and manifest membership before opening a stream. Local checks covered 200, single byte ranges with 206, suffix and open-ended reads, malformed and multipart ranges with 416, and denied requests. Vercel also validates [range units](https://vercel.com/docs/errors/range_unit_not_supported) and [range counts](https://vercel.com/docs/errors/too_many_ranges). Only a deployed check could verify range forwarding and exact edge failure codes. Keep private, no-store and the two CDN no-store headers. [Vercel cache controls](https://vercel.com/docs/caching/cache-control-headers) let edge policies override browser policy, so all three matter.

### Estimated music traffic in decimal GB

One session per player. The first column assumes a full Campus Loop transfer. The second assumes one complete download of each track. The stress column extrapolates the sum of declared response lengths from 83 local 206 responses over 30 minutes of rapid manual rotation. It assumes every advertised byte transfers. Early cancellation can lower that figure. Retries, seeks and later sessions can add traffic.

| Players | One 180 s track | All eight once | Stress rotation |
|---:|---:|---:|---:|
| 10 | 0.036 | 0.182 | 1.921 |
| 100 | 0.360 | 1.816 | 19.207 |
| 500 | 1.801 | 9.079 | 96.035 |
| 1,000 | 3.601 | 18.158 | 192.070 |

This estimates payload sent to players. Uncached reads also incur origin traffic. Actual billing includes request and response headers, invocations and compute. See [Vercel CDN usage](https://vercel.com/docs/manage-cdn-usage). The app starts with zero MP3 requests and loops a selected track in place. One local Chrome test observed one request through re-selection and a natural loop at 3× playback. No persistent audio cache was added. Returning after disposal can fetch a fresh authenticated copy. If rapid skips dominate real usage, coalesce consecutive selections before starting another stream and measure canceled transfers first. Keep the original 160 kb/s encodes and per-request authorization.

## Rebuild

Use python scripts/analyze-audio.py with local NumPy, SciPy, FFmpeg and the ignored inputs. It uses 16 kHz mono analysis, 10 ms frames with a −50 dBFS quiet threshold, and FFmpeg loudness measurements on the original stereo. Review integrated loudness and true peaks, update the gain table in scripts/encode.mjs, then run npm run music:encode. No production FFmpeg process is needed. Linear gain caps the source at −19.5 LUFS with no boost or dynamics processing. FFmpeg ebur128 measured −19.8 to −19.9 LUFS after encoding and a maximum true peak of −3.2 dB. The eight derivatives total 18,157,792 bytes.

WAV is too large for this delivery path. Opus and AAC are efficient alternatives, with different container and platform decoder requirements. One 160 kb/s stereo MP3 per track keeps the longest file below 4 MB, works with Chrome media streaming and avoids duplicate transfers. Unsupported or failed tracks leave effects available. See ARCHITECTURE.md for access checks. For track nine, extend the encoder, build loop, manifest assertion, server list, titles, wrap counts, repo media allowlist and playback tests together. Never place masters in src or dist.
