# Timeline / Guion

[Example / Ejemplo](../examples/story.json) · [Eulises Avila](https://eulis.es/)

| Field | English | Español |
|---|---|---|
| brand | Persistent name, up to 24 characters | Firma fija de hasta 24 caracteres |
| duration | Seconds, 1–86400 | Segundos, de 1 a 86400 |
| scenes | Ordered, non-overlapping intervals | Intervalos ordenados sin solapamiento |
| start, end | Seconds from zero, at least one second apart | Segundos desde cero, duración mínima de un segundo |
| label, title, accent | Three required strings, up to 32 characters each | Tres textos obligatorios de hasta 32 caracteres cada uno |
| values | Optional array of three integers from 0 to 9999 | Lista opcional de tres enteros entre 0 y 9999 |

Each chart scales to its own maximum. Keep the same maximum when comparing bar lengths across scenes. The bars show values in input order.

Cada gráfico usa su propio máximo. Para comparar longitudes entre escenas, mantén el mismo máximo. Las barras siguen el orden de entrada.

## SRT

Use numbered, non-overlapping cues in UTF-8, one or two plain text lines per cue and at most 36 characters per line. Keep captions inside the timeline. Backslashes, braces and control characters are rejected. Check wide lettering before publishing.

Usa bloques numerados en UTF-8, sin solapamientos, con una o dos líneas de texto plano de hasta 36 caracteres por línea. Los tiempos deben quedar dentro del guion. Se rechazan barras invertidas, llaves y caracteres de control. Comprueba el ancho de los textos antes de publicar.

## Rendering / Exportación

Use trusted local media. Allow space for a temporary MP4 and the output copy. FFmpeg must be on PATH. Check the installed build with `ffmpeg -filters` and `ffmpeg -encoders` if rendering fails.

Usa archivos locales de confianza. Reserva espacio para un MP4 temporal y la copia de salida. FFmpeg debe estar en PATH. Si falla la exportación, comprueba los filtros y codificadores disponibles con `ffmpeg -filters` y `ffmpeg -encoders`.
