# Keepsakes · Macro cut

A 54-second film in three chapters. Every frame is rendered from animated 3D scenes. The inscriptions, fossil ridges and musical pins are informed by the inverse solver. The camera, scan lighting, surface finishes and cutaways are artistic choices. The shapes emit initial pressure in an idealized uniform medium. Their surrounding materials are not included in the acoustic model.

The blue scan interpolates pressure reconstructions made with 18 recordings, 140 recordings, JEPA-assisted backprojection and the full physics fit. Dots and the light sweep are visual cues, independent of physical sensor placement. The ammonite combines an authored spiral with relief from the recovered pressure. The locket has recessed lettering from the recovered volume. The comb, rails and gear train are an illustrative mechanism with the notes and timing from the original Sonora box experiment.

## Scene assets

The props and their materials are generated in JavaScript. Photographic studio lighting and tabletop maps come from Poly Haven.

- [Brown Photostudio 02](https://polyhaven.com/a/brown_photostudio_02)
- [Wood Table Worn](https://polyhaven.com/a/wood_table_worn)
- [Wood Table 001](https://polyhaven.com/a/wood_table_001)

## Rebuild

Use Node.js, Chrome with WebGL 2, Python with NumPy and FFmpeg. The top level of the archive contains the original Sonora solver. See README-Keepsakes.md for the earlier explanatory cut and numerical tests. The cinema folder contains the macro cut.

From the root of the archive, run

```sh
npm ci
cd objects
node check.cjs 0 1 2
python3 score.py
cd ../cinema
npm ci
node fields.cjs
python3 -m http.server 8127 -b 127.0.0.1
```

With the server running, open a second terminal in cinema. Run

```sh
node run.cjs film 012
printf 'file 0b.mp4\nfile 1b.mp4\nfile 2b.mp4\n' > list.txt
ffmpeg -f concat -safe 0 -i list.txt -i ../objects/score.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart Keepsakes-Macro.mp4
```

The film renders at 2880 × 1440, then downsamples to 2560 × 1280 at 24 frames per second. The locket fabric grain varies slightly between runs. The supplied movie used uncapped CRF 16 for the first chapter. This script caps peak bit rate on all chapters. For a high-resolution still, run `node run.cjs still 1 1.78`. The first argument after still is the zero-based chapter and the second is time in seconds within the chapter.

## Short annotations

Use Python with Pillow, FFmpeg and a locally installed serif font pair. Run from this folder.

```sh
python3 fieldnotes.py Keepsakes-Macro.mp4 Keepsakes-Fieldnotes.mp4
```

This adds five brief annotations to the scan sequences at 1920 × 960 and copies the original soundtrack. The default font is New York on macOS. On other systems, pass local font paths with `--font` and `--italic`. Use `--preview` to check line lengths before rendering. No font files are distributed.
