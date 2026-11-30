// Módulo voz: convierte el verso en audio (WAV) con la API de voz y devuelve los bytes.
const path = require('path');
const { variableDeEntorno, errorDeApi, errorDeRed } = require('./errores');

function rutaAudio(id) {
  return path.join(__dirname, '..', 'audios', `mundo_${id}.wav`);
}

// Paso 3a: consulta la API de voz (Cloudflare Aura-2) y devuelve los bytes del audio.
async function generarVoz(verso) {
  const apiKey = variableDeEntorno('VOZ_API_KEY');
  const url = process.env.VOZ_URL;
  const nombreVoz = process.env.VOZ_NOMBRE || 'aquila';

  if (!url) throw new Error('Falta configurar VOZ_URL en el archivo .env.');

  const cuerpo = {
    text: verso,
    speaker: nombreVoz,
    encoding: 'linear16',
    container: 'wav'
  };

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(60000)
    });
  } catch (error) {
    throw errorDeRed(error);
  }

  if (!respuesta.ok) {
    throw errorDeApi(respuesta.status, respuesta.headers.get('retry-after'));
  }

  const tipoContenido = respuesta.headers.get('content-type') || '';
  let bytes;

  if (tipoContenido.includes('application/json')) {
    // Algunas respuestas traen el audio en base64 dentro del JSON.
    const datos = await respuesta.json();
    const base64 = datos && typeof datos.result === 'string'
      ? datos.result
      : (datos && datos.result && datos.result.audio);

    if (!base64) {
      throw new Error('El servicio de voz no devolvió audio en la respuesta JSON.');
    }
    bytes = Buffer.from(base64, 'base64');
  } else {
    // Caso habitual: los bytes del audio llegan directamente.
    bytes = Buffer.from(await respuesta.arrayBuffer());
  }

  if (!bytes || bytes.length === 0) {
    throw new Error('El servicio de voz devolvió un audio vacío.');
  }

  // Todo WAV empieza por la marca RIFF; así evitamos guardar un error como audio.
  if (bytes.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error('La respuesta no es un archivo WAV válido.');
  }

  return bytes;
}

module.exports = { generarVoz, rutaAudio };
