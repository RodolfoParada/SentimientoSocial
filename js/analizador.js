const UMBRAL_SENTIMIENTO = 0.05;
const CONSTANTE_NORMALIZACION = 8;
const VENTANA_NEGACION = 3;
const VENTANA_MODIFICADORES = 2;
const FACTOR_NEGACION = -0.5;
const PESO_EXCLAMACION = 0.3;
const MAXIMO_EXCLAMACIONES = 3;

function normalizarTexto(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function extraerTokens(texto) {
  const textoLimpio = normalizarTexto(texto)
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/@\w+/g, " ");
  return textoLimpio.match(/[a-z0-9]+/g) ?? [];
}

function obtenerPesoPalabra(palabra) {
  if (Object.hasOwn(PESOS_POSITIVOS, palabra)) return PESOS_POSITIVOS[palabra];
  if (Object.hasOwn(PESOS_NEGATIVOS, palabra)) return PESOS_NEGATIVOS[palabra];
  return 0;
}

function calcularMultiplicador(tokensPrevios) {
  return tokensPrevios.reduce((multiplicador, token) => {
    if (Object.hasOwn(INTENSIFICADORES, token)) return multiplicador * INTENSIFICADORES[token];
    if (Object.hasOwn(ATENUADORES, token)) return multiplicador * ATENUADORES[token];
    return multiplicador;
  }, 1);
}

function puntuarEmojis(texto) {
  const emojisEncontrados = [];
  let puntuacion = 0;

  Object.entries(PESOS_EMOJIS).forEach(([emoji, peso]) => {
    const apariciones = texto.split(emoji).length - 1;
    if (apariciones === 0) return;
    puntuacion += peso * apariciones;
    emojisEncontrados.push(emoji);
  });

  return { puntuacion, emojisEncontrados };
}

function redondear(numero) {
  return Math.round(numero * 1000) / 1000;
}

function clasificarPuntuacion(puntuacion) {
  if (puntuacion >= UMBRAL_SENTIMIENTO) return "positivo";
  if (puntuacion <= -UMBRAL_SENTIMIENTO) return "negativo";
  return "neutro";
}

function analizarPublicacion(textoOriginal) {
  const tokens = extraerTokens(textoOriginal);
  const palabrasPositivas = new Set();
  const palabrasNegativas = new Set();
  let puntuacion = 0;

  tokens.forEach((palabra, indice) => {
    const pesoBase = obtenerPesoPalabra(palabra);
    if (pesoBase === 0) return;

    const tokensPrevios = tokens.slice(Math.max(0, indice - VENTANA_NEGACION), indice);
    const multiplicador = calcularMultiplicador(tokensPrevios.slice(-VENTANA_MODIFICADORES));
    const hayNegacion = tokensPrevios.some(token => PALABRAS_NEGACION.includes(token));
    const peso = pesoBase * multiplicador * (hayNegacion ? FACTOR_NEGACION : 1);

    puntuacion += peso;
    if (peso > 0) palabrasPositivas.add(palabra);
    else palabrasNegativas.add(palabra);
  });

  const { puntuacion: puntosEmojis, emojisEncontrados } = puntuarEmojis(textoOriginal);
  puntuacion += puntosEmojis;

  const exclamaciones = Math.min((textoOriginal.match(/!/g) ?? []).length, MAXIMO_EXCLAMACIONES);
  if (puntuacion !== 0) puntuacion += Math.sign(puntuacion) * exclamaciones * PESO_EXCLAMACION;

  const puntuacionNormalizada = puntuacion / Math.sqrt(puntuacion * puntuacion + CONSTANTE_NORMALIZACION);
  const textoNormalizado = normalizarTexto(textoOriginal);
  const alertas = PALABRAS_ALERTA.filter(termino => new RegExp(`\\b${termino}\\b`).test(textoNormalizado));

  return {
    puntuacion: redondear(puntuacionNormalizada),
    etiqueta: clasificarPuntuacion(puntuacionNormalizada),
    palabrasPositivas: [...palabrasPositivas],
    palabrasNegativas: [...palabrasNegativas],
    emojis: emojisEncontrados,
    alertas
  };
}

function analizarLote(textos, plataforma) {
  return textos.map((texto, indice) => ({
    id: indice + 1,
    plataforma,
    texto,
    ...analizarPublicacion(texto)
  }));
}

function resumirResultados(resultados) {
  const total = resultados.length;
  const conteo = { positivo: 0, neutro: 0, negativo: 0 };
  const frecuencias = new Map();
  let sumaPuntuaciones = 0;

  resultados.forEach(resultado => {
    conteo[resultado.etiqueta] += 1;
    sumaPuntuaciones += resultado.puntuacion;
    [...resultado.palabrasPositivas, ...resultado.palabrasNegativas].forEach(palabra => {
      frecuencias.set(palabra, (frecuencias.get(palabra) ?? 0) + 1);
    });
  });

  const porcentaje = valor => (total === 0 ? 0 : Math.round((valor / total) * 100));
  const porcentajes = {
    positivo: porcentaje(conteo.positivo),
    neutro: porcentaje(conteo.neutro),
    negativo: porcentaje(conteo.negativo)
  };

  return {
    total,
    conteo,
    porcentajes,
    indiceNeto: porcentajes.positivo - porcentajes.negativo,
    alertas: resultados.filter(resultado => resultado.alertas.length > 0).length,
    puntuacionMedia: total === 0 ? 0 : redondear(sumaPuntuaciones / total),
    topPalabras: [...frecuencias.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
  };
}
