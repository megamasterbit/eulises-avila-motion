# Eulises Avila Motion

**English** · [Español](README.es.md) · [Eulises Avila](https://eulis.es/) · [MIT](LICENSE)

Render vertical videos with animated titles, bar charts and SRT captions from a JSON timeline. Start with a local clip or generate a standalone graphic.

![Two animated scenes with bar charts and captions](examples/preview.gif)

## Quick start

Use Node.js 22 or later, FFmpeg with libass and libx264, and an Arial-compatible font such as Liberation Sans. Tests also use ffprobe. There are no npm dependencies to install.

```sh
git clone https://github.com/megamasterbit/eulises-avila-motion.git
cd eulises-avila-motion
npm run demo
```

Open `demo.mp4`. The six-second example uses synthetic values. Choose a fresh output filename for each render.

## Bring your own footage

```sh
node bin/motion.js examples/story.json output.mp4 --video clip.mp4 --srt examples/demo.srt
```

Edit the [timeline](examples/story.json) and [captions](examples/demo.srt). Rendering runs locally. Output is a center-cropped 1080 × 1920 H.264 MP4 at 30 fps, with AAC audio when available. The timeline caps the render length. Shorter clips may end earlier.

This first release consumes existing captions. Automatic transcription and multi-clip editing are outside its current scope.

## Contributing

Run `npm test` from the repository root. For bug reports, include your Node and FFmpeg versions and a minimal synthetic example. Keep private footage out of issues and pull requests.

[Format guide](docs/format.md) · [Licenses and credits](NOTICE.md) · [Author · Eulises Avila](https://eulis.es/)
