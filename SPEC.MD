[Entrada de Comentarios] ──► [Limpieza y Tokenización JS] ──► [Motor de Sentimiento] ──► [Dashboard Visual]
  (Manual, CSV o API)          (Minúsculas, sin tildes,        (Diccionario ponderado      (Gráficos, KPIs y
                                detección de negaciones)        o Transformers.js / API)     alertas de crisis)
2. Los 4 módulos técnicos del sistema

A. Módulo de ingesta de datos (HTML + JS)
Como el navegador no puede hacer scraping directo a Instagram o X, la app ofrece tres vías prácticas para cargar las menciones:
- Pegado directo en lote: Un <textarea> donde pegas decenas de comentarios copiados de un post o anuncio (separados por salto de línea).
- Importación de CSV / JSON: Un <input type="file" accept=".csv,.json"> leído con la API nativa FileReader para procesar exportaciones de Meta Business Suite, YouTube Studio o planillas.
- Conexión vía Webhook / Serverless ligero (opcional): Un fetch() hacia un endpoint propio (por ejemplo, un Cloudflare Worker gratuito) que consulte la API oficial de YouTube Data v3 o una API de IA externa sin exponer llaves en el frontend.

B. Preprocesamiento de texto (JavaScript puro)
Antes de evaluar cada comentario, una función limpia el texto para evitar falsos negativos:
- Convierte todo a minúsculas y normaliza caracteres (normalize("NFD") para manejar tildes).
- Separa el texto en palabras (tokens) y conserva emojis (ya que 😡, 🔥, ❤️ o 👎 cargan gran parte del sentimiento en redes).
- Detecta modificadores y negaciones en español (ej. "no es malo" invierte la polaridad negativa de "malo"; "muy lento" amplifica el peso negativo).

C. Motor de clasificación de sentimiento (3 enfoques posibles)
En un stack puro HTML/CSS/JS puedes implementar el análisis de tres maneras según qué tan preciso lo necesites:

| Enfoque | Cómo funciona en JS | Ventajas y limitaciones |
|---|---|---|
| 1. Léxico ponderado (Reglas + Diccionario JSON) | Comparas cada palabra y emoji contra un diccionario local en español con puntajes de -5 a +5 (incluyendo modismos chilenos como "filete", "fome", "pésimo", "carozzi"). | Instantáneo, funciona offline y cero costo. Le cuesta detectar sarcasmo complejo. |
| 2. Machine Learning en el navegador (Transformers.js) | Cargas un modelo preentrenado multilingüe (ej. BERT o RoBERTa cuantizado) directamente en el navegador mediante WebAssembly/WebGPU. | Alta precisión contextual sin servidor. La primera carga descarga ~40–80 MB en caché del navegador. |
| 3. API externa vía fetch() | Envías el lote de comentarios a un modelo LLM (como Gemini Flash o Groq) pidiendo respuesta estructurada en JSON (sentimiento, emocion, tema). | Detecta ironía, intención de compra y reclamos críticos. Requiere pasar por un proxy/Worker para proteger la API Key. |

D. Visualización y métricas accionables (HTML + CSS + JS)
Con los resultados clasificados, el DOM se actualiza dinámicamente mostrando:
- KPIs principales: Porcentaje de comentarios Positivos, Neutros y Negativos, más un índice neto de satisfacción.
- Gráficos ligeros: Barras de progreso animadas con CSS puro (width: 68%) o gráficos con Chart.js vía CDN.
- Detector de alertas y temas: Filtrado rápido de comentarios negativos con palabras clave ("precio", "envío", "no funciona", "estafa") para priorizar respuestas urgentes.
- Exportación: Botón para descargar el reporte procesado en CSV o guardarlo en localStorage para comparar campañas entre fechas.

3. Estructura de archivos del proyecto
