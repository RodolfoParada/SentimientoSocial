const PESOS_POSITIVOS = {
  genial: 3, excelente: 3, increible: 3, maravilloso: 3, fantastico: 3, perfecto: 3,
  encanta: 2, encantan: 2, encanto: 2, gusta: 1, gustan: 1, gusto: 1, amo: 3, feliz: 3, felicidades: 3, felices: 3,
  alegre: 2, alegria: 2, contento: 2, contenta: 2, gracias: 2, agradecido: 2, agradecida: 2,
  recomiendo: 2, recomendado: 2, recomendable: 2, mejor: 2, mejores: 2, bonito: 2, bonita: 2,
  hermoso: 2, hermosa: 2, lindo: 2, linda: 2, divertido: 2, divertida: 2, emocionado: 2,
  emocionada: 2, emocion: 2, emocionante: 2, orgulloso: 2, orgullosa: 2, esperanza: 2,
  bien: 1, buena: 1, bueno: 1, util: 2, rapido: 1, rapida: 1, facil: 1, calidad: 1,
  satisfecho: 2, satisfecha: 2, disfrute: 2, disfrutar: 2, disfruto: 2, dulce: 1,
  amable: 2, amables: 2, profesional: 2, exito: 3, logro: 2, logrado: 2, sonrisa: 2,
  paz: 2, tranquilo: 2, tranquila: 2, relajado: 2, relajante: 2, apoyo: 2, cariño: 2,
  carino: 2, bravo: 1, aplausos: 2, ganar: 2, ganamos: 2, celebrar: 2, celebracion: 2,
  love: 3, great: 3, good: 1, awesome: 3, amazing: 3, best: 2, happy: 3, thanks: 2,
  nice: 2, excellent: 3, wonderful: 3, beautiful: 2, recommend: 2
};

const PESOS_NEGATIVOS = {
  malo: -2, mala: -2, mal: -2, horrible: -3, terrible: -3, pesimo: -3, pesima: -3,
  asco: -3, odio: -3, odiar: -3, odiado: -3, detesto: -3, triste: -2, tristeza: -2,
  enojado: -2, enojada: -2, enfadado: -2, enfadada: -2, furioso: -3, furiosa: -3,
  molesto: -2, molesta: -2, decepcion: -2, decepcionado: -2, decepcionada: -2,
  decepcionante: -2, peor: -3, peores: -2, fatal: -3, basura: -3, estafa: -3,
  estafas: -3, fraude: -3, queja: -2, quejas: -2, problema: -1, problemas: -1,
  error: -2, errores: -2, fallo: -2, fallos: -2, lento: -1, lenta: -1, caro: -1,
  cara: -1, aburrido: -2, aburrida: -2, inutil: -2, pena: -2, lastima: -2, miedo: -2,
  preocupado: -2, preocupada: -2, ansiedad: -2, estres: -2, dolor: -2, llorar: -2,
  llore: -2, sufrir: -2, sufro: -2, mentira: -2, mentiroso: -3, mentirosa: -3,
  odioso: -3, grosero: -2, grosera: -2, maltrato: -3, abuso: -3, desastre: -3,
  desastroso: -3, fracaso: -3, aburre: -2, harto: -2, harta: -2, cansado: -1,
  cansada: -1, defraudado: -3, defraudada: -3, sucio: -2, peligro: -2, peligroso: -2,
  robo: -3, robar: -3, insoportable: -3, verguenza: -2, idiota: -3, estupido: -3,
  estupida: -3, ridiculo: -2, ridicula: -2, espantoso: -3, espantosa: -3, crisis: -2,
  guerra: -2, muerte: -2, vergonzoso: -2, vergonzosa: -2, incompetente: -3, vacio: -1,
  hate: -3, bad: -2, worst: -3, sad: -2, angry: -2, awful: -3, sucks: -3,
  disappointed: -2, boring: -2, scam: -3, fail: -2, broken: -2, ugly: -2, stupid: -3
};

const PESOS_EMOJIS = {
  "😀": 2, "😃": 2, "😄": 2, "😁": 2, "😊": 2, "🙂": 1, "😍": 3, "🥰": 3, "😎": 2,
  "❤️": 2, "💕": 2, "👍": 1, "🎉": 2, "👏": 2, "🙏": 1, "💪": 2, "☀️": 1,
  "😢": -2, "😭": -2, "😡": -3, "😠": -3, "👎": -2, "💔": -3, "😞": -2, "😤": -2,
  "🤬": -3, "😒": -1, "😩": -2, "😫": -2, "🤮": -3, "😱": -1
};

const PALABRAS_NEGACION = [
  "no", "nunca", "jamas", "tampoco", "ni", "sin", "nada", "ninguno", "ninguna",
  "not", "never"
];

const INTENSIFICADORES = {
  muy: 1.5, mucho: 1.5, mucha: 1.5, demasiado: 1.5, demasiada: 1.5, super: 1.5,
  bastante: 1.3, tan: 1.3, realmente: 1.3, totalmente: 1.5, extremadamente: 1.5,
  increiblemente: 1.5, very: 1.5, really: 1.3
};

const PALABRAS_ALERTA = [
  "precio", "envio", "no funciona", "estafa", "reembolso", "devolucion", "reclamo",
  "urgente", "defectuoso", "roto", "cobro", "cobraron", "fraude", "nunca llego"
];

const COLUMNAS_TEXTO = [
  "texto", "comentario", "mensaje", "publicacion", "contenido", "text", "message", "comment"
];

const ATENUADORES = {
  poco: 0.6, algo: 0.7, apenas: 0.6, casi: 0.7, slightly: 0.6
};
