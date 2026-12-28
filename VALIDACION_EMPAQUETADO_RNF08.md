# Validacion de empaquetado RNF-08

## Resultado de la corrida final

| Metrica | Valor |
|---|---|
| Artefacto | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Plataforma | win32/x64 |
| Tamaño exacto | 173840911 bytes |
| Tamaño | 165.79 MiB |
| SHA-256 | `45C7FBB4CF44F962ED31DFF478F00566709F4F7E971A628BEDA77024A854E1D2` |
| Empaquetado | electron-builder 26.18.0, NSIS x64 |

`npm run dist:win` completo la compilacion backend/frontend y genero el instalador. El artefacto no contiene una firma de codigo. La ejecucion presencial y la instalacion en un equipo limpio siguen pendientes.

Actualización 28-12-2026: recompilación `dist:win` completada; incorpora steppers de escenas y Accesos Rápidos Fader.
