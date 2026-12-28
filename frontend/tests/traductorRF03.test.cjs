const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

// Carga funciones puras en memoria usando transpiler TypeScript de Node.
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
  validarRangoGrupos,
} = require('../src/seguridadComandos.ts');

console.log('Iniciando batería de pruebas automatizadas RF-03:');

// ============================================================================
// 1. Rechazar órdenes ambiguas con varios grupos o colores
// ============================================================================
{
  // Múltiples grupos del catálogo
  const r1 = TraductorLuces.interpretarOrden('frontales y laterales al 50%');
  assert.equal(r1.exito, false, 'Debe rechazar múltiples grupos con nombre');
  assert.match(r1.mensajeError, /múltiples grupos/i);

  const r2 = TraductorLuces.interpretarOrden('encender wash y moviles');
  assert.equal(r2.exito, false);
  assert.match(r2.mensajeError, /múltiples grupos/i);

  // Múltiples grupos numéricos
  const r3 = TraductorLuces.interpretarOrden('grupo 1 y grupo 2 al 50%');
  assert.equal(r3.exito, false);
  assert.match(r3.mensajeError, /múltiples grupos/i);

  // Grupo por nombre y grupo numérico distinto
  const r4 = TraductorLuces.interpretarOrden('frontales y grupo 2 al 50%');
  assert.equal(r4.exito, false);
  assert.match(r4.mensajeError, /múltiples grupos/i);

  // Rango y grupo nombrado
  const r5 = TraductorLuces.interpretarOrden('grupos 1 al 3 y laterales al 50%');
  assert.equal(r5.exito, false);
  assert.match(r5.mensajeError, /múltiples grupos/i);

  // Múltiples colores
  const c1 = TraductorLuces.interpretarOrden('frontales en rojo y verde');
  assert.equal(c1.exito, false, 'Debe rechazar múltiples colores');
  assert.match(c1.mensajeError, /múltiples colores/i);

  const c2 = TraductorLuces.interpretarOrden('poner wash en azul o amarillo');
  assert.equal(c2.exito, false);
  assert.match(c2.mensajeError, /múltiples colores/i);

  const c3 = TraductorLuces.interpretarOrden('contraluz cian y magenta');
  assert.equal(c3.exito, false);
  assert.match(c3.mensajeError, /múltiples colores/i);

  // Caso no ambiguo: un solo color con sinónimos compuestos válidos
  const cValido = TraductorLuces.interpretarOrden('frontales en rojo carmesi');
  assert.equal(cValido.exito, true, 'Rojo carmesí es un único color del catálogo');
  assert.equal(cValido.comandoPayload?.valor, '4.2');

  console.log('  ✓ 1. Rechazo de ambigüedad (múltiples grupos o colores): correcto');
}

// ============================================================================
// 2. Rechazar acciones contradictorias: encender y apagar a la vez
// ============================================================================
{
  const a1 = TraductorLuces.interpretarOrden('encender y apagar frontales');
  assert.equal(a1.exito, false);
  assert.match(a1.mensajeError, /contradictoria/i);

  const a2 = TraductorLuces.interpretarOrden('apaga y prende laterales');
  assert.equal(a2.exito, false);
  assert.match(a2.mensajeError, /contradictoria/i);

  const a3 = TraductorLuces.interpretarOrden('frontales on off');
  assert.equal(a3.exito, false);
  assert.match(a3.mensajeError, /contradictoria/i);

  const a4 = TraductorLuces.interpretarOrden('apagar frontales al 100%');
  assert.equal(a4.exito, false);
  assert.match(a4.mensajeError, /contradictoria/i);

  const a5 = TraductorLuces.interpretarOrden('apagar frontales al 50%');
  assert.equal(a5.exito, false);
  assert.match(a5.mensajeError, /contradictoria/i);

  // Apagar al 0% es coherente y no contradictorio
  const aCoherente = TraductorLuces.interpretarOrden('apagar frontales al 0%');
  assert.equal(aCoherente.exito, true);
  assert.equal(aCoherente.comandoPayload?.valor, '0');

  console.log('  ✓ 2. Rechazo de acciones contradictorias (encender/apagar): correcto');
}

// ============================================================================
// 3. Rechazar intensidades fuera de 0-100 y números malformados
// ============================================================================
{
  const n1 = TraductorLuces.interpretarOrden('frontales al 150%');
  assert.equal(n1.exito, false);
  assert.match(n1.mensajeError, /0 y 100%/i);

  const n2 = TraductorLuces.interpretarOrden('frontales al -10%');
  assert.equal(n2.exito, false);
  assert.match(n2.mensajeError, /0 y 100%/i);

  const n3 = TraductorLuces.interpretarOrden('frontales al 101%');
  assert.equal(n3.exito, false);
  assert.match(n3.mensajeError, /0 y 100%/i);

  const n4 = TraductorLuces.interpretarOrden('frontales al 50.2.1%');
  assert.equal(n4.exito, false);
  assert.match(n4.mensajeError, /malformado/i);

  const n5 = TraductorLuces.interpretarOrden('frontales al 50..%');
  assert.equal(n5.exito, false);
  assert.match(n5.mensajeError, /malformado/i);

  const n6 = TraductorLuces.interpretarOrden('subir frontales al 200%');
  assert.equal(n6.exito, false);
  assert.match(n6.mensajeError, /0 y 100%/i);

  // Valores válidos dentro de límites
  const nValido0 = TraductorLuces.interpretarOrden('frontales al 0%');
  assert.equal(nValido0.exito, true);
  assert.equal(nValido0.comandoPayload?.valor, '0');

  const nValido100 = TraductorLuces.interpretarOrden('frontales al 100%');
  assert.equal(nValido100.exito, true);
  assert.equal(nValido100.comandoPayload?.valor, '100');

  const nValidoDec = TraductorLuces.interpretarOrden('frontales al 33.5%');
  assert.equal(nValidoDec.exito, true);
  assert.equal(nValidoDec.comandoPayload?.valor, '33.5');

  console.log('  ✓ 3. Rechazo de intensidades fuera de 0-100 y números malformados: correcto');
}

// ============================================================================
// 4. No asignar automáticamente 50% cuando falta una intensidad en órdenes como "sube frontales"
// ============================================================================
{
  const s1 = TraductorLuces.interpretarOrden('sube frontales');
  assert.equal(s1.exito, false, 'No debe asignar 50% arbitrariamente a "sube frontales"');
  assert.match(s1.mensajeError, /especifica/i);

  const s2 = TraductorLuces.interpretarOrden('subir frontales');
  assert.equal(s2.exito, false);
  assert.match(s2.mensajeError, /especifica/i);

  const s3 = TraductorLuces.interpretarOrden('baja frontales');
  assert.equal(s3.exito, false);
  assert.match(s3.mensajeError, /especifica/i);

  const s4 = TraductorLuces.interpretarOrden('ajusta laterales');
  assert.equal(s4.exito, false);
  assert.match(s4.mensajeError, /especifica/i);

  const s5 = TraductorLuces.interpretarOrden('atenuar contraluz');
  assert.equal(s5.exito, false);
  assert.match(s5.mensajeError, /especifica/i);

  const s6 = TraductorLuces.interpretarOrden('dimmer wash');
  assert.equal(s6.exito, false);
  assert.match(s6.mensajeError, /especifica/i);

  // Con intensidad explícita o significado semántico sí debe procesarse
  const sValido1 = TraductorLuces.interpretarOrden('sube frontales al 80%');
  assert.equal(sValido1.exito, true);
  assert.equal(sValido1.comandoPayload?.valor, '80');

  const sValido2 = TraductorLuces.interpretarOrden('baja frontales al 20%');
  assert.equal(sValido2.exito, true);
  assert.equal(sValido2.comandoPayload?.valor, '20');

  const sValidoMitad = TraductorLuces.interpretarOrden('frontales a la mitad');
  assert.equal(sValidoMitad.exito, true);
  assert.equal(sValidoMitad.comandoPayload?.valor, '50');

  console.log('  ✓ 4. No asignación automática de 50% en órdenes relativas sin nivel: correcto');
}

// ============================================================================
// 5. Limitar grupos y rangos según el catálogo de prueba configurado
// ============================================================================
{
  // Grupos individuales numéricos inexistentes en el catálogo (1 al 6)
  const g1 = TraductorLuces.interpretarOrden('grupo 7 al 50%');
  assert.equal(g1.exito, false, 'Grupo 7 debe ser rechazado por no existir en catálogo');
  assert.match(g1.mensajeError, /no existe en el catálogo/i);

  const g2 = TraductorLuces.interpretarOrden('grupo 99 en rojo');
  assert.equal(g2.exito, false);
  assert.match(g2.mensajeError, /no existe en el catálogo/i);

  // Bloqueo de seguridad para grupos individuales > 6 en payloads directos
  const bSeg = bloqueoDeSeguridad({ accion: 'ajustar', grupo: '7', valor: '50', tipo: 'intensidad' });
  assert.match(bSeg, /catálogo configurado/i);

  // Grupos numéricos válidos en el catálogo
  const gValido1 = TraductorLuces.interpretarOrden('grupo 1 al 50%');
  assert.equal(gValido1.exito, true);
  assert.equal(gValido1.comandoPayload?.grupo, '1');

  const gValido6 = TraductorLuces.interpretarOrden('grupo 6 al 100%');
  assert.equal(gValido6.exito, true);
  assert.equal(gValido6.comandoPayload?.grupo, '6');

  // Rangos invertidos o fuera de catálogo rechazados directamente por el traductor
  const rInvertido = TraductorLuces.interpretarOrden('grupos 6 al 2 al 50%');
  assert.equal(rInvertido.exito, false, 'Debe rechazar rangos invertidos directamente');
  assert.match(rInvertido.mensajeError, /no es válido|menor o igual/i);

  const rExcedido = TraductorLuces.interpretarOrden('grupos 1 al 1000000 al 50%');
  assert.equal(rExcedido.exito, false, 'Debe rechazar rangos fuera del catálogo');
  assert.match(rExcedido.mensajeError, /catálogo configurado/i);

  // Rangos limitados al catálogo
  assert.equal(validarRangoGrupos(1, 6), null);
  assert.match(validarRangoGrupos(7, 8), /excede el catálogo configurado/i);
  assert.match(validarRangoGrupos(1, 10), /más de 6 grupos/i);

  console.log('  ✓ 5. Limitación de grupos y rangos al catálogo configurado: correcto');
}

// ============================================================================
// 6. Mantener compatibilidad con el contrato IPC y cobertura total RF-05 (9 colores)
// ============================================================================
{
  const pIntensidad = TraductorLuces.interpretarOrden('Frontales al 50%');
  assert.deepEqual(pIntensidad.comandoPayload, {
    accion: 'ajustar',
    grupo: '1',
    valor: '50',
    tipo: 'intensidad',
  });
  assert.equal(pIntensidad.sintaxisMA2, 'Group 1 At 50');

  const casosColoresRF05 = [
    { orden: 'Frontales en blanco', preset: '4.1', grupo: '1' },
    { orden: 'Contraluz en rojo', preset: '4.2', grupo: '2' },
    { orden: 'Wash en ámbar', preset: '4.3', grupo: '4' },
    { orden: 'Laterales en amarillo', preset: '4.4', grupo: '3' },
    { orden: 'Móviles en verde', preset: '4.5', grupo: '5' },
    { orden: 'Público en cian', preset: '4.6', grupo: '6' },
    { orden: 'Frontales en azul', preset: '4.7', grupo: '1' },
    { orden: 'Contraluz en magenta', preset: '4.8', grupo: '2' },
    { orden: 'Wash en púrpura', preset: '4.9', grupo: '4' },
  ];

  for (const caso of casosColoresRF05) {
    const resColor = TraductorLuces.interpretarOrden(caso.orden);
    assert.equal(resColor.exito, true, `Debe traducir color RF-05: ${caso.orden}`);
    assert.deepEqual(resColor.comandoPayload, {
      accion: 'color',
      grupo: caso.grupo,
      valor: caso.preset,
      tipo: 'color',
    });
    assert.equal(resColor.sintaxisMA2, `Group ${caso.grupo} At Preset ${caso.preset}`);
  }

  console.log('  ✓ 6. Compatibilidad IPC y los 9 colores de RF-05 (4.1 a 4.9): correcto');
}

// ============================================================================
// 7. Órdenes compuestas (Intensidad + Color y Multi-cláusula con "y" / ",")
// ============================================================================
{
  // A. Intensidad + Color sobre el mismo grupo en una sola frase
  const ic1 = TraductorLuces.interpretarOrden('frontales al 70% en azul');
  assert.equal(ic1.exito, true);
  assert.deepEqual(ic1.comandosPayload, [
    { accion: 'ajustar', grupo: '1', valor: '70', tipo: 'intensidad' },
    { accion: 'color', grupo: '1', valor: '4.7', tipo: 'color' },
  ]);
  assert.deepEqual(ic1.sintaxisListaMA2, ['Group 1 At 70', 'Group 1 At Preset 4.7']);

  const ic2 = TraductorLuces.interpretarOrden('pon frontales en rojo al 80%');
  assert.equal(ic2.exito, true);
  assert.deepEqual(ic2.comandosPayload, [
    { accion: 'ajustar', grupo: '1', valor: '80', tipo: 'intensidad' },
    { accion: 'color', grupo: '1', valor: '4.2', tipo: 'color' },
  ]);

  const ic3 = TraductorLuces.interpretarOrden('encender contras en blanco');
  assert.equal(ic3.exito, true);
  assert.deepEqual(ic3.comandosPayload, [
    { accion: 'encender', grupo: '2', valor: '100', tipo: 'intensidad' },
    { accion: 'color', grupo: '2', valor: '4.1', tipo: 'color' },
  ]);

  // B. Multi-cláusula separada por " y " y ","
  const mc1 = TraductorLuces.interpretarOrden('frontales al 100% y contras apagadas');
  assert.equal(mc1.exito, true);
  assert.deepEqual(mc1.comandosPayload, [
    { accion: 'ajustar', grupo: '1', valor: '100', tipo: 'intensidad' },
    { accion: 'apagar', grupo: '2', valor: '0', tipo: 'intensidad' },
  ]);

  const mc2 = TraductorLuces.interpretarOrden('frontales al 50%, contras en rojo');
  assert.equal(mc2.exito, true);
  assert.deepEqual(mc2.comandosPayload, [
    { accion: 'ajustar', grupo: '1', valor: '50', tipo: 'intensidad' },
    { accion: 'color', grupo: '2', valor: '4.2', tipo: 'color' },
  ]);

  const mc3 = TraductorLuces.interpretarOrden('Frontales 100% y contras 0%');
  assert.equal(mc3.exito, true);
  assert.deepEqual(mc3.sintaxisListaMA2, ['Group 1 At 100', 'Group 2 At 0']);
  assert.deepEqual(mc3.comandosPayload, [
    { accion: 'ajustar', grupo: '1', valor: '100', tipo: 'intensidad' },
    { accion: 'apagar', grupo: '2', valor: '0', tipo: 'intensidad' },
  ]);

  // C. Rechazo atómico (todo o nada) cuando una cláusula falla o contiene inyección
  const rechazo1 = TraductorLuces.interpretarOrden('frontales al 50% y contras al 150%');
  assert.equal(rechazo1.exito, false);
  assert.equal(rechazo1.comandosPayload.length, 0);
  assert.match(rechazo1.mensajeError, /0 y 100%/i);

  const rechazoInyeccion = TraductorLuces.interpretarOrden('frontales al 50%; shutdown');
  assert.equal(rechazoInyeccion.exito, false);
  assert.equal(rechazoInyeccion.comandosPayload.length, 0);
  assert.match(rechazoInyeccion.mensajeError, /seguridad/i);

  console.log('  ✓ 7. Órdenes compuestas y rechazo atómico (todo o nada): correcto');
}

// ============================================================================
// 8. Control de Cues / Escenas (RF-07) + órdenes mixtas + catálogo dinámico
// ============================================================================
{
  TraductorLuces.restablecerCatalogoPorDefecto();

  const cueSig = TraductorLuces.interpretarOrden('siguiente escena');
  assert.equal(cueSig.exito, true);
  assert.equal(cueSig.sintaxisMA2, 'Go Executor 1');
  assert.deepEqual(cueSig.comandoPayload, {
    accion: 'siguiente',
    grupo: '1',
    executor: '1',
    valor: '',
    tipo: 'cue',
  });

  const cueAnt = TraductorLuces.interpretarOrden('escena anterior en executor 3');
  assert.equal(cueAnt.exito, true);
  assert.equal(cueAnt.sintaxisMA2, 'GoBack Executor 3');
  assert.equal(cueAnt.comandoPayload.accion, 'anterior');
  assert.equal(cueAnt.comandoPayload.executor, '3');

  const cueIr = TraductorLuces.interpretarOrden('ir a escena 2.5');
  assert.equal(cueIr.exito, true);
  assert.equal(cueIr.sintaxisMA2, 'Goto Cue 2.5 Executor 1');
  assert.equal(cueIr.comandoPayload.accion, 'ir_cue');
  assert.equal(cueIr.comandoPayload.valor, '2.5');

  const cueOff = TraductorLuces.interpretarOrden('detener escena en executor 2');
  assert.equal(cueOff.exito, true);
  assert.equal(cueOff.sintaxisMA2, 'Off Executor 2');

  const cueInvalido = TraductorLuces.interpretarOrden('ir a escena 0');
  assert.equal(cueInvalido.exito, false);

  // Una salida ASR sin instrucción de luces no puede producir un payload ejecutable.
  const ruidoTranscrito = TraductorLuces.interpretarOrden('¡Pero!');
  assert.equal(ruidoTranscrito.exito, false);
  assert.equal(ruidoTranscrito.comandosPayload.length, 0);

  const compuestaMixta = TraductorLuces.interpretarOrden('frontales al 50% y siguiente escena');
  assert.equal(compuestaMixta.exito, true);
  assert.deepEqual(compuestaMixta.sintaxisListaMA2, ['Group 1 At 50', 'Go Executor 1']);

  // Catálogo dinámico + executorPorDefecto desde config.json
  TraductorLuces.configurarCatalogoDinamico({
    executorPorDefecto: 7,
    grupos: [
      {
        id: '1',
        nombre: 'Escenario Frente',
        descripcion: 'Personalizado',
        sinonimos: ['frontales', 'frente', 'proscenio'],
      },
    ],
  });
  const cueExecPersonalizado = TraductorLuces.interpretarOrden('siguiente escena');
  assert.equal(cueExecPersonalizado.exito, true);
  assert.equal(cueExecPersonalizado.sintaxisMA2, 'Go Executor 7');

  const grupoAliasNuevo = TraductorLuces.interpretarOrden('proscenio al 60%');
  assert.equal(grupoAliasNuevo.exito, true);
  assert.equal(grupoAliasNuevo.sintaxisMA2, 'Group 1 At 60');

  TraductorLuces.configurarCatalogoDinamico({
    colores: [{
      id: 'rojo-qa', nombre: 'Rojo QA', preset: '4.12', hex: '#cc2233',
      sinonimos: ['carmesiqa'],
    }],
  });
  const colorActualizado = TraductorLuces.interpretarOrden('proscenio en carmesiqa');
  assert.equal(colorActualizado.exito, true);
  assert.equal(colorActualizado.sintaxisMA2, 'Group 1 At Preset 4.12');
  assert.equal(colorActualizado.colorHex, '#cc2233');

  TraductorLuces.restablecerCatalogoPorDefecto();
  console.log('  ✓ 8. Control de Cues (RF-07) y catálogo dinámico config.json: correcto');
}

// La puntuación final de Whisper no altera decimales ni evita el filtro de seguridad.
{
  const casos = [
    ['frontales en azul.', 'Group 1 At Preset 4.7'],
    ['frontales al 50.', 'Group 1 At 50'],
    ['siguiente escena.', 'Go Executor 1'],
    ['ir a escena 3.', 'Goto Cue 3 Executor 1'],
    ['ir a escena 2.5.', 'Goto Cue 2.5 Executor 1'],
    ['ir a escena 3.25.', 'Goto Cue 3.25 Executor 1'],
    ['frontales al 33.5%.', 'Group 1 At 33.5'],
  ];
  for (const [orden, sintaxis] of casos) {
    const resultado = TraductorLuces.interpretarOrden(orden);
    assert.equal(resultado.exito, true, orden);
    assert.equal(resultado.sintaxisMA2, sintaxis);
  }
  for (const orden of ['frontales al 150.', 'frontales al 50..', 'ir a escena 2.5.3.', 'frontales al 50.;Go', 'frontales al 50.\rGo', 'frontales al 50.\nGo', 'frontales al 50.|Go']) {
    const resultado = TraductorLuces.interpretarOrden(orden);
    assert.equal(resultado.exito, false, orden);
    assert.equal(resultado.comandosPayload.length, 0, orden);
  }
  const frases = [
    ['frontales en azul. contras en rojo.', ['Group 1 At Preset 4.7', 'Group 2 At Preset 4.2']],
    ['frontales al 50%. siguiente escena.', ['Group 1 At 50', 'Go Executor 1']],
    ['ir a escena 2.5. frontales en azul.', ['Goto Cue 2.5 Executor 1', 'Group 1 At Preset 4.7']],
    ['ir a escena 3.25. frontales al 33.5%.', ['Goto Cue 3.25 Executor 1', 'Group 1 At 33.5']],
  ];
  for (const [orden, sintaxis] of frases) {
    const resultado = TraductorLuces.interpretarOrden(orden);
    assert.equal(resultado.exito, true, orden);
    assert.deepEqual(resultado.sintaxisListaMA2, sintaxis, orden);
  }
  for (const orden of ['frontales al 50.. siguiente escena.', 'ir a escena 2.5.3. frontales en azul.', 'frontales en azul.; contras en rojo.', 'frontales en azul.\r contras en rojo.', 'frontales en azul.\n contras en rojo.', 'frontales en azul.| contras en rojo.']) {
    const resultado = TraductorLuces.interpretarOrden(orden);
    assert.equal(resultado.exito, false, orden);
    assert.equal(resultado.comandosPayload.length, 0, orden);
  }
  console.log('  ✓ 9. Puntuación final Whisper, decimales y seguridad: correcto');
}

// ============================================================================
// 10. Normalización y tolerancia a transcripciones con errores fonéticos
// ============================================================================
{
  const errorDeTranscripcion = TraductorLuces.interpretarOrden(' ¡¡Frentalez   al 50%!! ');
  assert.equal(errorDeTranscripcion.exito, true);
  assert.deepEqual(errorDeTranscripcion.comandoPayload, {
    accion: 'ajustar',
    grupo: '1',
    valor: '50',
    tipo: 'intensidad',
  });
  assert.equal(errorDeTranscripcion.textoOriginal, '¡¡Frentalez   al 50%!!');
  assert.equal(errorDeTranscripcion.textoNormalizado, 'frentales al 50%');
  assert.ok(errorDeTranscripcion.confianzaCoincidencia < 100);
  assert.deepEqual(errorDeTranscripcion.correccionesDiccionario, [
    { original: 'frentalez', corregida: 'frentales' },
  ]);

  const variantesFonéticas = [
    ['oye me pones las luces traseras a la mitad', 'Group 2 At 50'],
    ['lateraies en asules', 'Group 3 At Preset 4.7'],
    ['contralu al 35%', 'Group 2 At 35'],
    ['kontrlu al 35%', 'Group 2 At 35'],
    ['¿Me apagas los frontales, porfa?', 'Group 1 At 0'],
    ['frontales al setenta y cinco por ciento', 'Group 1 At 75'],
    ['frontales a un cuarto', 'Group 1 At 25'],
    ['frontales al sesenta por ciento', 'Group 1 At 60'],
    ['pasa escena', 'Go Executor 1'],
    ['detén escena', 'Off Executor 1'],
    ['salta al siguiente cue', 'Go Executor 1'],
    ['corta la escena', 'Off Executor 1'],
    ['frontales a oscuras', 'Group 1 At 0'],
    ['wash al tope', 'Group 4 At 100'],
  ];
  for (const [orden, sintaxis] of variantesFonéticas) {
    const resultado = TraductorLuces.interpretarOrden(orden);
    assert.equal(resultado.exito, true, `Debe reconocer: ${orden}`);
    assert.equal(resultado.sintaxisMA2, sintaxis, orden);
  }

  const ambiguo = TraductorLuces.interpretarOrden('frontales en roza');
  assert.equal(ambiguo.exito, false, 'No debe elegir entre colores fonéticamente ambiguos');
  assert.equal(ambiguo.comandosPayload.length, 0);

  const palabraCortaParecida = TraductorLuces.interpretarOrden('enciende la cama al 50%');
  assert.equal(palabraCortaParecida.exito, false, 'Una palabra corta no debe confundirse con "cara" / Frontales');
  assert.equal(palabraCortaParecida.comandosPayload.length, 0);

  const cuesContradictorios = TraductorLuces.interpretarOrden('salta a escena anterior');
  assert.equal(cuesContradictorios.exito, false, 'No debe resolver direcciones de cue contradictorias');
  assert.match(cuesContradictorios.mensajeError, /contradictoria/i);

  const parcial = TraductorLuces.interpretarOrden('frontales al');
  assert.equal(parcial.exito, false, 'Una transcripción cortada no debe producir una orden ejecutable');

  const compuestaConComa = TraductorLuces.interpretarOrden(
    'oye, pon frontales al 50%, porfa, contras en rojo'
  );
  assert.equal(compuestaConComa.exito, true);
  assert.deepEqual(compuestaConComa.sintaxisListaMA2, [
    'Group 1 At 50',
    'Group 2 At Preset 4.2',
  ]);

  const inyeccionConError = TraductorLuces.interpretarOrden('frentalez al 50%; shutdown');
  assert.equal(inyeccionConError.exito, false);
  assert.equal(inyeccionConError.comandosPayload.length, 0);

  console.log('  ✓ 10. Normalización, errores fonéticos y rechazo de ambigüedad: correcto');
}

// =========================================================================
// 11. Mejoras de cabina: Fade, cambio de Executor, Accesos Rápidos y Guardar
// =========================================================================
{
  TraductorLuces.restablecerCatalogoPorDefecto();

  // Fade en intensidad y en Ir a escena
  const fadeInt = TraductorLuces.interpretarOrden('frontales al 50% en 3 segundos');
  assert.equal(fadeInt.exito, true);
  assert.equal(fadeInt.sintaxisMA2, 'Group 1 At 50 Fade 3');
  assert.equal(fadeInt.comandoPayload.fadeSegundos, 3);

  const fadeApagar = TraductorLuces.interpretarOrden('apagar contraluz en 5 s');
  assert.equal(fadeApagar.exito, true);
  assert.equal(fadeApagar.sintaxisMA2, 'Group 2 At 0 Fade 5');
  assert.equal(fadeApagar.comandoPayload.fadeSegundos, 5);

  const fadeDecimal = TraductorLuces.interpretarOrden('encender laterales en 2.5 seg');
  assert.equal(fadeDecimal.exito, true);
  assert.equal(fadeDecimal.sintaxisMA2, 'Group 3 At 100 Fade 2.5');
  assert.equal(fadeDecimal.comandoPayload.fadeSegundos, 2.5);

  const fadeTodos = TraductorLuces.interpretarOrden('todos al 0% en 4 segundos');
  assert.equal(fadeTodos.exito, true);
  assert.equal(fadeTodos.sintaxisMA2, 'Group 1 thru 6 At 0 Fade 4');

  const fadeCue = TraductorLuces.interpretarOrden('ir a escena 2 en 3 segundos');
  assert.equal(fadeCue.exito, true);
  assert.equal(fadeCue.sintaxisMA2, 'Goto Cue 2 Executor 1 Fade 3');
  assert.equal(fadeCue.comandoPayload.fadeSegundos, 3);

  // "en 0 segundos" no debe agregar "Fade 0" a la vista previa ni al payload
  const fadeCeroInt = TraductorLuces.interpretarOrden('frontales al 50% en 0 segundos');
  assert.equal(fadeCeroInt.exito, true);
  assert.equal(fadeCeroInt.sintaxisMA2, 'Group 1 At 50');
  assert.equal(fadeCeroInt.comandoPayload.fadeSegundos, undefined);

  const fadeCeroCue = TraductorLuces.interpretarOrden('ir a escena 2 en 0 segundos');
  assert.equal(fadeCeroCue.exito, true);
  assert.equal(fadeCeroCue.sintaxisMA2, 'Goto Cue 2 Executor 1');
  assert.equal(fadeCeroCue.comandoPayload.fadeSegundos, undefined);

  // Rechazo de Fade inválido (> 60 o negativo o > 1 decimal)
  const fadeExcedido = TraductorLuces.interpretarOrden('frontales al 50% en 65 segundos');
  assert.equal(fadeExcedido.exito, false);
  assert.match(fadeExcedido.mensajeError, /0 y 60/i);

  const fadeNegativo = TraductorLuces.interpretarOrden('frontales al 50% en -2 segundos');
  assert.equal(fadeNegativo.exito, false);

  // Cambio de Executor activo (1–210)
  const cambiarExec = TraductorLuces.interpretarOrden('cambiar a executor 11');
  assert.equal(cambiarExec.exito, true);
  assert.equal(cambiarExec.nuevoExecutorActivo, 11);
  assert.equal(cambiarExec.comandosPayload.length, 0);

  const execInvalido = TraductorLuces.interpretarOrden('cambiar a executor 211');
  assert.equal(execInvalido.exito, false);
  assert.match(execInvalido.mensajeError, /1 y 210/i);

  const cueExecInvalido = TraductorLuces.interpretarOrden('siguiente en executor 250');
  assert.equal(cueExecInvalido.exito, false);
  assert.match(cueExecInvalido.mensajeError, /1 y 210/i);

  // Accesos Rápidos por nombre o alias (activar -> on, apagar -> off, default -> accion configurada)
  const accesoDefault = TraductorLuces.interpretarOrden('luz de sala');
  assert.equal(accesoDefault.exito, true);
  assert.equal(accesoDefault.sintaxisMA2, 'Toggle Executor 15');
  assert.equal(accesoDefault.comandoPayload.tipo, 'executor');
  assert.equal(accesoDefault.comandoPayload.accion, 'toggle');

  const accesoOn = TraductorLuces.interpretarOrden('activar luz de sala');
  assert.equal(accesoOn.exito, true);
  assert.equal(accesoOn.sintaxisMA2, 'Executor 15 At 100');
  assert.equal(accesoOn.comandoPayload.accion, 'on');

  const accesoOff = TraductorLuces.interpretarOrden('apagar luz de sala');
  assert.equal(accesoOff.exito, true);
  assert.equal(accesoOff.sintaxisMA2, 'Executor 15 At 0');
  assert.equal(accesoOff.comandoPayload.accion, 'off');

  const accesoAlias = TraductorLuces.interpretarOrden('lanzar aplausos');
  assert.equal(accesoAlias.exito, true);
  assert.equal(accesoAlias.sintaxisMA2, 'Toggle Executor 101');

  // Guardar escena (Store + ClearAll)
  const guardarConCue = TraductorLuces.interpretarOrden('guardar escena 3 en executor 11');
  assert.equal(guardarConCue.exito, true);
  assert.equal(guardarConCue.sintaxisMA2, 'Store Cue 3 Executor 11 /merge /noconfirm · ClearAll');
  assert.deepEqual(guardarConCue.comandoPayload, {
    accion: 'guardar',
    grupo: '11',
    executor: '11',
    valor: '',
    tipo: 'cue',
    cue: '3',
    liberarTrasGuardar: true,
  });

  const guardarSinCue = TraductorLuces.interpretarOrden('guardar escena');
  assert.equal(guardarSinCue.exito, true);
  assert.equal(guardarSinCue.sintaxisMA2, 'Store Executor 1 /noconfirm · ClearAll');
  assert.equal(guardarSinCue.comandoPayload.cue, undefined);

  console.log('  ✓ 11. Mejoras de cabina (Fade, Executor 1–210, Accesos Rápidos y Guardar): correcto');
}

console.log('\nTodos los casos de prueba de RF-03, RF-07 y catálogo dinámico pasaron exitosamente.');
