# PROMPT.md — Cómo construí versos-ia

## A. Declaración

**Usé IA: sí.**

Usé IA como apoyo para estructurar el proyecto, escribir los módulos y resolver dudas de las APIs. Revisé, ejecuté y ajusté el código, y documento aquí el proceso y los cambios que hice.

## B. Herramienta y modelo

- Herramienta: **opencode** (asistente de consola para programar).
- Modelo: **deepseek-v4.1-flash-free** (el modelo que reporta la herramienta).
- Fecha de trabajo: noviembre de 2026.

## C. Prompt inicial (literal)

```text
Actúa como un instructor de Node.js para principiantes del SENA.
Quiero construir un programa de consola llamado "versos-ia".

CONTEXTO: solo conozco estos temas: process.argv, módulos con require,
el módulo nativo fs (writeFileSync, readFileSync, existsSync, mkdirSync),
path, npm (init, install, scripts), el paquete object-hash, variables de
entorno con .env y process.loadEnvFile, async/await con try/catch y el fetch
nativo de Node.

OBJETIVO:
1. Recibir por parámetros una situación, un mundo y 3 sentimientos, y
   guardarlos en un objeto JSON en data/mundo_<id>.json.
2. Leer ese JSON y enviarlo con fetch a la API de un modelo de lenguaje para
   que escriba un verso literario corto (máximo 200 caracteres). Guardarlo en
   versos/mundo_<id>.txt.
3. Enviar ese verso con fetch a la API de un modelo de texto a voz y guardar
   el audio (bytes) en audios/mundo_<id>.wav.

RESTRICCIONES:
- No uses dotenv, axios, SDK de proveedores, librerías de audio, readline,
  commander ni frameworks.
- Código simple, con comentarios en español numerados ("paso 1", "paso 2"...).
- Las API keys se leen del archivo .env y nunca se escriben en el código.
- Si el .txt o el audio ya existen, no vuelvas a llamar a las APIs.
- Divide el código en src/index.js, src/mundo.js, src/verso.js y src/voz.js.

SERVICIOS: texto con Groq (modelo openai/gpt-oss-20b, URL
https://api.groq.com/openai/v1/chat/completions, clave gsk_...). Voz con
Cloudflare Workers AI, modelo @cf/deepgram/aura-2-es en español, URL
https://api.cloudflare.com/client/v4/accounts/<TU_ACCOUNT_ID>/ai/run/@cf/deepgram/aura-2-es,
cuerpo { "text": "<verso>", "speaker": "aquila", "encoding": "linear16",
"container": "wav" }.

FORMA DE RESPONDER: dame un archivo a la vez, explica cada bloque en 2 líneas
y no uses nada que no esté en el CONTEXTO.
```

## D. Prompts siguientes (los 3 más importantes)

**1. Elección de servicios y sistema de módulos**

> "Para el texto quiero Groq y para la voz Cloudflare Aura-2 en español. Usa CommonJS en todo el proyecto. Todavía no tengo las claves, deja placeholders en .env y que el programa avise claro si faltan."

La IA propuso la estructura de cuatro módulos, `package.json` con `start`, `.gitignore` con las cinco entradas y `.env.example`. Acepté la estructura y pedí además un módulo `errores.js` para no repetir los mensajes de error en `verso.js` y `voz.js`.

**2. Validaciones y cálculo del id**

> "Valida que lleguen exactamente 5 argumentos, que ninguno esté vacío y que los 3 sentimientos sean distintos sin distinguir mayúsculas. El id debe salir de object-hash sobre { situacion, mundo, sentimientos } sin la fecha, y debe guardarse en data/mundo_<id>.json con JSON.stringify(objeto, null, 2)."

La IA escribió `validarArgs` y `crearMundo`. Revisé que el hash no incluyera `creadoEn` y comprobé ejecutando dos veces que el id era el mismo (`62ed257a`).

**3. Audio: bytes, base64 y validación WAV**

> "Cloudflare puede devolver el audio como bytes o como base64 dentro de un JSON. Maneja los dos casos con Buffer.from, valida que los bytes no estén vacíos y que empiecen por RIFF. Usa AbortSignal.timeout(60000)."

La IA implementó `generarVoz`. Aquí encontré el error que se describe en la sección G y lo corregí antes de continuar.

## E. Cambios que hice sobre lo que entregó la IA

1. **Corregí la detección del audio base64.** La IA escribió `datos.result === 'string'`, que compara el valor con el texto `'string'` y siempre da falso. Lo cambié por `typeof datos.result === 'string'` para que el audio en base64 se decodificara de verdad.
2. **Añadí la validación de placeholders del `.env`.** Sin claves reales, el programa habría hecho una petición y mostrado un 401. Agregué `variableDeEntorno` en `src/errores.js` para avisar "Falta configurar X en el archivo .env" antes de llamar a la API.
3. **Ajusté el idioma y la voz.** La propuesta inicial usaba una voz en inglés; como elegí Cloudflare Aura-2, cambié `VERSO_IDIOMA=español` y `VOZ_NOMBRE=aquila` para que el verso y la voz coincidan.
4. **Centralicé los errores HTTP.** En vez de repetir el `if (status === 401)` en dos archivos, lo moví a `src/errores.js` (`errorDeApi` y `errorDeRed`) y lo reutilicé en `verso.js` y `voz.js`.

## F. Una línea que no entendía al principio

```js
if (bytes.toString('ascii', 0, 4) !== 'RIFF') {
  throw new Error('La respuesta no es un archivo WAV válido.');
}
```

Al principio no entendía por qué se revisaban solo cuatro caracteres. Entendí que `bytes.toString('ascii', 0, 4)` convierte en texto **los primeros 4 bytes** del Buffer (desde la posición 0 hasta la 4, sin incluir la 4). Todo archivo WAV real empieza con la marca `RIFF`; si esos cuatro caracteres no son `RIFF`, lo que llegó no es un audio válido (por ejemplo, un JSON de error), y así evito guardar un archivo dañado.

## G. Un error y cómo lo resolví

**Error:** al probar el caso en que Cloudflare devuelve el audio en base64, el programa lanzaba `El servicio de voz no devolvió audio en la respuesta JSON.` aunque el JSON sí traía el audio.

**Causa:** la condición `datos.result === 'string'` comparaba el valor con la cadena `'string'`, no con el tipo. Por eso nunca entraba en la rama correcta y no leía `datos.result.audio` cuando `result` era un objeto.

**Solución:** cambié la comparación por `typeof datos.result === 'string'` y probé con un `fetch` simulado que devolvía `{ "result": { "audio": "<base64>" } }`. Después de la corrección, los bytes se decodificaron y el archivo empezó por `RIFF`.
