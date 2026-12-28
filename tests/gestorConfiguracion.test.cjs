const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  GestorConfiguracion,
  CONFIGURACION_SISTEMA_POR_DEFECTO,
} = require('../dist/servicios/GestorConfiguracion.js');
const { esConfiguracionSistemaValida } = require('../dist/interfaces/ComandoLuces.js');

console.log('Iniciando pruebas unitarias de GestorConfiguracion (RNF-03):');

const dirTemporal = fs.mkdtempSync(path.join(os.tmpdir(), 'ma2-config-test-'));

try {
  // 1. Si no existe destino ni plantilla, crea config.json por defecto en disco
  const rutaPorDefecto = path.join(dirTemporal, 'sin-plantilla', 'config.json');
  const gestorPorDefecto = new GestorConfiguracion(rutaPorDefecto);
  const configInicial = gestorPorDefecto.obtenerConfiguracion();

  assert.equal(fs.existsSync(rutaPorDefecto), true, 'Debe crear config.json en disco');
  assert.equal(configInicial.conexion.host, CONFIGURACION_SISTEMA_POR_DEFECTO.conexion.host);
  assert.equal(configInicial.conexion.puerto, 30000);
  assert.equal(configInicial.executorPorDefecto, 1);
  assert.equal(configInicial.grupos.length, 6);
  assert.equal(configInicial.colores.length, 9);
  assert.equal(configInicial.interfaz.tema, 'cabina');
  assert.equal(configInicial.interfaz.autoEjecutarVoz, false);

  // 2. Siembra desde plantilla del proyecto cuando el archivo destino aún no existe
  const rutaPlantilla = path.join(dirTemporal, 'plantilla-proyecto.json');
  const configPlantilla = {
    ...structuredClone(CONFIGURACION_SISTEMA_POR_DEFECTO),
    conexion: {
      host: '192.168.10.50',
      puerto: 30001,
      usuario: 'operador',
      contrasena: 'secreto',
    },
    executorPorDefecto: 5,
    interfaz: {
      tema: 'dia',
      autoEjecutarVoz: true,
    },
  };
  fs.writeFileSync(rutaPlantilla, JSON.stringify(configPlantilla, null, 2), 'utf8');

  const rutaDestinoSembrado = path.join(dirTemporal, 'userData', 'config.json');
  const gestorSembrado = new GestorConfiguracion(rutaDestinoSembrado, rutaPlantilla);
  const leidaDesdePlantilla = gestorSembrado.obtenerConfiguracion();

  assert.equal(fs.existsSync(rutaDestinoSembrado), true);
  assert.equal(leidaDesdePlantilla.conexion.host, '192.168.10.50');
  assert.equal(leidaDesdePlantilla.conexion.puerto, 30001);
  assert.equal(leidaDesdePlantilla.executorPorDefecto, 5);
  assert.equal(leidaDesdePlantilla.interfaz.tema, 'dia');
  assert.equal(leidaDesdePlantilla.interfaz.autoEjecutarVoz, true);

  // 3. Guardar y recargar configuración modificada
  const nuevaConfig = {
    ...structuredClone(leidaDesdePlantilla),
    conexion: {
      host: '10.0.0.12',
      puerto: 30000,
      usuario: 'iluminacion',
      contrasena: 'cabina',
    },
    executorPorDefecto: 12,
    interfaz: {
      tema: 'cabina',
      autoEjecutarVoz: false,
    },
    grupos: leidaDesdePlantilla.grupos.map((grupo) =>
      grupo.id === '1' ? { ...grupo, nombre: 'Proscenio', sinonimos: ['proscenio'] } : grupo
    ),
    colores: leidaDesdePlantilla.colores.map((color) =>
      color.id === 'rojo' ? { ...color, nombre: 'Rojo QA', preset: '4.12', hex: '#cc2233' } : color
    ),
  };
  const guardada = gestorSembrado.guardarConfiguracion(nuevaConfig);
  assert.equal(guardada.conexion.host, '10.0.0.12');
  assert.equal(guardada.executorPorDefecto, 12);

  const gestorRecargado = new GestorConfiguracion(rutaDestinoSembrado, rutaPlantilla);
  const recargada = gestorRecargado.obtenerConfiguracion();
  assert.equal(recargada.conexion.host, '10.0.0.12');
  assert.equal(recargada.conexion.usuario, 'iluminacion');
  assert.equal(recargada.executorPorDefecto, 12);
  assert.equal(recargada.interfaz.tema, 'cabina');
  assert.equal(recargada.grupos[0].nombre, 'Proscenio');
  assert.deepEqual(recargada.grupos[0].sinonimos, ['proscenio']);
  assert.equal(recargada.colores.find((color) => color.id === 'rojo').preset, '4.12');
  assert.equal(recargada.colores.find((color) => color.id === 'rojo').hex, '#cc2233');

  // 4. Rechazar configuración inválida (puerto fuera de rango, executor inválido, inyección)
  assert.equal(esConfiguracionSistemaValida(null), false);
  assert.throws(
    () =>
      gestorSembrado.guardarConfiguracion({
        ...structuredClone(nuevaConfig),
        conexion: { ...nuevaConfig.conexion, puerto: 70000 },
      }),
    /esquema válido/i
  );
  assert.throws(
    () =>
      gestorSembrado.guardarConfiguracion({
        ...structuredClone(nuevaConfig),
        executorPorDefecto: 0,
      }),
    /esquema válido/i
  );
  assert.throws(
    () =>
      gestorSembrado.guardarConfiguracion({
        ...structuredClone(nuevaConfig),
        conexion: { ...nuevaConfig.conexion, usuario: 'admin\r\nOff 1' },
      }),
    /esquema válido/i
  );
  assert.throws(
    () =>
      gestorSembrado.guardarConfiguracion({
        ...structuredClone(nuevaConfig),
        interfaz: { tema: 'neón', autoEjecutarVoz: false },
      }),
    /esquema válido/i
  );
  assert.throws(
    () => gestorSembrado.guardarConfiguracion({
      ...structuredClone(nuevaConfig),
      colores: nuevaConfig.colores.map((color) =>
        color.id === 'rojo' ? { ...color, hex: 'rojo' } : color
      ),
    }),
    /esquema válido/i
  );
  assert.throws(
    () => gestorSembrado.guardarConfiguracion({
      ...structuredClone(nuevaConfig),
      colores: nuevaConfig.colores.map((color) =>
        color.id === 'rojo' ? { ...color, preset: '5.1' } : color
      ),
    }),
    /esquema válido/i
  );

  // 5. Recuperación segura si config.json en disco está corrupto
  const rutaCorrupta = path.join(dirTemporal, 'corrupta', 'config.json');
  fs.mkdirSync(path.dirname(rutaCorrupta), { recursive: true });
  fs.writeFileSync(rutaCorrupta, '{ json roto !!!', 'utf8');
  const gestorCorrupto = new GestorConfiguracion(rutaCorrupta);
  const recuperada = gestorCorrupto.obtenerConfiguracion();
  assert.equal(recuperada.conexion.host, '127.0.0.1');
  assert.equal(recuperada.executorPorDefecto, 1);
  assert.equal(Array.isArray(recuperada.accesosRapidos), true);
  assert.equal(recuperada.accesosRapidos.length, 4);

  // 6. Persistencia, normalización y migración de accesosRapidos desde config.json antiguo
  const rutaVieja = path.join(dirTemporal, 'vieja', 'config.json');
  fs.mkdirSync(path.dirname(rutaVieja), { recursive: true });
  const configSinAccesos = structuredClone(CONFIGURACION_SISTEMA_POR_DEFECTO);
  delete configSinAccesos.accesosRapidos;
  fs.writeFileSync(rutaVieja, JSON.stringify(configSinAccesos, null, 2), 'utf8');

  const gestorMigracion = new GestorConfiguracion(rutaVieja);
  const migrada = gestorMigracion.obtenerConfiguracion();
  assert.equal(Array.isArray(migrada.accesosRapidos), true);
  assert.equal(migrada.accesosRapidos.length, 4);
  assert.equal(migrada.accesosRapidos[0].id, 'luz-sala');

  const conAccesosEditados = {
    ...structuredClone(migrada),
    accesosRapidos: [
      { id: 'sala', nombre: '  Sala Principal ', alias: ['Salón', 'SALON', 'luz sala'], executor: 25, accion: 'on' },
      { id: 'aplausos', nombre: 'Aplausos', alias: ['aplausos'], executor: 105, accion: 'go' },
    ],
  };
  const guardadaAccesos = gestorMigracion.guardarConfiguracion(conAccesosEditados);
  assert.equal(guardadaAccesos.accesosRapidos.length, 2);
  assert.equal(guardadaAccesos.accesosRapidos[0].nombre, 'Sala Principal');
  assert.deepEqual(guardadaAccesos.accesosRapidos[0].alias, ['salon', 'luz sala']);
  assert.equal(guardadaAccesos.accesosRapidos[0].executor, 25);
  assert.equal(guardadaAccesos.accesosRapidos[0].accion, 'on');

  const recargadaAccesos = new GestorConfiguracion(rutaVieja).obtenerConfiguracion();
  assert.equal(recargadaAccesos.accesosRapidos.length, 2);
  assert.equal(recargadaAccesos.accesosRapidos[1].executor, 105);

  // Rechaza accesosRapidos inválidos (executor > 210 o acción desconocida)
  assert.equal(
    esConfiguracionSistemaValida({
      ...structuredClone(migrada),
      accesosRapidos: [{ id: 'x', nombre: 'X', alias: ['x'], executor: 211, accion: 'toggle' }],
    }),
    false
  );
  assert.equal(
    esConfiguracionSistemaValida({
      ...structuredClone(migrada),
      accesosRapidos: [{ id: 'x', nombre: 'X', alias: ['x'], executor: 10, accion: 'borrar' }],
    }),
    false
  );

  console.log('Todos los casos de GestorConfiguracion (RNF-03) pasaron exitosamente.');
} finally {
  fs.rmSync(dirTemporal, { recursive: true, force: true });
}
