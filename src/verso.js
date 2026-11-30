// Módulo verso: pide al modelo de lenguaje un verso corto y lo guarda como .txt.
const path = require('path');
const { variableDeEntorno, errorDeApi, errorDeRed } = require('./errores');

function rutaVerso(id) {
  return path.join(__dirname, '..', 'versos', `mundo_${id}.txt`);
}

// Paso 2b: construye el mensaje de sistema para que el modelo responda con un solo verso.
function construirMensajeSistema(idioma) {
  return [
    'Eres un poeta que escribe para las pantallas de carga de un videojuego.',
    `Escribe UN solo verso literario de 2 a 4 líneas, en ${idioma}.`,
    'El verso debe evocar la situación y el mundo descritos con imágenes y metáforas.',
    'Expresa los tres sentimientos de forma sugerida con imágenes, sin nombrarlos como una lista.',
    'Máximo 180 caracteres en total, contando espacios y saltos de línea.',
    'No escribas título, ni markdown, ni comillas, ni corchetes, ni emojis, ni notas aclaratorias.',
    'Responde únicamente con el verso.'
  ].join(' ');
}

// Paso 2c: recorta el verso si supera los 200 caracteres.
function recortarVerso(texto) {
  if (texto.length <= 200) {
    return texto;
  }
  const ultimoSalto = texto.lastIndexOf('\n', 200);
  const recortado = ultimoSalto > 0 ? texto.slice(0, ultimoSalto) : texto.slice(0, 200);
  console.warn('Aviso: el verso superaba los 200 caracteres y se recortó.');
  return recortado;
}

// Paso 2d: consulta la API de texto (Groq) y devuelve el verso.
async function escribirVerso(mundo) {
  const apiKey = variableDeEntorno('TEXTO_API_KEY');
  const url = process.env.TEXTO_URL;
  const modelo = process.env.TEXTO_MODELO;
  const idioma = process.env.VERSO_IDIOMA || 'español';

  if (!url) throw new Error('Falta configurar TEXTO_URL en el archivo .env.');
  if (!modelo) throw new Error('Falta configurar TEXTO_MODELO en el archivo .env.');

  const cuerpo = {
    model: modelo,
    messages: [
      { role: 'system', content: construirMensajeSistema(idioma) },
      { role: 'user', content: JSON.stringify(mundo) }
    ]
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
      signal: AbortSignal.timeout(30000)
    });
  } catch (error) {
    throw errorDeRed(error);
  }

  if (!respuesta.ok) {
    throw errorDeApi(respuesta.status, respuesta.headers.get('retry-after'));
  }

  const datos = await respuesta.json();
  let texto = datos && datos.choices && datos.choices[0] && datos.choices[0].message
    ? datos.choices[0].message.content
    : '';

  if (typeof texto !== 'string' || texto.trim() === '') {
    throw new Error('El modelo de texto devolvió una respuesta vacía.');
  }

  texto = recortarVerso(texto.trim());
  return texto;
}

module.exports = { escribirVerso, rutaVerso };
