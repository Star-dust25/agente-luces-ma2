# Validacion de empaquetado RNF-08

## Resultado de la corrida final

| Metrica | Valor |
|---|---|
| Artefacto | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Plataforma | win32/x64 |
| Tamaño exacto | 173840875 bytes |
| Tamaño | 165.79 MiB |
| SHA-256 | `005B82B786D61962E681108DDDAC07E7D8FF4E02307BF06F61A2D4D37A775FE6` |
| Empaquetado | electron-builder 26.18.0, NSIS x64 |

`npm run dist:win` completo la compilacion backend/frontend y genero el instalador. El artefacto no contiene una firma de codigo. La ejecucion presencial y la instalacion en un equipo limpio siguen pendientes.

Actualización 28-12-2026: recompilación `dist:win` completada; incorpora el layout corregido de ESCENAS y Accesos Rápidos Fader.
