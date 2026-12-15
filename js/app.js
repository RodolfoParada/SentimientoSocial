const CLAVE_ALMACENAMIENTO = "sentimiento-ultimo-analisis";
const CLAVE_CAMPANAS = "sentimiento-campanas";
const MAXIMO_CAMPANAS = 20;
const PUBLICACIONES_POR_PAGINA = 10;
const LIMITE_PUBLICACIONES = 1000;
const TAMANO_MAXIMO_ARCHIVO = 1024 * 1024;
const ESPACIO_SVG = "http://www.w3.org/2000/svg";
const DURACION_MENSAJE = 3500;

const ETIQUETAS_SENTIMIENTO = { positivo: "Positivo", neutro: "Neutro", negativo: "Negativo" };
const OPCIONES_FILTRO = [
  { valor: "todos", texto: "Todos los sentimientos" },
  { valor: "positivo", texto: "Positivos" },
  { valor: "neutro", texto: "Neutros" },
  { valor: "negativo", texto: "Negativos" },
  { valor: "alerta", texto: "Con alerta" }
];

const PUBLICACIONES_EJEMPLO = [
  "¡Qué día tan genial! Acabo de terminar mi primera sesión de yoga y me siento feliz 😊",
  "No me gusta nada el nuevo diseño de la app, es muy confuso y lento.",
  "Llegó el pedido hoy. Todo bien, empaquetado perfecto y rápido. Lo recomiendo.",
  "El tráfico de esta mañana ha sido un desastre otra vez 😡",
  "Hoy he subido el vídeo al canal. Mañana publico el siguiente.",
  "Estoy muy decepcionado con el servicio al cliente, nadie responde.",
  "Gracias a todos por los mensajes de apoyo, me emociona ver tanto cariño ❤️",
  "Mañana hay reunión a las 10 en la sala 3.",
  "Pésimo restaurante, la comida estaba fría y el personal fue grosero.",
  "Me encanta este lugar, siempre tienen buena música y el café es excelente ☕",
  "No está mal, pero tampoco es nada especial.",
  "Qué mal lo ha hecho el equipo hoy, qué vergüenza.",
  "El producto llegó roto y nadie contesta el reclamo, quiero el reembolso ya 😠",
  "Me cobraron dos veces el pedido, esto es una estafa."
];

const elementos = {
  formulario: document.getElementById("formulario-analisis"),
  plataforma: document.getElementById("plataforma"),
  publicaciones: document.getElementById("publicaciones"),
  contador: document.getElementById("contador-lineas"),
  botonEjemplo: document.getElementById("boton-ejemplo"),
  botonImportar: document.getElementById("boton-importar"),
  archivo: document.getElementById("archivo"),
  botonLimpiar: document.getElementById("boton-limpiar"),
  botonGuardarCampana: document.getElementById("boton-guardar-campana"),
  botonExportar: document.getElementById("boton-exportar"),
  resumenAnalisis: document.getElementById("resumen-analisis"),
  contenedorResultados: document.getElementById("contenedor-resultados"),
  contenedorComparativa: document.getElementById("contenedor-comparativa"),
  botonBorrarCampanas: document.getElementById("boton-borrar-campanas"),
  mensajes: document.getElementById("mensajes")
};

let estado = { resultados: [], plataforma: "", fecha: "" };
let campanas = [];
let filtros = { sentimiento: "todos", busqueda: "", pagina: 1 };
let vistaTabla = null;

function crearElemento(etiqueta, clases = [], texto = "") {
  const elemento = document.createElement(etiqueta);
  if (clases.length > 0) elemento.className = clases.join(" ");
  if (texto !== "") elemento.textContent = texto;
  return elemento;
}

function crearElementoSvg(etiqueta, atributos) {
  const elemento = document.createElementNS(ESPACIO_SVG, etiqueta);
  Object.entries(atributos).forEach(([nombre, valor]) => elemento.setAttribute(nombre, valor));
  return elemento;
}

function formatearPuntuacion(valor) {
  return valor > 0 ? `+${valor}` : String(valor);
}

function mostrarMensaje(texto, tipo = "exito") {
  const mensaje = crearElemento("div", ["mensaje", `mensaje--${tipo}`], texto);
  elementos.mensajes.append(mensaje);
  setTimeout(() => mensaje.remove(), DURACION_MENSAJE);
}

function crearEstadoVacio(icono, titulo, descripcion) {
  const contenedor = crearElemento("div", ["estado-vacio"]);
  contenedor.append(
    crearElemento("span", ["estado-vacio__icono"], icono),
    crearElemento("h3", ["estado-vacio__titulo"], titulo),
    crearElemento("p", ["estado-vacio__texto"], descripcion)
  );
  return contenedor;
}

function obtenerPublicaciones() {
  return elementos.publicaciones.value
    .split("\n")
    .map(linea => linea.trim())
    .filter(linea => linea !== "");
}

function actualizarContador() {
  elementos.contador.textContent = String(obtenerPublicaciones().length);
}

function guardarEstado() {
  try {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(estado));
  } catch {
    mostrarMensaje("No se pudo guardar el último análisis en este navegador.", "error");
  }
}

function cargarEstado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO));
    if (guardado && Array.isArray(guardado.resultados)) estado = guardado;
  } catch {
    estado = { resultados: [], plataforma: "", fecha: "" };
  }
}

function guardarCampanas() {
  try {
    localStorage.setItem(CLAVE_CAMPANAS, JSON.stringify(campanas));
  } catch {
    mostrarMensaje("No se pudo guardar la comparativa en este navegador.", "error");
  }
}

function cargarCampanas() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_CAMPANAS));
    campanas = Array.isArray(guardadas) ? guardadas : [];
  } catch {
    campanas = [];
  }
}

function analizarFormulario(evento) {
  evento.preventDefault();
  const publicaciones = obtenerPublicaciones();

  if (publicaciones.length === 0) {
    mostrarMensaje("Escribe o importa al menos una publicación para analizar.", "error");
    return;
  }

  if (publicaciones.length > LIMITE_PUBLICACIONES) {
    mostrarMensaje(`Solo se analizarán las primeras ${LIMITE_PUBLICACIONES} publicaciones.`, "error");
  }

  const plataforma = elementos.plataforma.value;
  estado = {
    resultados: analizarLote(publicaciones.slice(0, LIMITE_PUBLICACIONES), plataforma),
    plataforma,
    fecha: new Date().toISOString()
  };
  guardarEstado();
  filtros = { sentimiento: "todos", busqueda: "", pagina: 1 };
  renderizarResultados();
  mostrarMensaje(`Se han analizado ${estado.resultados.length} publicaciones.`);
  document.getElementById("resultados").scrollIntoView({ behavior: "smooth" });
}

function cargarEjemplo() {
  elementos.publicaciones.value = PUBLICACIONES_EJEMPLO.join("\n");
  actualizarContador();
  mostrarMensaje("Ejemplo cargado. Pulsa Analizar para ver el resultado.");
}

function limpiarFormulario() {
  elementos.publicaciones.value = "";
  actualizarContador();
  mostrarMensaje("Formulario limpio.");
}

async function importarArchivo(evento) {
  const archivo = evento.target.files[0];
  evento.target.value = "";
  if (!archivo) return;

  if (archivo.size > TAMANO_MAXIMO_ARCHIVO) {
    mostrarMensaje("El archivo supera el tamaño máximo de 1 MB.", "error");
    return;
  }

  try {
    const contenido = await archivo.text();
    const textos = extraerTextos(archivo.name, contenido)
      .map(texto => texto.replace(/\s*\n\s*/g, " ").trim())
      .filter(texto => texto !== "");

    if (textos.length === 0) {
      mostrarMensaje("El archivo no contiene publicaciones.", "error");
      return;
    }

    elementos.publicaciones.value = textos.join("\n");
    actualizarContador();
    mostrarMensaje(`Archivo "${archivo.name}" importado: ${textos.length} publicaciones.`);
  } catch (error) {
    mostrarMensaje(`No se pudo leer el archivo. ${error.message}`, "error");
  }
}

function renderizarResultados() {
  elementos.contenedorResultados.replaceChildren();
  const hayResultados = estado.resultados.length > 0;
  elementos.botonExportar.disabled = !hayResultados;
  elementos.botonGuardarCampana.disabled = !hayResultados;

  if (!hayResultados) {
    elementos.resumenAnalisis.textContent = "Todavía no hay ningún análisis.";
    elementos.contenedorResultados.append(
      crearEstadoVacio(
        "💬",
        "Aún no hay resultados",
        "Escribe o importa publicaciones en el formulario y pulsa Analizar para ver el sentimiento."
      )
    );
    return;
  }

  const fecha = new Date(estado.fecha).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
  elementos.resumenAnalisis.textContent =
    `${estado.resultados.length} publicaciones · ${estado.plataforma} · ${fecha}`;

  const resumen = resumirResultados(estado.resultados);
  elementos.contenedorResultados.append(
    crearTarjetasResumen(resumen),
    crearFilaGraficos(resumen),
    crearSeccionPublicaciones()
  );
  renderizarTabla();
}

function crearTarjetasResumen(resumen) {
  const tarjetas = crearElemento("div", ["estadisticas"]);
  tarjetas.append(
    crearTarjetaEstadistica("Publicaciones", String(resumen.total), ""),
    crearTarjetaEstadistica("Positivas", `${resumen.porcentajes.positivo}%`, "estadistica--positivo"),
    crearTarjetaEstadistica("Neutras", `${resumen.porcentajes.neutro}%`, "estadistica--neutro"),
    crearTarjetaEstadistica("Negativas", `${resumen.porcentajes.negativo}%`, "estadistica--negativo"),
    crearTarjetaEstadistica("Índice neto", formatearPuntuacion(resumen.indiceNeto), ""),
    crearTarjetaEstadistica("Con alerta", String(resumen.alertas), resumen.alertas > 0 ? "estadistica--alerta" : "")
  );
  return tarjetas;
}

function crearTarjetaEstadistica(titulo, valor, claseModificador) {
  const tarjeta = crearElemento("article", ["tarjeta", "estadistica", claseModificador].filter(Boolean));
  tarjeta.append(
    crearElemento("p", ["estadistica__titulo"], titulo),
    crearElemento("p", ["estadistica__valor"], valor)
  );
  return tarjeta;
}

function crearFilaGraficos(resumen) {
  const fila = crearElemento("div", ["fila-graficos"]);
  fila.append(crearTarjetaDistribucion(resumen), crearTarjetaPalabras(resumen));
  return fila;
}

function crearTarjetaDistribucion(resumen) {
  const tarjeta = crearElemento("section", ["tarjeta"]);
  tarjeta.append(crearElemento("h2", ["tarjeta__titulo"], "Distribución de sentimientos"));

  const cuerpo = crearElemento("div", ["distribucion"]);
  cuerpo.append(crearGraficoDonut(resumen), crearLeyenda(resumen));
  tarjeta.append(cuerpo, crearBarrasSentimiento(resumen));
  return tarjeta;
}

function crearBarrasSentimiento(resumen) {
  const lista = crearElemento("ul", ["barras"]);

  ["positivo", "neutro", "negativo"].forEach(sentimiento => {
    const relleno = crearElemento("span", ["barra__relleno", `barra__relleno--${sentimiento}`]);
    const pista = crearElemento("span", ["barra__pista"]);
    pista.append(relleno);

    const elemento = crearElemento("li", ["barra"]);
    elemento.append(
      crearElemento("span", ["barra__nombre"], ETIQUETAS_SENTIMIENTO[sentimiento]),
      pista,
      crearElemento("span", ["barra__valor"], `${resumen.porcentajes[sentimiento]}%`)
    );
    lista.append(elemento);

    requestAnimationFrame(() => {
      relleno.style.width = `${resumen.porcentajes[sentimiento]}%`;
    });
  });

  return lista;
}

function crearGraficoDonut(resumen) {
  const svg = crearElementoSvg("svg", {
    viewBox: "0 0 42 42",
    class: "donut",
    role: "img",
    "aria-label": `Positivas ${resumen.porcentajes.positivo}%, neutras ${resumen.porcentajes.neutro}%, negativas ${resumen.porcentajes.negativo}%`
  });

  svg.append(crearElementoSvg("circle", { cx: "21", cy: "21", r: "15.9155", class: "donut__fondo" }));

  let acumulado = 0;
  ["positivo", "neutro", "negativo"].forEach(sentimiento => {
    const porcentaje = resumen.porcentajes[sentimiento];
    if (porcentaje === 0) return;
    svg.append(crearElementoSvg("circle", {
      cx: "21",
      cy: "21",
      r: "15.9155",
      class: `donut__segmento donut__segmento--${sentimiento}`,
      "stroke-dasharray": `${porcentaje} ${100 - porcentaje}`,
      "stroke-dashoffset": String(25 - acumulado)
    }));
    acumulado += porcentaje;
  });

  const centro = crearElementoSvg("text", { x: "21", y: "21", class: "donut__texto" });
  centro.textContent = String(resumen.total);
  svg.append(centro);
  return svg;
}

function crearLeyenda(resumen) {
  const lista = crearElemento("ul", ["leyenda"]);
  ["positivo", "neutro", "negativo"].forEach(sentimiento => {
    const elemento = crearElemento("li", ["leyenda__item"]);
    elemento.append(
      crearElemento("span", ["leyenda__color", `leyenda__color--${sentimiento}`]),
      crearElemento("span", ["leyenda__nombre"], ETIQUETAS_SENTIMIENTO[sentimiento]),
      crearElemento("span", ["leyenda__dato"], `${resumen.conteo[sentimiento]} (${resumen.porcentajes[sentimiento]}%)`)
    );
    lista.append(elemento);
  });
  return lista;
}

function crearTarjetaPalabras(resumen) {
  const tarjeta = crearElemento("section", ["tarjeta"]);
  tarjeta.append(crearElemento("h2", ["tarjeta__titulo"], "Palabras clave más repetidas"));

  if (resumen.topPalabras.length === 0) {
    tarjeta.append(crearEstadoVacio("🔤", "Sin palabras clave", "No se han detectado palabras con carga emocional."));
    return tarjeta;
  }

  const lista = crearElemento("ul", ["chips"]);
  resumen.topPalabras.forEach(([palabra, veces]) => {
    const chip = crearElemento("li", ["chip"]);
    chip.append(
      crearElemento("span", ["chip__palabra"], palabra),
      crearElemento("span", ["chip__veces"], String(veces))
    );
    lista.append(chip);
  });
  tarjeta.append(lista);
  return tarjeta;
}

function crearSeccionPublicaciones() {
  const tarjeta = crearElemento("section", ["tarjeta"]);
  const barra = crearElemento("div", ["barra-tabla"]);

  const selectFiltro = crearElemento("select", ["campo__control"]);
  selectFiltro.setAttribute("aria-label", "Filtrar por sentimiento");
  OPCIONES_FILTRO.forEach(({ valor, texto }) => {
    const opcion = crearElemento("option", [], texto);
    opcion.value = valor;
    selectFiltro.append(opcion);
  });
  selectFiltro.value = filtros.sentimiento;
  selectFiltro.addEventListener("change", () => {
    filtros.sentimiento = selectFiltro.value;
    filtros.pagina = 1;
    renderizarTabla();
  });

  const buscador = crearElemento("input", ["campo__control"]);
  buscador.type = "search";
  buscador.placeholder = "Buscar en las publicaciones";
  buscador.setAttribute("aria-label", "Buscar en las publicaciones");
  buscador.value = filtros.busqueda;
  buscador.addEventListener("input", () => {
    filtros.busqueda = buscador.value;
    filtros.pagina = 1;
    renderizarTabla();
  });

  barra.append(selectFiltro, buscador);

  const zonaTabla = crearElemento("div", ["tabla-contenedor"]);
  const zonaPaginacion = crearElemento("nav", ["paginacion"]);
  zonaPaginacion.setAttribute("aria-label", "Paginación de publicaciones");

  vistaTabla = { zonaTabla, zonaPaginacion };
  tarjeta.append(crearElemento("h2", ["tarjeta__titulo"], "Publicaciones analizadas"), barra, zonaTabla, zonaPaginacion);
  return tarjeta;
}

function coincideConFiltro(resultado) {
  if (filtros.sentimiento === "todos") return true;
  if (filtros.sentimiento === "alerta") return resultado.alertas.length > 0;
  return resultado.etiqueta === filtros.sentimiento;
}

function publicacionesFiltradas() {
  const termino = normalizarTexto(filtros.busqueda.trim());
  return estado.resultados.filter(resultado =>
    coincideConFiltro(resultado) && normalizarTexto(resultado.texto).includes(termino)
  );
}

function renderizarTabla() {
  const { zonaTabla, zonaPaginacion } = vistaTabla;
  const filtradas = publicacionesFiltradas();

  zonaTabla.replaceChildren();
  zonaPaginacion.replaceChildren();

  if (filtradas.length === 0) {
    zonaTabla.append(crearEstadoVacio("🔍", "Sin coincidencias", "Prueba con otro filtro o término de búsqueda."));
    return;
  }

  const totalPaginas = Math.ceil(filtradas.length / PUBLICACIONES_POR_PAGINA);
  filtros.pagina = Math.min(filtros.pagina, totalPaginas);
  const inicio = (filtros.pagina - 1) * PUBLICACIONES_POR_PAGINA;

  zonaTabla.append(crearTablaPublicaciones(filtradas.slice(inicio, inicio + PUBLICACIONES_POR_PAGINA)));
  zonaPaginacion.append(crearPaginacion(totalPaginas));
}

function crearTablaPublicaciones(publicaciones) {
  const tabla = crearElemento("table", ["tabla"]);
  const cabecera = crearElemento("thead");
  const filaCabecera = crearElemento("tr");
  ["Publicación", "Sentimiento", "Puntuación", "Palabras clave"].forEach(titulo => {
    const celda = crearElemento("th", [], titulo);
    celda.setAttribute("scope", "col");
    filaCabecera.append(celda);
  });
  cabecera.append(filaCabecera);

  const cuerpo = crearElemento("tbody");
  publicaciones.forEach(publicacion => cuerpo.append(crearFilaPublicacion(publicacion)));

  tabla.append(cabecera, cuerpo);
  return tabla;
}

function crearFilaPublicacion(publicacion) {
  const fila = crearElemento("tr");

  const celdaTexto = crearElemento("td", ["tabla__texto"], publicacion.texto);
  if (publicacion.alertas.length > 0) {
    celdaTexto.append(crearElemento("span", ["insignia", "insignia--alerta"], `Alerta: ${publicacion.alertas.join(", ")}`));
  }

  const celdaSentimiento = crearElemento("td");
  celdaSentimiento.append(crearElemento(
    "span",
    ["insignia", `insignia--${publicacion.etiqueta}`],
    ETIQUETAS_SENTIMIENTO[publicacion.etiqueta]
  ));

  const palabras = [...publicacion.palabrasPositivas, ...publicacion.palabrasNegativas].join(", ") || "—";

  fila.append(
    celdaTexto,
    celdaSentimiento,
    crearElemento("td", ["tabla__numero"], formatearPuntuacion(publicacion.puntuacion)),
    crearElemento("td", ["tabla__palabras"], palabras)
  );
  return fila;
}

function crearPaginacion(totalPaginas) {
  const contenedor = crearElemento("div", ["paginacion__controles"]);
  const botonAnterior = crearElemento("button", ["boton", "boton--secundario"], "Anterior");
  const botonSiguiente = crearElemento("button", ["boton", "boton--secundario"], "Siguiente");
  const indicador = crearElemento("span", ["paginacion__info"], `Página ${filtros.pagina} de ${totalPaginas}`);

  botonAnterior.type = "button";
  botonSiguiente.type = "button";
  botonAnterior.disabled = filtros.pagina === 1;
  botonSiguiente.disabled = filtros.pagina === totalPaginas;

  botonAnterior.addEventListener("click", () => {
    filtros.pagina -= 1;
    renderizarTabla();
  });
  botonSiguiente.addEventListener("click", () => {
    filtros.pagina += 1;
    renderizarTabla();
  });

  contenedor.append(botonAnterior, indicador, botonSiguiente);
  return contenedor;
}

function escaparCelda(valor) {
  return `"${String(valor).replaceAll("\"", "\"\"")}"`;
}

function exportarCsv() {
  if (estado.resultados.length === 0) {
    mostrarMensaje("No hay resultados que exportar.", "error");
    return;
  }

  const cabecera = ["id", "plataforma", "publicacion", "sentimiento", "puntuacion", "palabras_clave", "alertas"];
  const filas = estado.resultados.map(resultado => [
    resultado.id,
    resultado.plataforma,
    resultado.texto,
    ETIQUETAS_SENTIMIENTO[resultado.etiqueta],
    resultado.puntuacion,
    [...resultado.palabrasPositivas, ...resultado.palabrasNegativas].join(" "),
    resultado.alertas.join(" ")
  ]);

  const contenido = [cabecera, ...filas]
    .map(fila => fila.map(escaparCelda).join(","))
    .join("\n");

  const blob = new Blob(["﻿", contenido], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const enlace = crearElemento("a");
  enlace.href = url;
  enlace.download = `analisis-sentimiento-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  mostrarMensaje("Archivo CSV descargado.");
}

function guardarCampanaActual() {
  if (estado.resultados.length === 0) {
    mostrarMensaje("Analiza publicaciones antes de guardar una campaña.", "error");
    return;
  }

  const resumen = resumirResultados(estado.resultados);
  campanas = [
    {
      id: Date.now(),
      fecha: new Date().toISOString(),
      plataforma: estado.plataforma,
      total: resumen.total,
      porcentajes: resumen.porcentajes,
      indiceNeto: resumen.indiceNeto,
      alertas: resumen.alertas
    },
    ...campanas
  ].slice(0, MAXIMO_CAMPANAS);

  guardarCampanas();
  renderizarComparativa();
  mostrarMensaje("Campaña guardada en la comparativa.");
}

function borrarCampanas() {
  if (campanas.length === 0) return;
  campanas = [];
  guardarCampanas();
  renderizarComparativa();
  mostrarMensaje("Historial de campañas borrado.");
}

function renderizarComparativa() {
  const contenedor = elementos.contenedorComparativa;
  contenedor.replaceChildren();
  elementos.botonBorrarCampanas.disabled = campanas.length === 0;

  if (campanas.length === 0) {
    contenedor.append(crearEstadoVacio(
      "📊",
      "Sin campañas guardadas",
      "Cuando analices una campaña, pulsa Guardar campaña para compararla con otras fechas."
    ));
    return;
  }

  const tabla = crearElemento("table", ["tabla"]);
  const cabecera = crearElemento("thead");
  const filaCabecera = crearElemento("tr");
  ["Fecha", "Red social", "Publicaciones", "Positivas", "Neutras", "Negativas", "Índice neto", "Alertas"].forEach(titulo => {
    const celda = crearElemento("th", [], titulo);
    celda.setAttribute("scope", "col");
    filaCabecera.append(celda);
  });
  cabecera.append(filaCabecera);

  const cuerpo = crearElemento("tbody");
  campanas.forEach(campana => {
    const fila = crearElemento("tr");
    const fecha = new Date(campana.fecha).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
    fila.append(
      crearElemento("td", [], fecha),
      crearElemento("td", [], campana.plataforma),
      crearElemento("td", ["tabla__numero"], String(campana.total)),
      crearElemento("td", ["tabla__numero"], `${campana.porcentajes.positivo}%`),
      crearElemento("td", ["tabla__numero"], `${campana.porcentajes.neutro}%`),
      crearElemento("td", ["tabla__numero"], `${campana.porcentajes.negativo}%`),
      crearElemento("td", ["tabla__numero"], formatearPuntuacion(campana.indiceNeto)),
      crearElemento("td", ["tabla__numero"], String(campana.alertas))
    );
    cuerpo.append(fila);
  });

  tabla.append(cabecera, cuerpo);
  const zona = crearElemento("div", ["tabla-contenedor"]);
  zona.append(tabla);
  contenedor.append(zona);
}

function iniciarAplicacion() {
  elementos.formulario.addEventListener("submit", analizarFormulario);
  elementos.publicaciones.addEventListener("input", actualizarContador);
  elementos.botonEjemplo.addEventListener("click", cargarEjemplo);
  elementos.botonImportar.addEventListener("click", () => elementos.archivo.click());
  elementos.archivo.addEventListener("change", importarArchivo);
  elementos.botonLimpiar.addEventListener("click", limpiarFormulario);
  elementos.botonGuardarCampana.addEventListener("click", guardarCampanaActual);
  elementos.botonExportar.addEventListener("click", exportarCsv);
  elementos.botonBorrarCampanas.addEventListener("click", borrarCampanas);

  cargarEstado();
  cargarCampanas();
  actualizarContador();
  renderizarResultados();
  renderizarComparativa();
}

iniciarAplicacion();
