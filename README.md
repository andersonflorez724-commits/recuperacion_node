# versos-ia

Programa de consola que ambienta mundos imaginarios con versos narrados para las pantallas de carga de un videojuego. Recibe una situación, un mundo y tres sentimientos, guarda esos datos en un JSON, pide un verso literario a un modelo de lenguaje y convierte ese verso en audio con un modelo de texto a voz.

## Requisitos

- Node.js 20.12 o superior (`node -v`).
- npm y Git.
- Una cuenta gratuita en **Groq** (modelo de texto) y en **Cloudflare Workers AI** (modelo de voz).
- Un reproductor de audio para abrir los archivos `.wav`.

## Instalación

```bash
git clone https://github.com/andersonflorez724-commits/recuperacion_node.git
cd recuperacion_node
npm install
```

Después copia el archivo de ejemplo y coloca tus claves:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

## Configuración (`.env`)

Las claves **nunca** van en el código; solo en `.env` (que está en `.gitignore`).

| Variable | Para qué sirve |
| --- | --- |
| `TEXTO_API_KEY` | Clave de Groq para el modelo de texto. |
| `TEXTO_URL` | URL del servicio de texto de Groq. |
| `TEXTO_MODELO` | Modelo de lenguaje (`openai/gpt-oss-20b`). |
| `VOZ_API_KEY` | Token de Cloudflare con acceso a Workers AI. |
| `VOZ_URL` | URL completa de Aura-2 con tu Account ID. |
| `VOZ_NOMBRE` | Voz en español (`aquila`, `sirio`, `carina`, etc.). |
| `VERSO_IDIOMA` | Idioma del verso; debe coincidir con la voz (`español`). |

### Servicios elegidos

- **Texto:** Groq, modelo `openai/gpt-oss-20b`.
  - Claves: https://console.groq.com/keys
  - Límites: https://console.groq.com/docs/rate-limits
- **Voz:** Cloudflare Workers AI, modelo `@cf/deepgram/aura-2-es` (español).
  - Modelo: https://developers.cloudflare.com/workers-ai/models/aura-2-es/
  - Cómo crear el token y el Account ID: https://developers.cloudflare.com/workers-ai/get-started/rest-api/

> El texto y la voz deben hablar el mismo idioma. Con Aura-2 en español usamos `VERSO_IDIOMA=español`.

## Uso

Las comillas son obligatorias en la situación y en el mundo para que lleguen como un solo argumento. El doble guion `--` es necesario para que npm pase los argumentos al programa.

```bash
npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" "Aerópolis, un archipiélago de islas que flotan sobre las nubes" nostalgia miedo esperanza
```

Salida esperada:

```text
Paso 1: mundo guardado en data/mundo_62ed257a.json
Paso 2: verso guardado en versos/mundo_62ed257a.txt
Paso 3: audio guardado en audios/mundo_62ed257a.wav
Listo. Escucha la carpeta audios/
```

Si ejecutas el mismo comando otra vez, no se vuelve a llamar a las APIs:

```text
Paso 1: mundo guardado en data/mundo_62ed257a.json
Paso 2: el verso ya existía, no se llamó al modelo de texto.
Paso 3: el audio ya existía, no se llamó al modelo de voz.
Listo. Escucha la carpeta audios/
```

El `id` se calcula con `object-hash` sobre `{ situacion, mundo, sentimientos }` (sin la fecha), así que los mismos datos producen siempre el mismo `id` y los archivos se reutilizan.

## Estructura

```text
recuperacion_node/
├── src/
│   ├── index.js     # orquesta los pasos 1 a 3
│   ├── mundo.js     # valida argumentos, crea y guarda/lee el JSON
│   ├── verso.js     # consulta el modelo de texto y devuelve el verso
│   ├── voz.js       # consulta el modelo de voz y devuelve los bytes
│   └── errores.js   # traduce los errores de las APIs a mensajes en español
├── data/            # JSON de cada mundo (se crea al ejecutar)
├── versos/          # versos .txt (se crea al ejecutar)
├── audios/          # audios .wav (se crea al ejecutar)
├── evidencias/      # capturas y salidas de pruebas
├── .env             # claves reales (NO se sube a Git)
├── .env.example     # plantilla sin claves (sí se sube)
├── .gitignore
├── package.json
├── PROMPT.md
└── README.md
```

## Flujo

```text
[Terminal: situación, mundo y 3 sentimientos]
                  │  process.argv
                  ▼
 data/mundo_<id>.json              (objeto JSON)
                  │  se lee el JSON guardado
                  ▼
 API de TEXTO  (fetch)  ───►  versos/mundo_<id>.txt
                  │  se envía el verso
                  ▼
 API de VOZ    (fetch)  ───►  audios/mundo_<id>.wav
```

## Manejo de errores

El programa explica en español lo que pasó y termina con `process.exitCode = 1`:

| Situación | Mensaje |
| --- | --- |
| 401 / 403 | La API key no es válida. Revisa tu archivo .env. |
| 402 / 429 | Superaste el límite gratuito. Espera un momento. |
| 404 / 410 | El modelo o la URL no existen. Revisa tu configuración. |
| 400 | El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres. |
| Sin conexión / URL mal escrita | No se pudo conectar. Revisa tu internet o la URL. |
| Timeout | El servicio tardó demasiado en responder. |

## Ahorro de cuota

Cada ejecución que llega a las APIs consume créditos gratuitos. Por eso:

- Si `versos/mundo_<id>.txt` ya existe, no se llama al modelo de texto.
- Si `audios/mundo_<id>.wav` ya existe, no se llama al modelo de voz.
- Si un paso falla, los archivos anteriores se conservan y al repetir el comando el programa continúa desde donde quedó.
- El programa **no** se ejecuta dentro de ciclos.

## Experimento: `npm publish --dry-run` con y sin `.gitignore`

Se ejecutó `npm publish --dry-run` dos veces. Las salidas completas están en `evidencias/`.

1. **Con `.gitignore`:** el paquete incluiría solo `README.md`, `PROMPT.md`, `package.json`, `package-lock.json` y `src/`. No aparecen `.env`, `data/`, `versos/` ni `audios/`.
2. **Renombrando `.gitignore` a `.gitignore.off`:** npm deja de usarlo como `.npmignore` y el paquete pasaría a incluir archivos que deberían ser privados, entre ellos `.env` (con las claves), y las carpetas `data/`, `versos/` y `audios/`.

¿Por qué es peligroso? Porque `.env` contiene las API keys. Si se publicara el paquete sin `.gitignore`, cualquiera podría leer las claves y gastar tu cuota o suplantar tu cuenta. Por eso `.gitignore` debe estar siempre presente y `.env` nunca debe subirse. Después del experimento se restauró el nombre del archivo.

## Evidencias

En `evidencias/` se guardan:

- `git-ls-files.txt`: demuestra que `.env` no está versionado.
- `npm-publish-con-gitignore.txt` y `npm-publish-sin-gitignore.txt`: las dos salidas del experimento.
- Capturas de pantalla de las ejecuciones, los archivos generados, la reutilización y los errores provocados (las agrega el autor del proyecto).
- Copias de los audios generados.

## Preguntas de reflexión

**1. ¿Por qué el id se calcula sin la fecha? ¿Qué pasaría si la incluyeras?**
Porque el id debe ser estable: los mismos datos (situación, mundo y sentimientos) tienen que producir siempre el mismo nombre de archivo. Así el programa encuentra el JSON, el verso y el audio ya creados y no vuelve a llamar a las APIs. Si incluyeras `creadoEn`, el hash cambiaría en cada ejecución, el id sería distinto cada vez y nunca podrías reutilizar nada, gastando cuota en cada intento.

**2. ¿Por qué el idioma del verso debe coincidir con el idioma de la voz?**
Porque el modelo de voz pronuncia el texto con las reglas fonéticas de su idioma. Si el verso está en español y la voz es inglesa, la voz lee las palabras españolas como si fueran inglesas y el resultado suena con acento extraño o ininteligible. Por eso `VERSO_IDIOMA` y el modelo de voz deben coincidir (aquí, español con Aura-2 en español).

**3. ¿Qué diferencia hay entre una respuesta JSON de texto y una respuesta con los bytes de un audio? ¿Qué es base64?**
Una respuesta JSON es texto estructurado: se lee con `respuesta.json()` y se accede a sus campos (por ejemplo `choices[0].message.content`). Una respuesta de audio son bytes binarios: se leen con `respuesta.arrayBuffer()` y se guardan tal cual con `writeFileSync`, sin codificación de texto. **Base64** es una forma de representar datos binarios usando solo caracteres de texto; algunos servicios meten el audio en un JSON como texto base64 y hay que reconstruirlo con `Buffer.from(texto, 'base64')`.

**4. ¿Qué pasaría si guardas el audio con `'utf-8'`? ¿Por qué?**
El archivo quedaría dañado y no se reproduciría. `'utf-8'` es una codificación de texto: al usarla, Node interpreta los bytes binarios como caracteres y los vuelve a escribir transformados, perdiendo la estructura original del WAV. El audio debe guardarse como `Buffer` sin indicar codificación, para que los bytes lleguen intactos.

**5. ¿Qué pasos consumen cuota gratuita y cómo evitaste repetirlos?**
Consumen cuota el Paso 2 (modelo de texto) y el Paso 3 (modelo de voz). Se evitan repitiéndolos solo cuando hace falta: antes de llamar a cada API se comprueba con `fs.existsSync` si ya existe `versos/mundo_<id>.txt` o `audios/mundo_<id>.wav`. Como el id es estable, al repetir el mismo comando se reutilizan los archivos y no se gastan créditos.

**6. Si usaste IA: ¿qué fue lo más difícil de pedirle y qué parte tuviste que corregir tú?**
Lo más difícil fue explicar las restricciones (solo `fetch` nativo, `fs` síncrono, sin librerías prohibidas) para que la IA no agregara dependencias. También hubo que corregir detalles como el manejo del audio en base64 de Cloudflare y el recorte del verso a 200 caracteres. En `PROMPT.md` se documenta el proceso completo.

## Autor

Anderson Florez — Taller de recuperación Node.js.

## Licencia

MIT.
