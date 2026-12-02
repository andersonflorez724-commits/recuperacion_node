# Evidencias

Esta carpeta reúne las pruebas del proyecto `versos-ia`.

## Archivos incluidos

- `npm-publish-con-gitignore.txt`: salida de `npm publish --dry-run` con el `.gitignore` activo. No aparecen `.env`, `data/`, `versos/` ni `audios/`.
- `npm-publish-sin-gitignore.txt`: salida de `npm publish --dry-run` después de renombrar temporalmente `.gitignore` a `.gitignore.off`. Se ve cómo se incluiría `.env` (peligro: expone las claves).
- `git-ls-files.txt`: salida de `git ls-files`, donde se comprueba que `.env` no está versionado.

## Capturas de pantalla y audios

1. Ejecución de dos mundos distintos: `ejecuciones_1_y_2.png`.
2. Archivos generados de cada mundo: `json_veso1.png`, `txt_verso1.png`, `audio_verso1.png`, `json_verso2.png`, `txt_verso2.png`, `audio_verso2.png`.
3. Segunda ejecución reutilizando los archivos: `reutilizando.png`.
4. Tres errores provocados: `error_1.png` (API key), `error_2.png` (modelo/URL) y `error_3.png` (sin conexión).
5. `npm publish --dry-run` con y sin `.gitignore`: `npm-dry-run-con-gitignore.png` y `npm-dry-run-sin-gitignore.png`.
6. `git ls-files` sin `.env`: `git-ls-files.png`.
7. Audios de los dos mundos: `mundo_62ed257a.wav` y `mundo_c3ca9b3f.wav` (tamaño y duración en `tamaño_y_duracion.png`).
