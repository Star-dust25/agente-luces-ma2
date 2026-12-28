# Informe final de investigacion y aprendizajes

Proyecto: ClauCode Lights 1.0.0

## Corrida final

| Metrica | Resultado |
|---|---|
| Builds | Backend y frontend completados |
| Pruebas npm test | 7/7 suites verdes (561 aserciones estáticas / 810 dinámicas) |
| Latencia local p95 total | 0.364 ms (< 100 ms), loopback habilitado |
| Instalador | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño | 173840068 bytes (165.79 MiB) |
| SHA-256 | `AAB94253E4A6F73392F033407F8849D162CD66BB63A8C8A0F49C5C4D58F4DE92` |

## Cambios de producto

Se incorporaron selector de Executor 1-210, Accesos Rapidos configurables, Fade para intensidad y escenas, Guardar escena con confirmacion y reconexion Telnet real. Las pruebas presenciales contra grandMA2 onPC siguen pendientes.

## Limites

Los resultados locales no sustituyen la ejecucion contra consola. El envio exitoso por Telnet no prueba por si solo el efecto luminoso o el comportamiento de popup de grandMA2 onPC. El instalador no tiene firma de codigo.
