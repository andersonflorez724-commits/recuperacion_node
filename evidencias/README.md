# Evidencias

Esta carpeta reúne las pruebas del proyecto `versos-ia`.

## Archivos incluidos

- `npm-publish-con-gitignore.txt`: salida de `npm publish --dry-run` con el `.gitignore` activo. No aparecen `.env`, `data/`, `versos/` ni `audios/`.
- `npm-publish-sin-gitignore.txt`: salida de `npm publish --dry-run` después de renombrar temporalmente `.gitignore` a `.gitignore.off`. Se ve cómo se incluiría `.env` (peligro: expone las claves).
- `git-ls-files.txt`: salida de `git ls-files`, donde se comprueba que `.env` no está versionado.

## Capturas de pantalla pendientes (las agrega el autor)

1. Ejecución completa de dos mundos distintos (comando y salida en consola).
2. Archivos generados de cada mundo: JSON, verso y audio (tamaño y duración del audio).
3. Segunda ejecución del mismo comando, reutilizando los archivos.
4. Tres errores provocados con su mensaje explicativo (clave inválida, modelo/URL incorrectos, sin conexión).
5. `npm publish --dry-run` con y sin `.gitignore`.
6. `git ls-files` mostrando que `.env` no está en el repositorio.
7. Copias de los audios generados de los dos mundos.
