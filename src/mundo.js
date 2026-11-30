// Módulo mundo: valida los argumentos, crea el objeto del mundo y lo guarda/lee como JSON.
const fs = require('fs');
const path = require('path');
const objectHash = require('object-hash');

const USO = [
  'Uso:',
  '  npm start -- "<situación>" "<mundo>" <sentimiento1> <sentimiento2> <sentimiento3>',
  '',
  'Ejemplo:',
  '  npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" "Aerópolis, un archipiélago de islas que flotan sobre las nubes" nostalgia miedo esperanza'
].join('\n');

// Paso 1a: valida que lleguen exactamente 5 argumentos, sin vacíos y con 3 sentimientos distintos.
function validarArgs(args) {
  if (args.length !== 5) {
    throw new Error(`Se esperaban 5 argumentos (situación, mundo y 3 sentimientos) y llegaron ${args.length}.\n\n${USO}`);
  }

  args.forEach((valor, i) => {
    if (typeof valor !== 'string' || valor.trim() === '') {
      throw new Error(`El argumento ${i + 1} no puede estar vacío.\n\n${USO}`);
    }
  });

  const sentimientos = args.slice(2).map((s) => s.trim().toLowerCase());
  const distintos = new Set(sentimientos);
  if (distintos.size !== 3) {
    throw new Error(`Los 3 sentimientos deben ser distintos (sin distinguir mayúsculas de minúsculas).\n\n${USO}`);
  }
}

// Paso 1b: construye el objeto del mundo con un id estable (hash sin la fecha).
function crearMundo(args) {
  validarArgs(args);

  const situacion = args[0].trim();
  const mundo = args[1].trim();
  const sentimientos = args.slice(2).map((s) => s.trim());

  // El id NO incluye creadoEn: los mismos datos producen siempre el mismo id.
  const id = objectHash({ situacion, mundo, sentimientos }).slice(0, 8);

  return {
    id,
    situacion,
    mundo,
    sentimientos,
    creadoEn: new Date().toISOString()
  };
}

function rutaMundo(id) {
  return path.join(__dirname, '..', 'data', `mundo_${id}.json`);
}

// Paso 1c: guarda el objeto en data/mundo_<id>.json (crea la carpeta si no existe).
function guardarMundo(mundo) {
  const carpeta = path.join(__dirname, '..', 'data');
  fs.mkdirSync(carpeta, { recursive: true });
  const ruta = rutaMundo(mundo.id);
  fs.writeFileSync(ruta, JSON.stringify(mundo, null, 2));
  return ruta;
}

// Paso 2a: lee el JSON guardado desde el disco y lo convierte a objeto.
function leerMundo(ruta) {
  const contenido = fs.readFileSync(ruta, 'utf8');
  return JSON.parse(contenido);
}

module.exports = { crearMundo, guardarMundo, leerMundo, rutaMundo };
