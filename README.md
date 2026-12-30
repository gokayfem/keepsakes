# Keepsakes

Can you tell what a music box will play without winding it?

[**Try it in your browser**](https://gokayfem.github.io/keepsakes/) · [**Watch the film with sound**](https://gokayfem.github.io/keepsakes/film.html) · [Download both cuts and the offline demo](https://github.com/gokayfem/keepsakes/releases/tag/v1.0.0)

[![A wave scan reveals a spiral fossil, a locket inscription and a music box pin board.](assets/reveal.webp)](https://gokayfem.github.io/keepsakes/film.html)

In this simulation, a hidden shape emits a pressure pulse. All the solver gets is a set of waveforms recorded outside. For the music box, it reconstructs a pattern of pins, reads their heights as pitches and plays the result. **The melody at the end of the film comes from the recovered pins.**

Try it with 18 sensors first. Add more until you can guess what's inside. After the reveal, choose **Swap inside**. The exterior looks identical and the total initial pressure stays the same. The waves arrive at different times.

## What the scan sees

![Eleven simulated exterior recordings, the recovered initial pressure and an artistic rendering of an ammonite.](assets/process.png)

The traces on the left are individually normalized. The middle image shows peak pressure along depth. The last frame adds materials and detail. **The wave calculation uses a uniform medium with a known sound speed and no noise.** It does not model waves traveling through stone, wood or metal. The luminous scan, physical objects and moving gears are illustrations.

1. Simulate a pulse shaped like a fossil, letters or pins. Record pressure for 40 µs at 434 sites on a sphere. Keep another 434 sites for testing.
2. A small joint-embedding predictive architecture (JEPA) estimates missing signals from neighboring recordings. Backprojection uses both measured and predicted signals to place candidate sources.
3. Fit the strengths of those sources to the measured signals alone. Compare the resulting 96³ image against the original and predict the recordings we held back.

Every object has two authored possibilities. The solver reconstructs the pressure field before comparing it with either reference. The music box decoder reads each column of a known grid separately, including pauses.

## Did JEPA help?

In these six clean examples, the physics fit alone had **0.364%** mean relative image error. With JEPA initialization it was **0.388%**. The hybrid recovered both melodies exactly, but the physics-only baseline had slightly lower image error in every case. See the [per-case results, metric definitions and training instructions](README-Keepsakes.md).

## Run locally

Open [docs/index.html](docs/index.html) from a local checkout in a browser with WebGL 2. The interactive demo uses a stylized shader view and runs entirely on your device. The film uses separate 3D scenes driven by the same solver.

To rebuild the demo and check all six cases, use Node 22. No package install is needed.

```sh
npm run build
npm test
```

- [Wave model](physics.js), [backprojection](fast.js), [physics fit](hybrid.js) and [model training](train.py)
- [Hidden patterns, reconstruction and note decoder](objects/cases.js)
- [Film renderer, soundtrack and caption instructions](cinema/Notes.md)

## License

The original project is [MIT licensed](LICENSE). The included Poly Haven lighting and tabletop maps are [CC0](https://polyhaven.com/license). See the [asset credits](cinema/Notes.md#scene-assets).

## Citation

If you use this repository in your work, please cite it using the BibTeX below or the [citation metadata](CITATION.cff). Please also cite any third-party work you use.

Repository maintained by [Gökay Aydoğan](https://www.researchgate.net/profile/Goekay-Aydogan-2) at [fal.ai](https://fal.ai) ([ORCID](https://orcid.org/0000-0002-2343-9433) · [gokay@fal.ai](mailto:gokay@fal.ai)).

<details>
<summary>📚 <i>BibTeX</i></summary>

```bibtex
@misc{aydogan2026keepsakes,
  author       = {Gökay Aydoğan},
  title        = {{Keepsakes}},
  year         = {2026},
  howpublished = {\url{https://github.com/gokayfem/keepsakes}},
  note         = {GitHub repository, fal.ai},
  url          = {https://github.com/gokayfem/keepsakes}
}
```

</details>
