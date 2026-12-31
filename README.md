# Tachuy — descargas oficiales

Sitio público de descargas de **Tachuy**, analizador forense de la Papelera de reciclaje de Windows, by **wifituga**.

- Portal de herramientas: https://wifituga.github.io/
- Web: https://wifituga.github.io/tachuy-downloads/
- Release actual: https://github.com/wifituga/tachuy-downloads/releases/latest

Este repositorio aloja la página y los ejecutables publicados.

## Cómo está hecha la página

HTML, CSS y JavaScript sin dependencias ni compilación. No hay que editarla al publicar una versión:

- La versión, la fecha, el tamaño y las huellas salen de la API de GitHub.
- Los botones descargan siempre la última release. Los archivos deben llamarse `Tachuy.exe` y `Tachuy.Cli.exe`.
- El comprobador calcula la huella del programa en el navegador y la compara con todas las versiones publicadas.
- Al cambiar `styles.css` o `app.js`, sube el número `?v=` con el que los enlaza `index.html`.

El registro `$I` de la portada es inventado, pero válido: Tachuy lo lee y obtiene los mismos valores. No uses archivos de un caso.

Tipografías: Funnel Display y NoneByte Pixel, una versión en píxeles derivada de ella. Las dos con licencia SIL Open Font License 1.1.

Comparte el estilo de NoneByte. `pixeles.js` dibuja las franjas entre secciones.

© 2026 wifituga.
