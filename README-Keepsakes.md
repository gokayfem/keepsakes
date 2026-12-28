# Keepsakes · Sonora

Open the standalone HTML file in a graphics-accelerated browser with WebGL 2 and Web Workers. The scan runs locally. Each object has two possible interiors. Try guessing from the first 18 sensors, add more, or skip to the reconstruction. Use **Swap inside** on the result to see the alternate version. Turn on sound for the music box.

## What the experiment measures

A fictional source shaped like the hidden pattern emits a brief pulse. Sensors on a surrounding sphere record signed pressure over time. Both patterns in a pair have equal integrated initial pressure. Timing across the sensors lets us resolve their shapes. A single surface total does not contain this information.

The surfaces are illustrations. We use the free-space wave equation with a uniform known speed of 1.5 mm/µs, a known start time, noiseless sensors and positive, smooth sources. The sensor radius is 30 mm. We model neither a mechanical tap nor transmission through the casing. The pin layout is a flat, unrolled score.

The same joint-embedding model, trained on synthetic waves from random curves and points, interpolates missing traces for all six cases. Backprojection of observed and predicted traces selects a fixed set of Gaussian locations. A nonnegative fit adjusts their strengths using the 434 observed traces alone. We test against 434 withheld recordings. The displayed colors, moving lights and musical sounds are artistic choices.

Matching a fossil or message to a name uses the nearest of the two reference images after the fit. For music, the decoder reads six pitch positions in each of 16 columns and checks for a missing attack. The recovered notes drive playback. In the film, the final chimes come from the test output in checks.json.

## Rebuild

Use Node.js for the offline app and numerical checks. From the archive root, run

```sh
cd objects
node build.cjs Keepsakes.html
node check.cjs 0 1 2
```

The numerical checks compare six outcomes and both note sequences. Relative errors for the field and held-out traces appear in checks.json. The build bundles the included weights and WebAssembly module. To retrain from scratch, run node train_data.cjs followed by python3 train.py in the archive root with PyTorch and NumPy installed.

## Render the film and cover

Install Google Chrome, FFmpeg with libx264, Python with NumPy and the Node dependencies. Starting in the archive root, run

```sh
npm ci
cd objects
node build.cjs Keepsakes.html
node check.cjs 0 1 2
python3 score.py
node film.cjs Keepsakes.html Keepsakes.mp4
node poster.cjs Keepsakes.html Keepsakes.jpg
```

The 54-second film uses the first variant of each case. Motion and titles are drawn by the app at 2560 × 1440 and encoded at 1920 × 1080, 30 frames per second. Fonts and graphics drivers may affect appearance.

## Does JEPA help with these six examples?

To reproduce the table, run `node compare.cjs` from objects. Both fits use the same measurements, support threshold, solver and iteration budget of 55. The physics baseline chooses its source locations and starting strengths from backprojection on the measured sites alone. The hybrid uses the completed backprojection, whose image error before fitting is in the first column. The last two columns score predictions of 434 unused recordings. All numbers are relative L² errors. The image metric covers the sphere of radius 25.5 mm within the 96³ grid.

| Pattern | Image, completed backprojection | Image, physics | Image, hybrid | Unused traces, physics | Unused traces, hybrid |
|---|---:|---:|---:|---:|---:|
| Fish | 28.3364% | 0.3625% | 0.3638% | 0.3587% | 0.3587% |
| Ammonite | 30.8619% | 0.4051% | 0.4082% | 0.3974% | 0.3972% |
| Come home | 37.9565% | 0.3414% | 0.3757% | 0.3183% | 0.3450% |
| Stay wild | 37.3390% | 0.3563% | 0.3845% | 0.3403% | 0.3620% |
| Twinkle, Twinkle | 50.2455% | 0.3328% | 0.3864% | 0.3348% | 0.3858% |
| Frère Jacques | 52.4910% | 0.3850% | 0.4088% | 0.3802% | 0.4066% |
| Mean | 39.5384% | 0.3639% | 0.3879% | 0.3550% | 0.3759% |

The six cases are hand-designed, noise-free sources. The results are specific to these patterns and this iteration budget. They do not establish a general advantage or scientific novelty.
