// Punto de entrada: orquesta los pasos 1 a 3 y maneja los errores con mensajes claros.
const fs = require('fs');
const path = require('path');

// Paso 0: carga las variables de entorno desde .env (si existe).
const rutaEnv = path.join(__dirname, '..', '.env');
if (fs.existsSync(rutaEnv)) {
  process.loadEnvFile(rutaEnv);
}

const { crearMundo, guardarMundo, leerMundo } = require('./mundo');
const { escribirVerso, rutaVerso } = require('./verso');
const { generarVoz, rutaAudio } = require('./voz');

async function main() {
  // Paso 1: valida los argumentos y guarda el objeto del mundo en data/.
  let mundo;
  try {
    mundo = crearMundo(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  const rutaJson = guardarMundo(mundo);
  console.log(`Paso 1: mundo guardado en data/mundo_${mundo.id}.json`);

  // Paso 2: vuelve a leer el JSON desde el archivo y pide el verso al modelo de texto.
  const mundoLeido = leerMundo(rutaJson);
  const rutaTxt = rutaVerso(mundoLeido.id);

  if (fs.existsSync(rutaTxt)) {
    console.log('Paso 2: el verso ya existía, no se llamó al modelo de texto.');
  } else {
    const verso = await escribirVerso(mundoLeido);
    fs.mkdirSync(path.dirname(rutaTxt), { recursive: true });
    fs.writeFileSync(rutaTxt, verso);
    console.log(`Paso 2: verso guardado en versos/mundo_${mundoLeido.id}.txt`);
  }

  // Paso 3: lee el verso desde el .txt y genera el audio (bytes) en audios/.
  const rutaWav = rutaAudio(mundoLeido.id);

  if (fs.existsSync(rutaWav)) {
    console.log('Paso 3: el audio ya existía, no se llamó al modelo de voz.');
  } else {
    const versoGuardado = fs.readFileSync(rutaTxt, 'utf8').trim();
    const bytes = await generarVoz(versoGuardado);
    fs.mkdirSync(path.dirname(rutaWav), { recursive: true });
    fs.writeFileSync(rutaWav, bytes);
    console.log(`Paso 3: audio guardado en audios/mundo_${mundoLeido.id}.wav`);
  }

  console.log('Listo. Escucha la carpeta audios/');
}

main().catch((error) => {
  // Paso final: muestra el error en español y marca la salida con código 1.
  console.error(error.message);
  process.exitCode = 1;
});
