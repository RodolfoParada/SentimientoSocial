# Análisis de sentimiento en redes sociales

Aplicación web que clasifica publicaciones y comentarios de redes sociales como **positivos**, **neutros** o **negativos**. Muestra indicadores clave, gráficos, alertas para priorizar respuestas, y permite exportar resultados o comparar campañas entre fechas.

Todo el análisis se ejecuta en el navegador. No hay servidor ni base de datos, y ningún texto sale de tu equipo.

## Funcionalidades

- **Entrada de datos**: pegar publicaciones en un cuadro de texto (una por línea), cargar un ejemplo o importar archivos `.txt`, `.csv` o `.json`.
- **Análisis de sentimiento**: cada publicación recibe una puntuación entre -1 y +1 y una etiqueta (positivo, neutro o negativo).
- **Indicadores (KPIs)**: total de publicaciones, porcentaje de positivas, neutras y negativas, índice neto de satisfacción (positivas menos negativas) y número de alertas.
- **Gráficos**: donut con leyenda y barras de progreso animadas.
- **Palabras clave**: las palabras con carga emocional más repetidas, en formato de chips.
- **Alertas**: detección de publicaciones con temas críticos como precio, envío, "no funciona", estafa, reembolso o reclamo.
- **Tabla de publicaciones**: filtros por sentimiento (incluido "con alerta"), búsqueda de texto y paginación de 10 en 10.
- **Exportación**: descarga de los resultados en CSV, compatible con Excel.
- **Comparativa de campañas**: guarda el resumen de cada análisis en el navegador (hasta 20) para comparar fechas y redes.

## Cómo funciona

1. **Entrada**: las publicaciones se leen desde el texto pegado o desde el archivo importado. En CSV se detecta la columna de texto (`texto`, `comentario`, `mensaje`, etc.); en JSON se aceptan listas de textos u objetos con un campo de texto.
2. **Preprocesamiento**: el texto se pasa a minúsculas, se eliminan tildes y se separan las palabras. Se descartan URLs y menciones (`@usuario`).
3. **Puntuación**:
   - Cada palabra del léxico en español aporta un peso positivo o negativo.
   - Si hay una negación (*no*, *nunca*, *sin*…) en las 3 palabras previas, el peso se invierte al 50%. Así, "no es malo" no cuenta como negativo.
   - Los intensificadores (*muy*, *mucho*, *super*…) multiplican el peso y los atenuadores (*poco*, *algo*…) lo reducen.
   - Los emojis (😡, ❤️, 👎…) y las exclamaciones también suman o restan.
4. **Clasificación**: la puntuación acumulada se normaliza con la fórmula `x / √(x² + 8)`, lo que deja el resultado entre -1 y +1. Si está entre -0.05 y +0.05, la publicación es neutra.
5. **Resumen**: con todas las publicaciones clasificadas se calculan los KPIs, las palabras más repetidas y las alertas.

El léxico, las negaciones y los modificadores están en `js/lexico.js`. El motor de puntuación está en `js/analizador.js`.

> **Nota**: el motor es un análisis por reglas y diccionario, no un modelo de machine learning. Funciona bien con lenguaje directo, pero puede fallar con la ironía, el sarcasmo o expresiones muy coloquiales que no estén en el léxico.

## Tecnologías

- **HTML5** semántico para la estructura.
- **CSS3** nativo, con variables, Grid, Flexbox, animaciones y diseño adaptable (responsive).
- **JavaScript** nativo (ES2022), sin frameworks ni dependencias externas. Los gráficos son SVG y CSS propios.
- **localStorage** del navegador para guardar el último análisis y las campañas.
- **FileReader / Blob** para importar y exportar archivos.

No requiere instalación, compilación ni conexión a internet después de descargar el proyecto.

## Estructura del proyecto

```
1.redes-sociales/
├── index.html          Página principal (formulario, resultados y comparativa)
├── css/
│   └── estilos.css     Estilos, variables de color y diseño responsive
├── js/
│   ├── lexico.js       Léxico en español, emojis, negadores, modificadores y alertas
│   ├── analizador.js   Puntuación de publicaciones y resumen de KPIs
│   ├── importador.js   Lectura de CSV, JSON y TXT
│   └── app.js          Interfaz: eventos, renderizado, filtros, exportación y comparativa
├── SPEC.MD             Especificación de los módulos técnicos
├── CLAUDE.md           Contexto y convenciones del proyecto
└── README.md           Este documento
```

## Cómo ejecutarlo

Opción 1, la más sencilla: abre `index.html` directamente en el navegador (doble clic).

Opción 2, con un servidor local (opcional):

```bash
cd 1.redes-sociales
python3 -m http.server 8000
```

Después visita `http://localhost:8000`.

### Probar rápido

1. Pulsa **Cargar ejemplo**.
2. Pulsa **Analizar**.
3. Revisa los KPIs, la tabla y las alertas.
4. Pulsa **Guardar campaña** para añadirla a la comparativa.

## Verificación

```bash
node --check js/*.js
```

## Limitaciones y pendientes

- No se conecta directamente a Instagram, X, TikTok, Facebook ni YouTube. Para analizar comentarios reales, expórtalos desde la plataforma (por ejemplo, Meta Business Suite o YouTube Studio) e impórtalos en CSV o JSON.
- Un análisis con API externa o un modelo como Transformers.js mejoraría el reconocimiento de ironía, pero requiere un servidor intermediario para proteger las claves o descargar un modelo grande. Está fuera del alcance actual.
- Los datos guardados (último análisis y campañas) viven solo en el navegador donde se generaron.

## Créditos

Proyecto desarrollado con asistencia de **Claude Code** (Anthropic), un asistente de programación con IA. La persona que lo dirigió definió el objetivo, revisó las decisiones de diseño y validó el resultado.
