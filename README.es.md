# Eulises Avila Motion

[English](README.md) · **Español** · [Eulises Avila](https://eulis.es/) · [MIT](LICENSE)

Convierte una secuencia JSON y subtítulos SRT en un video vertical con títulos animados y gráficos de barras. Usa un clip local o genera una pieza desde cero.

![Demostración animada de dos escenas con subtítulos](examples/preview.gif)

## Prueba en tu equipo

Necesitas Node.js 22 o superior, FFmpeg con libass y libx264, y una fuente compatible con Arial, como Liberation Sans. Las pruebas también usan ffprobe. No hay paquetes npm que instalar.

```sh
git clone https://github.com/megamasterbit/eulises-avila-motion.git
cd eulises-avila-motion
npm run demo
```

Abre `demo.mp4`. El ejemplo dura seis segundos y utiliza valores ficticios. Elige un nombre de salida nuevo para cada versión.

## Usa tu propio video

```sh
node bin/motion.js examples/story.json output.mp4 --video clip.mp4 --srt examples/demo.srt
```

Edita el [guion](examples/story.json) y los [subtítulos](examples/demo.srt). El procesado es local. La salida es un MP4 H.264 de 1080 × 1920 a 30 fps, con recorte centrado y audio AAC si el clip incluye sonido. La duración del guion limita el render. Un clip más corto puede terminar antes.

Esta primera versión trabaja con subtítulos existentes. La transcripción automática y la edición de varias tomas quedan fuera de esta versión.

## Para contribuir

Ejecuta `npm test` desde la raíz. Para reportar un problema, incluye las versiones de Node y FFmpeg y un ejemplo mínimo con datos ficticios. Evita publicar grabaciones privadas.

[Guía de formato](docs/format.md) · [Licencias y créditos](NOTICE.md) · [Autor · Eulises Avila](https://eulis.es/)
