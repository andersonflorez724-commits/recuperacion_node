// Módulo errores: traduce los errores técnicos de las APIs a mensajes claros en español.

// Comprueba que una variable del .env exista y no sea un placeholder.
function variableDeEntorno(nombre) {
  const valor = process.env[nombre];
  const esPlaceholder = !valor || valor.trim() === '' || valor.includes('pega_aqui') || valor.includes('TU_ACCOUNT_ID');
  if (esPlaceholder) {
    throw new Error(`Falta configurar ${nombre} en el archivo .env. Copia .env.example a .env y coloca tus claves.`);
  }
  return valor;
}

// Traduce el estado HTTP de una API a un mensaje entendible.
function errorDeApi(status, retryAfter) {
  if (status === 401 || status === 403) {
    return new Error('La API key no es válida. Revisa tu archivo .env.');
  }
  if (status === 402 || status === 429) {
    const espera = retryAfter ? ` Reintenta en ${retryAfter} segundos.` : ' Espera un momento.';
    return new Error(`Superaste el límite gratuito.${espera}`);
  }
  if (status === 404 || status === 410) {
    return new Error('El modelo o la URL no existen. Revisa tu configuración.');
  }
  if (status === 400) {
    return new Error('El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres.');
  }
  return new Error(`El servicio respondió con un error (estado ${status}). Revisa tu configuración.`);
}

// Traduce los errores de red o de tiempo de espera del fetch.
function errorDeRed(error) {
  if (error && error.name === 'TimeoutError') {
    return new Error('El servicio tardó demasiado en responder.');
  }
  if (error instanceof TypeError) {
    return new Error('No se pudo conectar. Revisa tu internet o la URL.');
  }
  return error;
}

module.exports = { variableDeEntorno, errorDeApi, errorDeRed };
