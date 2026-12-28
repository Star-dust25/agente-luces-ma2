# Informe final de investigacion y aprendizajes

Proyecto: ClauCode Lights 1.0.0

## Corrida final

| Metrica | Resultado |
|---|---|
| Builds | Backend y frontend completados |
| Pruebas npm test | 7/7 suites verdes (570 aserciones estáticas / 819 dinámicas) |
| Latencia local p95 total | 0.388 ms (< 100 ms), loopback habilitado |
| Instalador | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño | 173841227 bytes (165.79 MiB) |
| SHA-256 | `DA08934C7011443719227E1DE18BF82E708F8BDA1A95809E61977D76B60CCCE9` |

## Cambios de producto

Se incorporaron steppers etiquetados `Exec` (`1–210`) y `Cue`, **ACCESOS RÁPIDOS** configurables con soporte Fader `At 100/0` (actualizando estado visual solo tras confirmación de envío), botón único **Guardar** con doble confirmación + checkbox **Liberar al guardar** (`ClearAll`) y reconexión Telnet real. ESCENAS no expone campo Fade y nunca se emite `Fade 0`: el Fade nativo de los cues se preserva y el Fade explícito solo se añade ante una solicitud `> 0`. Las pruebas presenciales contra grandMA2 onPC siguen pendientes.

## Limites

Los resultados locales no sustituyen la ejecucion contra consola. El envio exitoso por Telnet no prueba por si solo el efecto luminoso o el comportamiento de popup de grandMA2 onPC. El instalador no tiene firma de codigo.
