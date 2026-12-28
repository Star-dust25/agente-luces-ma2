# Informe final de investigacion y aprendizajes

Proyecto: ClauCode Lights 1.0.0

## Corrida final

| Metrica | Resultado |
|---|---|
| Builds | Backend y frontend completados |
| Pruebas npm test | Verdes |
| Latencia local p95 total | 0.656 ms (<100 ms) |
| Instalador | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño | 173837179 bytes (165.78 MiB) |
| SHA-256 | `31ac52f85b98af349087ed72aca1c402b657220a3f5d287fb1ab8949fe55a129` |

## Cambios de producto

Se incorporaron selector de Executor 1-210, Accesos Rapidos configurables, Fade para intensidad y escenas, Guardar escena con confirmacion y reconexion Telnet real. Las pruebas presenciales contra grandMA2 onPC siguen pendientes.

## Limites

Los resultados locales no sustituyen la ejecucion contra consola. El envio exitoso por Telnet no prueba por si solo el efecto luminoso o el comportamiento de popup de grandMA2 onPC. El instalador no tiene firma de codigo.
