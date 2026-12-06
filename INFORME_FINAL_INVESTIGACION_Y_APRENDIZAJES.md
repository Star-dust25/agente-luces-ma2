# Informe final de investigación y aprendizajes — Hito 4

Fecha de actualización: 2026-12-06

Proyecto: ClauCode Lights 1.0.0

Estado: **cierre técnico y empaquetado completos; validación presencial (H4-08–H4-15), Anexo C y aceptación del Club pendientes**.

## Resumen y objetivo

El objetivo es ofrecer a la cabina una aplicación de escritorio en español que traduzca texto y voz local en órdenes tipadas de iluminación, permita revisar el resultado y lo entregue por Telnet a grandMA2 onPC. Esta revisión cierra el rediseño hardware de `GRUPOS` (`@phosphor-icons/react` empaquetado localmente), la sincronización del aura amarilla (`ClearSelection` + `Group ...`) y la liberación explícita del Programador (`ClearAll`), junto con las pruebas automatizadas y el nuevo instalador Windows x64. La escritura correcta al socket no demuestra que grandMA2 ejecutó la orden ni que cambió una luminaria.

Fuentes de este informe: [README](README.md), [validación de Hitos 2 y 3](VALIDACION_HITOS_2_Y_3.md), [latencia RNF-06](VALIDACION_LATENCIA_RNF06.md), [empaquetado RNF-08](VALIDACION_EMPAQUETADO_RNF08.md) y [registro de evidencias Hito 4](REGISTRO_EVIDENCIAS_HITO4.md). Los estados manuales siguientes proceden del registro: las capturas se mencionan allí, pero no están adjuntas al repositorio. Los resultados automatizados, geometría Electron y el instalador `.exe` corresponden a la corrida final del 06-12-2026.

## Arquitectura y flujo de una orden

1. **Renderer:** React y TypeScript en `frontend/src/App.tsx` muestran texto, vista previa, controles, actividad, Modo Cabina y Modo Día. `TraductorLuces.ts` transforma frases en payloads tipados. La validación frontend descarta ambigüedad, números inválidos y caracteres de inyección sobre la entrada original.
2. **Preload:** `src/preload.ts` expone mediante `contextBridge` una API limitada (`window.api`) con métodos IPC para comandos, estado, configuración y audio. El Renderer no recibe acceso directo al socket Telnet ni al sistema de archivos.
3. **Main:** `src/main.ts` recibe el payload por IPC, lo valida de nuevo, construye sintaxis grandMA2 mediante `ConstructorComandosMA2` y usa `ClienteTelnetMA2` para autenticar y escribir al socket. También distribuye el estado de conexión y el progreso de voz al Renderer.
4. **Telnet:** la plantilla de ensayo indica `127.0.0.1:30000`; el puerto 30000 corresponde al perfil registrado, no al benchmark. El cliente gestiona reconexión con backoff. Su cola limitada descarta la orden más antigua al llenarse y purga las pendientes con resultado fallido cuando se pierde o cambia la sesión, evitando reproducir órdenes antiguas en otro destino. Las pruebas usan un servidor simulado, no una consola real.
5. **Configuración en caliente:** `GestorConfiguracion` conserva la copia activa en `app.getPath('userData')/config.json`. Al guardar Ajustes, grupos, alias, colores, tema y voz se actualizan sin reiniciar; cambios de host, puerto o credenciales activan reconexión. La identidad de empaquetado (`name`, `appId`, `productName`) permanece estable.

## Voz local, incidente y recuperación

La ruta de voz usa muestras PCM mono a 16 kHz y `Xenova/whisper-tiny` con ONNX q8 mediante `@huggingface/transformers`. El modelo se guarda en `app.getPath('userData')/cache-modelos-voz`; una caché sana permite carga offline. La primera descarga, o la reposición de archivos dañados, necesita internet. El progreso distingue «Cargando modelo local desde caché (Whisper Tiny español)...» de la descarga remota.

H4-03 observó `Protobuf parsing failed` en el encoder ONNX, pese a tener tamaño mayor que cero. H4-03b, tras retirar solo ese encoder, observó un `preprocessor_config.json` con bytes NUL y un error de JSON. Son antecedentes **fallidos**, conservados en el registro. Después de una reparación manual selectiva, H4-03c registró una transcripción correcta; H4-06 registró voz sin Wi-Fi. Esas observaciones no validan todavía el nuevo mecanismo automático dentro del instalador.

El servicio actual valida los JSON con `JSON.parse`, pone en cuarentena solo archivos corruptos del modelo y temporales antiguos, y no toca descargas recientes. Ante error ONNX/JSON limita la recuperación a un reintento remoto, serializa la carga mediante `colaCargaModelo`, comparte la recuperación entre llamadas concurrentes y restaura las opciones globales en `finally`. Comprueba ruta real y rechaza escapes o enlaces simbólicos fuera de la caché. En Windows admite la misma raíz cuando solo cambia la mayúscula de la letra de unidad (`C:`/`c:`). Las pruebas de estos comportamientos usan archivos temporales y mocks; no descargan ni modifican la caché operativa.

## Diccionario, color y decisiones de interfaz

El traductor admite intensidades, presets de color del Pool 4 y cues/escenas. El punto final de Whisper se elimina solo al final de una cláusula; el punto seguido de espacio puede separar órdenes independientes, por ejemplo «frontales en azul. contras en rojo.». Se conservan cues decimales como `2.5` y `3.25`, presets `4.1`–`4.9` y porcentajes decimales admitidos. `50..`, `2.5.3`, punto y coma, CR, LF y `|` se rechazan sin convertirlos en órdenes válidas. Una cláusula inválida rechaza la orden compuesta completa.

RF-05 queda cubierto por los nueve presets configurables Pool 4 `4.1`–`4.9`; la rueda CIE76 fue retirada por simplificación y no forma parte del producto actual. La cabina mantiene controles rápidos, selección múltiple, historial, vista previa y Deshacer para estados de grupo representables. Deshacer no revierte cues ni confirma el estado físico. La autoejecución de voz se mantiene desactivada en los ensayos iniciales para permitir revisión humana.

La versión actual conserva seis teclas hardware `GRUPOS`, iconos locales `@phosphor-icons/react`, atajos `1..6`, botón Power ampliado (`0% ↔ 100%`) y barra de nivel proporcional. El panel mantiene niveles rápidos, slider y nueve lentes Pool 4 `4.1`–`4.9`; no incluye la rueda CIE76. La selección se sigue sincronizando silenciosamente con `ClearSelection` + `Group X` / `Group 1 + 2 + 4` / `Group 1 thru 6`, sin cambiar contratos IPC, `ClearAll` ni la cápsula crítica `avisoActivo`. **Liberar** se arma con el primer clic durante 3,5 s; el segundo despacha `ClearAll`, registra `Programador liberado (ClearAll)` y restablece el estado manual local a `0%` sin filtro. Esperar o pulsar Escape cancela sin enviar. **Deshacer** y su contador se movieron junto a **Todos** y **Liberar**; **Limpiar** queda en la cabecera de Actividad.

El módulo **Escenas** mantiene un badge visual **Inactiva**, **Activa** o **Detenida**. Tras detener, el botón principal pasa de **Siguiente** a **Iniciar**; las órdenes exitosas de cue por controles, texto y voz actualizan el estado y **Ir** muestra el cue conocido. La validación preserva la sintaxis Telnet: `Go Executor X`, `GoBack Executor X`, `Off Executor X` y `Goto Cue N Executor X`.

## Trabajo futuro y escalabilidad

- **Por qué no se incluyó sincronización bidireccional automática de shows vía Telnet (puerto `30000`) en v1.0:** La interfaz Telnet de grandMA2 es una CLI textual orientada a comandos y respuestas puntuales sin protocolo de suscripción a eventos en tiempo real. Consultar periódicamente el estado del show desde el mismo canal introduce riesgo de contención y latencia sobre el enlace (comprometiendo el margen `< 100 ms` de RNF-06), además de que reordenar o renombrar dinámicamente las 6 teclas en pleno show rompería la memoria muscular del operador en cabina oscura.
- **Evolución propuesta para Fase 2:** Incorporar **perfiles de escenario intercambiables** dentro de `config.json` (por obra o sala) y una **importación manual bajo demanda** mediante `List Group` desde el modal de **Ajustes**, ejecutada únicamente fuera de escena y bajo confirmación explícita del operador.

## Empaquetado Windows y aprendizaje

`electron-builder` genera NSIS x64 con ASAR. `build.files` y `build.asarUnpack` excluyen ONNX de Darwin, Linux y Windows arm64; el paquete conserva `win32/x64`, `onnxruntime_binding.node`, `onnxruntime.dll`, `DirectML.dll`, `dxcompiler.dll`, `dxil.dll` y `@img/sharp-win32-x64`. El campo `author` elimina su aviso previo; siguen sin configurarse icono propio ni firma de código. La inspección de `app.asar.unpacked` comprueba `win32/x64` único como directorio nativo desempaquetado.

| Instalador de esta corrida | Valor |
| --- | ---: |
| Ruta | `release/ClauCode-Lights-1.0.0-x64.exe` |
| Tamaño exacto | **173826635 bytes** |
| Tamaño binario | **165.773997 MiB** |
| Referencia anterior proporcionada por el equipo | **221.98 MiB** |
| Reducción | **56.206003 MiB; 25.3203 %** |
| SHA-256 | `1110790ECDBD9DA8E4DDCE6355EA692FD8003F3B1C119E4038EFB80A3F7E6E4A` |

La reducción se calcula contra la cifra de referencia del equipo, no contra una nueva medición del ejecutable antiguo. Esos valores corresponden al último instalador NSIS completo generado en `b487650` (`173826635 bytes`). Tras la unificación visual hardware posterior y el modal de **Liberar**, `npm run dist:win` empaquetó `release/win-unpacked` (`\win32\x64` único verificado) y `agente-luces-ma2-1.0.0-x64.nsis.7z` (`173267972 bytes`), pero **Windows 11 Smart App Control** (`VerifiedAndReputablePolicyState = 1`) bloqueó la ejecución del stub NSIS temporal sin firma en `computeScriptAndSignUninstaller` (`Error: spawn UNKNOWN`), por lo que generar el `.exe` definitivo sobre este commit requiere certificado de firma o ejecutarse en un equipo/runner sin Smart App Control estricto. No se instaló ni ejecutó el NSIS.

## Matriz de hitos y requisitos

Los documentos consultados no definen todos los identificadores RF/RNF. Para ellos se consigna **NO EVALUADO** en vez de atribuirles una función o aprobarlos sin evidencia. «APROBADO parcial» indica exclusivamente el alcance descrito en la columna de evidencia.

| Hito | Evidencia disponible | Estado de cierre |
| --- | --- | --- |
| Hito 1 | No hay acta o matriz específica de Hito 1 entre las fuentes consultadas. | **NO EVALUADO** en este informe. |
| Hito 2 | Código y suites para traductor, seguridad, controles, catálogo y presets; [matriz técnica](VALIDACION_HITOS_2_Y_3.md). | **PARCIAL**; faltan verificaciones de cabina y consola indicadas en la matriz. |
| Hito 3 | Configuración, voz local, cues y pruebas simuladas; evidencia manual limitada de temas y voz en Hito 4. | **PARCIAL**; falta aceptación integral con onPC. |
| Hito 4 | Casos manuales y antecedentes en el [registro](REGISTRO_EVIDENCIAS_HITO4.md), pruebas automatizadas y paquete nuevo. | **PENDIENTE DE CIERRE** presencial, Anexo C y Club. |

| Requisito | Evidencia y límite | Estado en este informe |
| --- | --- | --- |
| RF-01 | Core UI en Electron (`frontend/src/App.tsx`, `BarraComandosConsola.tsx`, `ColumnaDerechaConsola.tsx`, `GrillaCanalesGrupo.tsx`): consola 2 columnas con `CLS = 0` verificado en `1240×820`, `1024×720` y `992×660`, teclado/voz y bitácora sin desborde. | Cumplido |
| RF-02 | Cliente Telnet, autenticación y reconexión probados en servidor simulado; consola real pendiente. | APROBADO parcial |
| RF-03 | Traductor español y rechazo de ambigüedad/inyección en suite frontend. | APROBADO automatizado |
| RF-04 | Construcción y validación de intensidad para grupos; efecto físico pendiente. | APROBADO automatizado; físico pendiente |
| RF-05 | Nueve presets configurables Pool 4 `4.1`–`4.9`; rueda CIE76 retirada por simplificación. Aplicación real pendiente. | Cubierto por presets; físico pendiente |
| RF-06 | Whisper local con pruebas de caché y H4-03c/H4-06 registrados; recuperación nueva en Electron pendiente. | PARCIAL |
| RF-07 | Sintaxis de cues y executor en pruebas; showfile de ensayo pendiente. | APROBADO automatizado; físico pendiente |
| RF-08 | Feedback visual de cabina: bitácora **Actividad** con destello de `600 ms`, pila **Deshacer** de 20 pasos (`operacionesCabina.ts`), sincronización visual MA2 (`ClearSelection` / `ClearAll`) y cápsula única `avisoActivo` para alertas críticas. | Cumplido |
| RNF-01 | Arquitectura IPC segura (`src/preload.ts`, `src/main.ts`): `contextIsolation: true`, `nodeIntegration: false`, `contextBridge` limitado a `window.api` y Type Guard `esComandoLucesValido` en ambos procesos. | Cumplido |
| RNF-02 | UI de cabina apta para teatro (`frontend/src/styles.css`): **Modo Cabina** por defecto en gris carbón de 4 niveles (`#090A0D`–`#161922`) con teclas hardware mate + **Modo Día** protegido en **Ajustes**, ambos verificados sin scroll ni desborde en Electron. | Cumplido |
| RNF-03 | Persistencia y cambio de configuración simulados; H4-12 solo prueba persistencia del tema. | PARCIAL |
| RNF-04 | Tolerancia a fallos (`src/red/ClienteTelnetMA2.ts`): reconexión automática con *Exponential Backoff* + jitter (`1 s` a `30 s`), límite de cola (`50`), descarte seguro al caer/cambiar destino y pruebas de integración en `tests/clienteTelnetMA2.test.cjs`. | Cumplido |
| RNF-05 | Recursos locales inspeccionados (`@fontsource/poppins`, `@phosphor-icons/react` empaquetado por Vite, cero CDNs) y voz offline H4-06 registrada; flujo integral offline pendiente. | PARCIAL |
| RNF-06 | p95 de texto a Telnet loopback; latencia Electron/IPC/onPC pendiente. | APROBADO local; físico pendiente |
| RNF-07 | Clean Code y modularidad: TypeScript estricto, comprobación de usos de `any` y clases CSS huérfanas en esta revisión; componentes desacoplados y sin componentes del modal de Liberar ni de la rueda CIE76. | Ver estado en la sección de verificación de esta revisión |
| RNF-08 | NSIS x64 construido e inspeccionado (`173826635 bytes` en `b487650`, `win32/x64` único verificado en `release/win-unpacked`); re-empaquetado final bloqueado en NSIS local por Smart App Control sin firma e instalación manual pendiente. | APROBADO técnico; manual pendiente |

## Evidencia manual Hito 4 y pendientes

| Caso | Estado registrado | Alcance observado y lo que falta |
| --- | --- | --- |
| H4-01a, H4-01b | APROBADO | Instalación anterior y primer inicio informados; onPC estaba cerrado, sin conexión ni comandos. Probar el nuevo instalador sigue pendiente. |
| H4-02 | APROBADO | Modo Cabina y Modo Día aplicados; la persistencia se comprobó aparte en H4-12. |
| H4-03, H4-03b | FALLIDO histórico | Errores ONNX y JSON que originaron la investigación; no representan una aprobación de la recuperación automática. |
| H4-03c | APROBADO | Transcripción tras reparación manual; no prueba descarga limpia con el código nuevo. |
| H4-04 | PARCIAL / PENDIENTE MANUAL | Dictado de `frontales al 50%.` y vista previa `Group 1 At 50`; no hubo envío real. |
| H4-05 | APROBADO | Reinicio sin errores visibles; no prueba reutilización funcional posterior de voz. |
| H4-06 | APROBADO | Transcripción sin Wi-Fi; sin onPC ni controles enviados. |
| H4-07 | PARCIAL / PENDIENTE MANUAL | Vistas previas válida e inválida; no se pulsó Ejecutar ni se comprobó Telnet real. |
| H4-08, H4-09, H4-11 | PENDIENTE MANUAL | Botones, grupos, presets y cues en consola/showfile autorizado. |
| H4-10 | NO APLICA / RETIRADO | Rueda CIE76 retirada por simplificación; RF-05 permanece cubierto por nueve presets Pool 4. |
| H4-12 | APROBADO limitado | Persistió Modo Día al reiniciar; falta persistencia de otros campos operativos. |
| H4-13, H4-14, H4-15 | PENDIENTE MANUAL | Deshacer, desconexión/reconexión y latencia real con grandMA2. |

## Verificación automática de esta corrida

El 06-12-2026 finalizaron con código 0 `npm run build`, `npm --prefix frontend run build`, `npm test` y `npm run test:latencia`. Ambos `tsconfig.json` tienen `strict: true`; se verificaron **0 usos de `any`** en `src/` y `frontend/src/`, **0 clases CSS huérfanas** en `frontend/src/styles.css` (`195` activas) y **`CLS = 0`** con `0 px` de desborde horizontal/vertical en Electron (`1240×820`, `1024×720` y `992×660`, tanto en Modo Cabina como en Modo Día), además del flujo completo del modal de confirmación en **Liberar**. Se ejecutaron **8 suites y 673 aserciones** (conteo instrumentado de llamadas a `node:assert/strict` en las ocho suites), incorporando cobertura para `ClearSelection + Group ...`, `ClearAll`, restablecimiento manual local y rechazo de inyecciones Telnet o grupos fuera de `1–6`.

El benchmark secuencial usó cuatro casos con 50 mediciones cada uno y un servidor TCP/Telnet simulado ligado a `127.0.0.1` en un puerto efímero. El **p95 total local fue 0.174 ms** (`min = 0.041 ms`, `promedio = 0.094 ms`, `mediana = 0.066 ms`) y cumplió ampliamente la meta local de `< 100 ms`. La cifra no incluye clic o Enter en Electron, IPC, red hacia grandMA2, procesamiento de la consola ni respuesta de luminarias. Los resultados históricos de [RNF-06](VALIDACION_LATENCIA_RNF06.md) siguen como antecedentes separados.

## Bloque editable para validación presencial y entrega

Completar solo tras observación autorizada; no convertir una prueba automatizada o vista previa en aprobación física.

| Campo | Registro pendiente |
| --- | --- |
| Fecha, hora, operador y versión instalada | ______________________________ |
| Showfile de ensayo y confirmación de salidas físicas aisladas | ______________________________ |
| Perfil grandMA2 onPC, host/puerto y executor, sin credenciales | ______________________________ |
| H4-04/H4-07: comando enviado, respuesta visible en onPC y evidencia | ______________________________ |
| H4-08, H4-09, H4-11: controles, grupos, presets y cues | ______________________________ |
| H4-12: persistencia de campos operativos adicionales | ______________________________ |
| H4-13/H4-14: Deshacer y reconexión observados | ______________________________ |
| H4-15: método, muestras, p95 y respuesta en consola | ______________________________ |
| Nueva descarga/reparación Whisper desde instalador con internet y reuso offline | ______________________________ |
| Incidencias abiertas y decisión de aceptación del Club | ______________________________ |
| Anexo C: versión, fecha, responsable y firma | ______________________________ |
| Decisión eventual de pase a `main` v1.0.0, autorizante y fecha | ______________________________ |

**Anexo C: pendiente. Aceptación del Club: pendiente. Pase a `main` v1.0.0: no autorizado ni ejecutado.**

## Actualización del bloque final de interfaz y empaquetado — 2026-12-06

El pulido final aplica seis cambios de producto: (1) **Liberar** ahora usa confirmación en dos clics durante 3,5 s y Escape cancela; (2) el botón Power de cada grupo tiene mayor área e icono; (3) se retiraron la rueda CIE76, su componente/servicios/pruebas y el modal de Liberar, y RF-05 continúa con los nueve presets Pool 4; (4) Actividad usa filas neutras, destello breve y rojo sobrio solo para errores; (5) **Deshacer** se trasladó junto a **Todos** y **Liberar**; (6) **Escenas** conserva estados Activa/Detenida y el cue conocido, con validación unitaria de transiciones y cue. H4-10 figura como **NO APLICA / RETIRADO**; no se convierten cambios de código en resultados presenciales.

`npm.cmd run build`, `npm.cmd --prefix frontend run build`, `npm.cmd test` y `npm.cmd run test:latencia` finalizaron con código 0. `npm test` pasó **7/7 suites y 636 aserciones**. El p95 total local medido en loopback fue **0.656 ms**; no incluye UI/Electron, IPC, grandMA2 real ni la salida física. La vista web compilada registró `CLS = 0` y `0 px` de desborde en Modo Cabina y Día a `1240×820`, `1024×720`, `992×660` y `794×528` (viewport CSS que aproxima escalado 125 %). Esta comprobación no equivale a prueba presencial de Electron. También se verificaron cero usos de `any` y cero clases CSS huérfanas.

La última generación con `npm.cmd run dist:win` terminó con código 0 y sin advertencia de `author`; `app.asar.unpacked` contiene solo la plataforma nativa `win32/x64`. El artefacto `release/ClauCode-Lights-1.0.0-x64.exe` mide **173832903 bytes (165.779975 MiB)** y su SHA-256 es **`5AE7E3C0188162D874A9DF823A054DA569169FA440192AFB0DB4C4A3D86334C5`**. No tiene firma de código y no se afirma que haya sido instalado o probado en un equipo limpio.

H4-08, H4-09, H4-11, H4-13–H4-15, Anexo C y firma/aceptación del Club permanecen **PENDIENTES MANUALES**; H4-10 se retiró por simplificación y RF-05 permanece cubierto funcionalmente por los presets.
