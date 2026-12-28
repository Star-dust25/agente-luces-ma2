# Informe final de investigacion y aprendizajes

Proyecto: ClauCode Lights 1.0.0

## Corrida final

| Metrica | Resultado |
|---|---|
| Builds | Backend y frontend completados |
| Pruebas npm test | 7/7 suites verdes; 470 llamadas de aserción en los archivos vigentes |
| Latencia local p95 total | 2.173 ms (<100 ms), loopback habilitado |
| Instalador | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño | 173837226 bytes (165.78 MiB) |
| SHA-256 | `fc90c15f60fd36625a52a5502b79f0507c717c8b7dd93882480405ac19389889` |

## Cambios de producto

Se incorporaron selector de Executor 1-210, Accesos Rapidos configurables, Fade para intensidad y escenas, Guardar escena con confirmacion y reconexion Telnet real. Las pruebas presenciales contra grandMA2 onPC siguen pendientes.

## Limites

Los resultados locales no sustituyen la ejecucion contra consola. El envio exitoso por Telnet no prueba por si solo el efecto luminoso o el comportamiento de popup de grandMA2 onPC. El instalador no tiene firma de codigo.
