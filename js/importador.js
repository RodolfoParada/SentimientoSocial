function leerCsv(texto) {
  const filas = [];
  let fila = [];
  let celda = "";
  let enComillas = false;

  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice];

    if (enComillas) {
      if (caracter === "\"" && texto[indice + 1] === "\"") {
        celda += "\"";
        indice += 1;
      } else if (caracter === "\"") {
        enComillas = false;
      } else {
        celda += caracter;
      }
    } else if (caracter === "\"") {
      enComillas = true;
    } else if (caracter === ",") {
      fila.push(celda);
      celda = "";
    } else if (caracter === "\n") {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = "";
    } else if (caracter !== "\r") {
      celda += caracter;
    }
  }

  if (celda !== "" || fila.length > 0) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas;
}

function extraerTextosCsv(texto) {
  const filas = leerCsv(texto);
  if (filas.length === 0) return [];

  const cabecera = filas[0].map(celda => normalizarTexto(celda.trim()));
  const indiceColumna = cabecera.findIndex(celda => COLUMNAS_TEXTO.includes(celda));

  if (indiceColumna === -1) {
    return filas.map(fila => fila[0] ?? "");
  }
  return filas.slice(1).map(fila => fila[indiceColumna] ?? "");
}

function extraerTextosJson(texto) {
  const datos = JSON.parse(texto);
  const lista = Array.isArray(datos) ? datos : datos.publicaciones ?? datos.comentarios ?? null;

  if (!Array.isArray(lista)) {
    throw new Error("El JSON debe ser una lista de textos o de objetos con un campo de texto.");
  }

  return lista.map(elemento => {
    if (typeof elemento === "string") return elemento;
    const campo = Object.keys(elemento).find(clave => COLUMNAS_TEXTO.includes(normalizarTexto(clave)));
    return campo ? String(elemento[campo]) : "";
  });
}

function extraerTextos(nombreArchivo, contenido) {
  const nombre = nombreArchivo.toLowerCase();
  if (nombre.endsWith(".json")) return extraerTextosJson(contenido);
  if (nombre.endsWith(".csv")) return extraerTextosCsv(contenido);
  return contenido.split("\n");
}
