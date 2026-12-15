# Análisis de sentimiento en redes sociales

Aplicación web estática que clasifica publicaciones y comentarios en positivo, neutro o negativo, muestra KPIs y permite exportar resultados y comparar campañas. Todo se ejecuta en el navegador; no hay backend.

## Idioma

- La interfaz, los textos visibles y las respuestas al usuario van en español.
- Nombres de funciones, variables y comentarios en español cuando aporten claridad.

## Stack

- HTML5 semántico, CSS3 nativo, JavaScript nativo (sin frameworks ni build).
- Scripts clásicos (no módulos ES) para que funcione abriendo `index.html` directamente desde `file://`.
- Persistencia solo con `localStorage`.

## Estructura

- `index.html`: página única con formulario de análisis, resultados y comparativa.
- `css/estilos.css`: todos los estilos. Variables de color en `:root`.
- `js/lexico.js`: diccionarios (pesos positivos y negativos, emojis, negadores, intensificadores, atenuadores, palabras de alerta, columnas de texto válidas).
- `js/analizador.js`: puntuación de cada publicación (`analizarPublicacion`), análisis por lotes (`analizarLote`) y resumen de KPIs (`resumirResultados`).
- `js/importador.js`: lectura de CSV (parser propio con comillas), JSON y TXT (`extraerTextos`).
- `js/app.js`: interfaz, renderizado con DOM, filtros, paginación, exportación CSV y comparativa de campañas.
- `SPEC.MD`: especificación de módulos técnicos (ingesta, preprocesamiento, motor de sentimiento y visualización).

## Claves de localStorage

- `sentimiento-ultimo-analisis`: último análisis completo (resultados, plataforma, fecha).
- `sentimiento-campanas`: resúmenes guardados para la comparativa (máximo 20).

## Algoritmo de sentimiento

- Se normaliza el texto (minúsculas, sin tildes) y se extraen tokens; se eliminan URLs y menciones.
- Cada palabra del léxico aporta su peso. Un negador en las 3 palabras previas invierte el peso al 50%. Los intensificadores (muy, mucho…) multiplican y los atenuadores (poco, algo…) reducen.
- Emojis y exclamaciones modifican la puntuación.
- La puntuación final se normaliza con `x / sqrt(x² + 8)`, en el rango (-1, 1).
- Umbral de neutralidad: ±0.05.
- El índice neto es el porcentaje de positivas menos el de negativas.
- Las alertas se detectan por palabras clave completas (`\b`), no por análisis semántico.

## Convenciones de código

- Usar solo `const` y `let`. No usar `var`.
- No usar `innerHTML`: crear nodos con `document.createElement` o `createElementNS` (SVG) e insertarlos con `append`/`appendChild`.
- No usar `alert`, `confirm` ni `prompt`. El feedback se muestra en el DOM con `mostrarMensaje`.
- Prevenir el comportamiento por defecto en `submit` y en los botones de formulario.
- Medidas en `rem` con base de 10px (`html { font-size: 62.5% }`).
- Código legible y corto. Comentarios solo cuando no se entienda el código por sí mismo.
- Al añadir palabras al léxico, mantener las claves sin tildes y en minúsculas.

## Cómo probar

- Abrir `index.html` en el navegador, o servir la carpeta con cualquier servidor estático.
- Verificación rápida de sintaxis: `node --check js/*.js`.
- Verificación de la lógica sin navegador: cargar `lexico.js`, `analizador.js` e `importador.js` en un `new Function` y llamar a `analizarPublicacion`.

## Pendiente (fuera del alcance actual)

- Conexión a APIs de redes sociales o modelos de IA externos: requiere un endpoint propio (por ejemplo, Cloudflare Worker) para no exponer claves en el frontend.
- Clasificación con Transformers.js: implica descargar 40–80 MB de modelo; decidir antes de implementarlo.
- Gráficos con Chart.js: no es necesario de momento; el donut y las barras son CSS/SVG propios.
