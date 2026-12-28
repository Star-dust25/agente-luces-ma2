# Informe final de investigacion y aprendizajes

Proyecto: ClauCode Lights 1.0.0

## Corrida final

| Metrica | Resultado |
|---|---|
| Builds | Backend y frontend completados |
| Pruebas npm test | 7/7 suites verdes (570 aserciones estáticas / 819 dinámicas) |
| Latencia local p95 total | 0.293 ms (< 100 ms), loopback habilitado |
| Instalador | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño | 173841947 bytes (165.79 MiB) |
| SHA-256 | `47D5347316FA562AEB20DCC23010B353FF4EC6A645D337C6B73E616CAFC9429F` |

## Cambios de producto

Se incorporaron steppers etiquetados `Exec` (`1–210`) y `Cue`, **ACCESOS RÁPIDOS** configurables con soporte Fader `At 100/0` (actualizando estado visual solo tras confirmación de envío), botón único **Guardar** con doble confirmación + checkbox **Liberar al guardar** (`ClearAll`) y reconexión Telnet real. ESCENAS no expone campo Fade y nunca se emite `Fade 0`: el Fade nativo de los cues se preserva y el Fade explícito solo se añade ante una solicitud `> 0`. Las pruebas presenciales contra grandMA2 onPC siguen pendientes.

## Limites

Los resultados locales no sustituyen la ejecucion contra consola. El envio exitoso por Telnet no prueba por si solo el efecto luminoso o el comportamiento de popup de grandMA2 onPC. El instalador no tiene firma de codigo.
