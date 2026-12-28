# Validacion de empaquetado RNF-08

## Resultado de la corrida final

| Metrica | Valor |
|---|---|
| Artefacto | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Plataforma | win32/x64 |
| Tamaño exacto | 173841227 bytes |
| Tamaño | 165.79 MiB |
| SHA-256 | `DA08934C7011443719227E1DE18BF82E708F8BDA1A95809E61977D76B60CCCE9` |
| Empaquetado | electron-builder 26.18.0, NSIS x64 (`win32/x64` único en `app.asar.unpacked`) |
| Verificación automatizada | 7/7 suites PASS (570 estáticas / 819 dinámicas), p95 loopback `0.388 ms` (`< 100 ms`) |

`npm run dist:win` completó la compilación backend/frontend y generó el instalador definitivo. El artefacto no contiene una firma de código. La ejecución presencial y la instalación en un equipo limpio siguen pendientes.

Actualización 28-12-2026: recompilación `dist:win` completada tras micro-pulido final (etiquetas `Exec`/`Cue`, botón único `Guardar` con doble confirmación + `Liberar al guardar`, badges aireados en `ACCESOS RÁPIDOS`, vista previa `At 100/0` y omisión estricta de `Fade 0`).
