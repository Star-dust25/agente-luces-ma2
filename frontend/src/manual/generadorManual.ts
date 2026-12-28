import type { ConfiguracionSistemaMA2 } from '../tipos/ipc';

export interface EntradaManual {
  readonly categoria: string;
  readonly frase: string;
  readonly variaciones: readonly string[];
  readonly ma2: string;
}

export const ENTRADAS_MANUAL: readonly EntradaManual[] = [
  { categoria: 'Grupos e Intensidad', frase: 'Frontales al 50%', variaciones: ['frontales a la mitad', 'media luz frontales'], ma2: 'Group 1 At 50' },
  { categoria: 'Grupos e Intensidad', frase: 'Sube al 60%', variaciones: ['ponlo al sesenta por ciento', 'bájalo al 30%'], ma2: 'Group <seleccionado> At 60' },
  { categoria: 'Colores Pool 4', frase: 'Contraluz en azul', variaciones: ['contralus en asul', 'contra en azul profundo'], ma2: 'Group 2 At 100; Fixture 1 Thru 60 Color 4.7' },
  { categoria: 'Escenas y Executors', frase: 'Ir a escena 3', variaciones: ['ve a cue 3', 'salta a la escena tres'], ma2: 'Goto Cue 3' },
  { categoria: 'Escenas y Executors', frase: 'Siguiente escena', variaciones: ['próxima', 'dale go', 'avanza'], ma2: 'Go+' },
  { categoria: 'Guardar y Liberar', frase: 'Guardar escena 3', variaciones: ['grabar cue 3', 'guardar esto en escena 3'], ma2: 'Store Cue 3' },
  { categoria: 'Transiciones Fade', frase: 'Frontales al 50% en 3 segundos', variaciones: ['frontales al cincuenta fade 3'], ma2: 'Group 1 At 50 Fade 3' },
  { categoria: 'Seguridad / Blackout', frase: 'Apagón total', variaciones: ['blackout', 'apaga todo'], ma2: 'Group 1 Thru 6 At 0 (requiere confirmación)' },
] as const;

export const ATAJOS_MANUAL: readonly { accion: string; atajo: string }[] = [
  { accion: 'Dictado por voz', atajo: 'Alt + Espacio' },
  { accion: 'Elegir sugerencia', atajo: '↑ / ↓' },
  { accion: 'Rellenar sugerencia', atajo: 'Tab' },
  { accion: 'Ejecutar / confirmar', atajo: 'Enter' },
  { accion: 'Cerrar sugerencias', atajo: 'Escape' },
  { accion: 'Seleccionar grupo', atajo: 'Alt + 1..6' },
  { accion: 'Seleccionar todos', atajo: 'Alt + 0' },
  { accion: 'Enfocar consola', atajo: 'Ctrl + K / /' },
];

function escaparHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generarHtmlManual(configuracion: ConfiguracionSistemaMA2): string {
  const filasComandos = ENTRADAS_MANUAL.map((entrada) =>
    `<tr><td>${escaparHtml(entrada.categoria)}</td><td>${escaparHtml(entrada.frase)}</td><td>${escaparHtml(entrada.variaciones.join(', '))}</td><td><code>${escaparHtml(entrada.ma2)}</code></td></tr>`
  ).join('');
  const filasAccesos = (configuracion.accesosRapidos ?? []).map((acceso) =>
    `<tr><td>${escaparHtml(acceso.nombre)}</td><td>${escaparHtml(acceso.alias.join(', '))}</td><td>Executor ${acceso.executor}</td></tr>`
  ).join('');
  const filasAtajos = ATAJOS_MANUAL.map((atajo) =>
    `<tr><td>${escaparHtml(atajo.accion)}</td><td><kbd>${escaparHtml(atajo.atajo)}</kbd></td></tr>`
  ).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><title>Manual ClauCode Lights</title>
<style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111;background:white;font-size:11pt}h1{font-size:24pt;margin:0 0 4mm}h2{font-size:15pt;border-bottom:1px solid #bbb;padding-bottom:2mm;margin-top:8mm}table{width:100%;border-collapse:collapse}tr,td,th{break-inside:avoid;page-break-inside:avoid}th,td{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#eee}code,kbd{font-family:Consolas,monospace}.portada{height:45mm;display:flex;flex-direction:column;justify-content:center;border-bottom:3px solid #222;margin-bottom:8mm;break-after:avoid}.sub{color:#555}@media print{thead{display:table-header-group}h2{break-after:avoid}}</style></head>
<body><div class="portada"><h1>ClauCode Lights v1.0.0</h1><div class="sub">Manual de Comandos y Atajos de Teclado</div></div>
<h2>Comandos en lenguaje natural</h2><table><thead><tr><th>Categoría</th><th>Frase</th><th>Variaciones</th><th>GrandMA2</th></tr></thead><tbody>${filasComandos}</tbody></table>
<h2>Accesos rápidos actuales</h2><table><thead><tr><th>Nombre</th><th>Alias</th><th>Executor</th></tr></thead><tbody>${filasAccesos}</tbody></table>
<h2>Atajos de teclado</h2><table><thead><tr><th>Acción</th><th>Atajo</th></tr></thead><tbody>${filasAtajos}</tbody></table>
<h2>Consejos de voz baja y cabina</h2><p>Usa el perfil Cabina silenciosa, mantén el micrófono estable, deja una breve pausa al comenzar y terminar la frase y confirma las acciones sensibles en pantalla.</p></body></html>`;
}
