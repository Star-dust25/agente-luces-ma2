const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

// Carga solo funciones puras del frontend en memoria; no inicia Electron ni Telnet.
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  module._compile(output, filename);
};

const { TraductorLuces } = require('../src/diccionario/TraductorLuces.ts');
const {
  bloqueoDeSeguridad,
  bloqueoDeSeguridadCompuesto,
  esComandoSeguro,
  validarRangoGrupos,
  validarValorIntensidad,
  validarPresetColor,
  validarExecutor,
  validarNumeroCue,
  validarFadeSegundos,
} = require('../src/seguridadComandos.ts');

function bloqueoDeOrden(orden) {
  const resultado = TraductorLuces.interpretarOrden(orden);
  assert.equal(resultado.exito, true, `El traductor debe reconocer: ${orden}`);
  return bloqueoDeSeguridad(resultado.comandoPayload, resultado.textoOriginal);
}

// ---------------------------------------------------------
// 1. Comandos válidos y Blackout permitido en operación real
// ---------------------------------------------------------
assert.equal(bloqueoDeOrden('Frontales al 50%'), null);
assert.equal(bloqueoDeOrden('Apagar frontales'), null);
assert.equal(bloqueoDeOrden('Apagón general'), null);
assert.equal(bloqueoDeOrden('Apagar todas'), null);
assert.equal(bloqueoDeOrden('Blackout'), null);
assert.equal(
  bloqueoDeSeguridad({ accion: 'apagar', grupo: '01 thru 06', valor: '0', tipo: 'intensidad' }),
  null
);
assert.equal(
  bloqueoDeSeguridad({ accion: 'apagar', grupo: '1', valor: '0', tipo: 'intensidad' }, 'black out general'),
  null
);

// ---------------------------------------------------------
// 2. Bloqueo de rangos fuera del catálogo o invertidos
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1 thru 1000000', valor: '50', tipo: 'intensidad' }),
  /rangos/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '6 thru 2', valor: '50', tipo: 'intensidad' }),
  /no es válido/
);
assert.match(
  bloqueoDeSeguridad(
    { accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad' },
    'Grupos 1 al 1000000 al 50%'
  ),
  /rangos/
);

// ---------------------------------------------------------
// 3. Comandos de color válidos (vía NLP y payload directo)
// ---------------------------------------------------------
assert.equal(bloqueoDeOrden('Contraluz en rojo'), null);
assert.equal(
  bloqueoDeSeguridad({ accion: 'color', grupo: '2', valor: '4.2', tipo: 'color' }),
  null
);

// ---------------------------------------------------------
// 4. Bloqueo de presets de color inválidos o sospechosos
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'color', grupo: '2', valor: 'inyeccion', tipo: 'color' }),
  /preset de color/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'color', grupo: '2', valor: '999', tipo: 'color' }),
  /preset de color/
);

// ---------------------------------------------------------
// 5. Bloqueo de intensidades fuera de límites numéricos [0, 100]
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '150', tipo: 'intensidad' }),
  /intensidad/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '-10', tipo: 'intensidad' }),
  /intensidad/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: 'invalido', tipo: 'intensidad' }),
  /intensidad/
);

// ---------------------------------------------------------
// 6. Detección y bloqueo de inyección de caracteres de control o comandos múltiples (';', '\r', '\n')
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1; Off Group 2', valor: '50', tipo: 'intensidad' }),
  /seguridad/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '50\r\nOff 1', tipo: 'intensidad' }),
  /seguridad/
);
assert.match(
  bloqueoDeSeguridad(
    { accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad' },
    'Frontales 50%; Apagar todo'
  ),
  /seguridad/
);

// ---------------------------------------------------------
// 7. Incompatibilidad entre acción y tipo de parámetro
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'color', grupo: '1', valor: '50', tipo: 'intensidad' }),
  /color no es compatible/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '4.2', tipo: 'color' }),
  /no es compatible/
);

// ---------------------------------------------------------
// 8. Grupos individuales inválidos (0, negativos, texto no numérico)
// ---------------------------------------------------------
assert.match(
  bloqueoDeSeguridad({ accion: 'encender', grupo: '0', valor: '100', tipo: 'intensidad' }),
  /no es válido/
);
assert.match(
  bloqueoDeSeguridad({ accion: 'encender', grupo: 'abc', valor: '100', tipo: 'intensidad' }),
  /no es válido/
);

// ---------------------------------------------------------
// 9. Comando nulo o inválido
// ---------------------------------------------------------
assert.match(bloqueoDeSeguridad(null), /no es válido/);

// ---------------------------------------------------------
// 10. Funciones auxiliares de validación directa
// ---------------------------------------------------------
assert.equal(validarRangoGrupos(1, 6), null);
assert.match(validarRangoGrupos(1, 7), /más de 6 grupos/);
assert.match(validarRangoGrupos(5, 2), /no es válido/);

assert.equal(validarValorIntensidad('75'), null);
assert.match(validarValorIntensidad('105'), /0 y 100%/);
assert.match(validarValorIntensidad('xyz'), /número válido/);

assert.equal(validarPresetColor('4.1'), null);
assert.match(validarPresetColor('5.1'), /no es válido/);

// ---------------------------------------------------------
// 11. Verificación de función booleana esComandoSeguro
// ---------------------------------------------------------
assert.equal(
  esComandoSeguro({ accion: 'encender', grupo: '1', valor: '100', tipo: 'intensidad' }),
  true
);
assert.equal(
  esComandoSeguro({ accion: 'apagar', grupo: '1 thru 6', valor: '0', tipo: 'intensidad' }),
  true
);
assert.equal(
  esComandoSeguro({ accion: 'ajustar', grupo: '1; Off 2', valor: '50', tipo: 'intensidad' }),
  false
);

// ---------------------------------------------------------
// 12. Validación atómica de órdenes compuestas (todo o nada)
// ---------------------------------------------------------
const loteValido = TraductorLuces.interpretarOrden('frontales al 70% en azul');
assert.equal(loteValido.exito, true);
assert.equal(
  bloqueoDeSeguridadCompuesto(loteValido.comandosPayload, loteValido.textoOriginal),
  null
);

const loteMulti = TraductorLuces.interpretarOrden('frontales al 100% y contras apagadas');
assert.equal(loteMulti.exito, true);
assert.equal(
  bloqueoDeSeguridadCompuesto(loteMulti.comandosPayload, loteMulti.textoOriginal),
  null
);

assert.match(
  bloqueoDeSeguridadCompuesto(
    [
      { accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad' },
      { accion: 'ajustar', grupo: '2', valor: '150', tipo: 'intensidad' },
    ],
    'frontales al 50% y contras al 150%'
  ),
  /Sub-comando 2 bloqueado/
);

assert.match(
  bloqueoDeSeguridadCompuesto(
    [{ accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad' }],
    'frontales al 50%; shutdown'
  ),
  /seguridad/
);

// ---------------------------------------------------------
// 13. Validación estricta para Cues / Escenas (RF-07) — Executor 1–210
// ---------------------------------------------------------
assert.equal(validarExecutor('1'), null);
assert.equal(validarExecutor('210'), null);
assert.match(validarExecutor('0'), /entre 1 y 210/);
assert.match(validarExecutor('211'), /entre 1 y 210/);
assert.match(validarExecutor('999'), /entre 1 y 210/);

assert.equal(validarNumeroCue('3'), null);
assert.equal(validarNumeroCue('2.5'), null);
assert.match(validarNumeroCue('0'), /mayor a 0/);
assert.match(validarNumeroCue('abc'), /no es válido/);

assert.equal(bloqueoDeOrden('siguiente escena'), null);
assert.equal(bloqueoDeOrden('escena anterior en executor 4'), null);
assert.equal(bloqueoDeOrden('ir a escena 5.2'), null);
assert.equal(bloqueoDeOrden('detener escena'), null);

assert.match(
  bloqueoDeSeguridad({
    accion: 'ir_cue',
    grupo: '1',
    executor: '1',
    valor: '2.5; Off 1',
    tipo: 'cue',
  }),
  /seguridad/
);
assert.match(
  bloqueoDeSeguridad({
    accion: 'siguiente',
    grupo: '1',
    executor: '1200',
    valor: '',
    tipo: 'cue',
  }),
  /entre 1 y 210/
);

// ---------------------------------------------------------
// 14. Sincronización de selección MA2 y liberación (ClearAll)
// ---------------------------------------------------------
assert.equal(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '2', valor: '', tipo: 'programador' }),
  null
);
assert.equal(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1 + 2 + 4', valor: '', tipo: 'programador' }),
  null
);
assert.equal(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1 thru 6', valor: '', tipo: 'programador' }),
  null
);
assert.equal(
  bloqueoDeSeguridad({ accion: 'liberar', grupo: '', valor: '', tipo: 'programador' }),
  null
);

assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '0', valor: '', tipo: 'programador' }),
  /no es válido/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '7', valor: '', tipo: 'programador' }),
  /entre 1 y 6/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1 + 7', valor: '', tipo: 'programador' }),
  /entre 1 y 6/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '2 + 2', valor: '', tipo: 'programador' }),
  /duplicados/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1 thru 7', valor: '', tipo: 'programador' }),
  /bloqueados|catálogo/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1 + 2; ClearAll', valor: '', tipo: 'programador' }),
  /seguridad/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '1\r\nOff 1', valor: '', tipo: 'programador' }),
  /seguridad/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'liberar', grupo: '1', valor: '', tipo: 'programador' }),
  /no admite/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'seleccionar', grupo: '2', valor: '', tipo: 'intensidad' }),
  /programador/i
);

// ---------------------------------------------------------
// 15. Accesos Rápidos (tipo: 'executor'), Guardar escena y Fade [0, 60]
// ---------------------------------------------------------
for (const accion of ['toggle', 'on', 'off', 'go']) {
  assert.equal(
    bloqueoDeSeguridad({ accion, grupo: '15', executor: '15', valor: '', tipo: 'executor' }),
    null
  );
}
assert.match(
  bloqueoDeSeguridad({ accion: 'toggle', grupo: '0', executor: '0', valor: '', tipo: 'executor' }),
  /1 y 210/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'toggle', grupo: '211', executor: '211', valor: '', tipo: 'executor' }),
  /1 y 210/i
);
assert.match(
  bloqueoDeSeguridad({ accion: 'encender', grupo: '15', executor: '15', valor: '', tipo: 'executor' }),
  /no es compatible/i
);

assert.equal(
  bloqueoDeSeguridad({
    accion: 'guardar',
    grupo: '11',
    executor: '11',
    cue: '3',
    valor: '',
    tipo: 'cue',
    liberarTrasGuardar: true,
  }),
  null
);
assert.equal(
  bloqueoDeSeguridad({
    accion: 'guardar',
    grupo: '11',
    executor: '11',
    valor: '',
    tipo: 'cue',
    liberarTrasGuardar: false,
  }),
  null
);
assert.match(
  bloqueoDeSeguridad({
    accion: 'guardar',
    grupo: '11',
    executor: '11',
    cue: '3; ClearAll',
    valor: '',
    tipo: 'cue',
  }),
  /seguridad/i
);

for (const fadeOk of [0, 2.5, 60]) {
  assert.equal(validarFadeSegundos(fadeOk), null);
  assert.equal(
    bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad', fadeSegundos: fadeOk }),
    null
  );
}
for (const fadeMal of [-1, 60.1, 2.55, Number.NaN]) {
  assert.match(validarFadeSegundos(fadeMal), /0 y 60/i);
  assert.match(
    bloqueoDeSeguridad({ accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad', fadeSegundos: fadeMal }),
    /0 y 60/i
  );
}

console.log('Todos los casos de seguridad del frontend: correctos');
