/**
 * Acciones soportadas desde el proceso de renderizado (Frontend) hacia la consola GrandMA2.
 */
export type TipoAccionLuz =
  | 'encender'
  | 'apagar'
  | 'ajustar'
  | 'color'
  | 'siguiente'
  | 'anterior'
  | 'ir_cue'
  | 'detener'
  | 'iniciar'
  | 'toggle'
  | 'on'
  | 'off'
  | 'go'
  | 'guardar'
  | 'seleccionar'
  | 'liberar';

/**
 * Tipos de parámetros controlables definidos en el acuerdo de interfaz IPC.
 */
export type TipoParametroLuz = 'intensidad' | 'color' | 'cue' | 'programador' | 'executor';

/**
 * Contrato de carga útil JSON enviado por el frontend mediante IPC.
 */
export interface ComandoLuces {
  readonly accion: TipoAccionLuz;
  readonly grupo: string;
  readonly valor: string;
  readonly tipo: TipoParametroLuz;
  readonly executor?: string;
  readonly fadeSegundos?: number;
  readonly cue?: string;
  readonly liberarTrasGuardar?: boolean;
}

/**
 * Estados posibles del ciclo de vida de la conexión TCP/Telnet con GrandMA2.
 */
export type EstadoConexionMA2 =
  | 'DESCONECTADO'
  | 'CONECTANDO'
  | 'CONECTADO'
  | 'AUTENTICADO'
  | 'RECONECTANDO'
  | 'ERROR';

/**
 * Respuesta estructurada que el proceso principal devuelve al frontend tras procesar un comando.
 */
export interface RespuestaComandoIPC {
  readonly exito: boolean;
  readonly comandoGenerado: string | null;
  readonly mensaje: string;
  readonly estadoConexion: EstadoConexionMA2;
  readonly marcaTiempo: string;
}

/**
 * Parámetros de configuración internos para el cliente Telnet de GrandMA2.
 */
export interface ConfiguracionTelnetMA2 {
  readonly host: string;
  readonly puerto: number;
  readonly usuario: string;
  readonly contrasena: string;
  readonly tiempoEsperaSocketMs: number;
  readonly retrasoBaseReconexionMs: number;
  readonly retrasoMaximoReconexionMs: number;
  readonly factorBackoff: number;
  readonly maximoComandosEnCola: number;
}

/**
 * Tema visual de la interfaz en cabina.
 */
export type TemaInterfaz = 'cabina' | 'dia';

/**
 * Sección de conexión persistida en config.json.
 */
export interface ConfiguracionConexionTelnet {
  readonly host: string;
  readonly puerto: number;
  readonly usuario: string;
  readonly contrasena: string;
}

/**
 * Definición editable de un grupo de luces en config.json.
 */
export interface ConfiguracionGrupoMA2 {
  readonly id: string;
  readonly nombre: string;
  readonly descripcion: string;
  readonly sinonimos: readonly string[];
}

/**
 * Definición editable de un preset cromático en config.json.
 */
export interface ConfiguracionColorMA2 {
  readonly id: string;
  readonly nombre: string;
  readonly preset: string;
  readonly hex: string;
  readonly sinonimos: readonly string[];
}

/**
 * Preferencias de interfaz y seguridad de voz en config.json.
 */
export interface ConfiguracionInterfazMA2 {
  readonly tema: TemaInterfaz;
  readonly autoEjecutarVoz: boolean;
}

export type PerfilSensibilidadVoz = 'cabina_silenciosa' | 'normal' | 'ambiente_ruidoso';

export interface ConfiguracionAudioVoz {
  readonly perfil: PerfilSensibilidadVoz;
  readonly ganancia: number;
  readonly dispositivoId: string | null;
}

export interface AccesoRapidoMA2 {
  readonly id: string;
  readonly nombre: string;
  readonly alias: readonly string[];
  readonly executor: number;
  readonly accion: 'toggle' | 'on' | 'off' | 'go';
}

/**
 * Estructura completa del archivo de configuración externa config.json (RNF-03).
 */
export interface ConfiguracionSistemaMA2 {
  readonly conexion: ConfiguracionConexionTelnet;
  readonly executorPorDefecto: number;
  readonly grupos: readonly ConfiguracionGrupoMA2[];
  readonly colores: readonly ConfiguracionColorMA2[];
  readonly interfaz: ConfiguracionInterfazMA2;
  readonly accesosRapidos?: readonly AccesoRapidoMA2[];
  readonly voz?: ConfiguracionAudioVoz;
}

/**
 * Respuesta devuelta al guardar configuración desde Ajustes vía IPC.
 */
export interface RespuestaGuardarConfigIPC {
  readonly exito: boolean;
  readonly configuracion: ConfiguracionSistemaMA2;
  readonly mensaje: string;
}

/**
 * Resultado de transcripción local devuelto por el servicio de voz offline (RF-06).
 */
export interface ResultadoTranscripcionVoz {
  readonly exito: boolean;
  readonly texto: string;
  readonly mensaje: string;
  readonly duracionMs: number;
  readonly estadoModelo?: 'LISTO' | 'DESCARGANDO' | 'ERROR';
}

const ACCIONES_INTENSIDAD: ReadonlySet<string> = new Set<TipoAccionLuz>([
  'encender',
  'apagar',
  'ajustar',
]);

const ACCIONES_CUE: ReadonlySet<string> = new Set<TipoAccionLuz>([
  'siguiente',
  'anterior',
  'ir_cue',
  'detener',
  'guardar',
]);

const TIPOS_PARAMETRO_PERMITIDOS: ReadonlySet<string> = new Set<TipoParametroLuz>([
  'intensidad',
  'color',
  'cue',
  'programador',
  'executor',
]);

const EXPRESION_GRUPO_MA2 = /^\d+(?:\s*(?:thru|\+|-)\s*\d+)*$/i;
const EXPRESION_VALOR_NUMERICO = /^\d+(?:\.\d+)?$/;
const EXPRESION_PRESET_COLOR_MA2 = /^(?:4\.)?[1-9]\d?$/;
const EXPRESION_EXECUTOR_VALIDO = /^[1-9]\d{0,2}$/;
const EXPRESION_CUE_VALIDO = /^\d+(?:\.\d{1,3})?$/;
const EXPRESION_CONTROL_TELNET = /[\r\n;\0\x01-\x1f]/;
const EXPRESION_HEX_VALIDO = /^#[0-9a-f]{6}$/i;

/**
 * Type Guard que verifica si un valor desconocido corresponde a un objeto plano no nulo.
 */
export function esObjetoNoNulo(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

/**
 * Type Guard que valida si el valor recibido corresponde a un tipo de parámetro soportado.
 */
export function esTipoParametroLuzValido(valor: unknown): valor is TipoParametroLuz {
  return typeof valor === 'string' && TIPOS_PARAMETRO_PERMITIDOS.has(valor);
}

function esGrupoMA2Valido(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }

  const grupoLimpio = valor.trim();
  return grupoLimpio.length > 0 && EXPRESION_GRUPO_MA2.test(grupoLimpio);
}

function esGrupoSeleccionMA2Valido(valor: unknown): valor is string {
  if (typeof valor !== 'string' || EXPRESION_CONTROL_TELNET.test(valor)) {
    return false;
  }

  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (/^[1-6]$/.test(limpio)) {
    return true;
  }

  const rango = /^([1-6])\s+thru\s+([1-6])$/i.exec(limpio);
  if (rango !== null) {
    return Number(rango[1]) <= Number(rango[2]);
  }

  if (/^[1-6](?:\s*\+\s*[1-6])+$/.test(limpio)) {
    const partes = limpio.split(/\s*\+\s*/);
    return new Set(partes).size === partes.length;
  }

  return false;
}

function esValorIntensidadValido(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }

  const valorLimpio = valor.trim();
  if (!EXPRESION_VALOR_NUMERICO.test(valorLimpio)) {
    return false;
  }

  const numero = Number(valorLimpio);
  return Number.isFinite(numero) && numero >= 0 && numero <= 100;
}

function esValorPresetColorValido(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }

  const presetLimpio = valor.trim();
  return EXPRESION_PRESET_COLOR_MA2.test(presetLimpio);
}

function esExecutorValido(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }
  const limpio = valor.trim();
  const numero = Number(limpio);
  return EXPRESION_EXECUTOR_VALIDO.test(limpio) && Number.isInteger(numero) && numero >= 1 && numero <= 210;
}

function esFadeValido(valor: unknown): boolean {
  return (
    typeof valor === 'number' &&
    Number.isFinite(valor) &&
    valor >= 0 &&
    valor <= 60 &&
    Math.abs(valor * 10 - Math.round(valor * 10)) <= 0.000001
  );
}

function esNumeroCueValido(valor: unknown): valor is string {
  if (typeof valor !== 'string') {
    return false;
  }
  const limpio = valor.trim();
  if (!EXPRESION_CUE_VALIDO.test(limpio)) {
    return false;
  }
  const numero = Number(limpio);
  return Number.isFinite(numero) && numero > 0;
}

/**
 * Type Guard principal para validar en tiempo de ejecución los payloads recibidos desde ipcMain.
 */
export function esComandoLucesValido(cargaUtil: unknown): cargaUtil is ComandoLuces {
  if (!esObjetoNoNulo(cargaUtil)) {
    return false;
  }

  const accion = cargaUtil['accion'];
  const grupo = cargaUtil['grupo'];
  const valor = cargaUtil['valor'];
  const tipo = cargaUtil['tipo'];
  const executor = cargaUtil['executor'];
  const fade = cargaUtil['fadeSegundos'];

  if (typeof accion !== 'string' || !esTipoParametroLuzValido(tipo)) {
    return false;
  }

  if (tipo === 'intensidad') {
    return (
      ACCIONES_INTENSIDAD.has(accion) &&
      esGrupoMA2Valido(grupo) &&
      esValorIntensidadValido(valor) &&
      (fade === undefined || esFadeValido(fade))
    );
  }

  if (tipo === 'color') {
    return (
      accion === 'color' &&
      esGrupoMA2Valido(grupo) &&
      esValorPresetColorValido(valor)
    );
  }

  if (tipo === 'programador') {
    if (
      typeof valor !== 'string' ||
      EXPRESION_CONTROL_TELNET.test(valor) ||
      (executor !== undefined &&
        (typeof executor !== 'string' || EXPRESION_CONTROL_TELNET.test(executor)))
    ) {
      return false;
    }

    if (accion === 'seleccionar') {
      return esGrupoSeleccionMA2Valido(grupo) && valor.trim() === '';
    }

    if (accion === 'liberar') {
      return (
        typeof grupo === 'string' &&
        !EXPRESION_CONTROL_TELNET.test(grupo) &&
        grupo.trim() === '' &&
        valor.trim() === ''
      );
    }

    return false;
  }

  if (tipo === 'executor') {
    const candidato = executor !== undefined ? executor : grupo;
    return (
      esExecutorValido(candidato) &&
      (accion === 'toggle' || accion === 'on' || accion === 'off' || accion === 'go')
    );
  }

  // Validación estricta para tipo === 'cue' (RF-07)
  if (
    !ACCIONES_CUE.has(accion) ||
    typeof valor !== 'string' ||
    EXPRESION_CONTROL_TELNET.test(valor) ||
    (fade !== undefined && !esFadeValido(fade))
  ) {
    return false;
  }

  const executorCandidato = executor !== undefined ? executor : grupo;
  if (!esExecutorValido(executorCandidato)) {
    return false;
  }

  if (accion === 'ir_cue') {
    return esNumeroCueValido(valor);
  }

  if (accion === 'guardar') {
    const cue = cargaUtil['cue'];
    const liberarTrasGuardar = cargaUtil['liberarTrasGuardar'];
    const cueValido =
      cue === undefined ||
      (typeof cue === 'string' && !EXPRESION_CONTROL_TELNET.test(cue) && esNumeroCueValido(cue));
    const liberarValido =
      liberarTrasGuardar === undefined || typeof liberarTrasGuardar === 'boolean';
    return cueValido && liberarValido;
  }

  return true;
}

function esCadenaSeguraNoVacia(valor: unknown): valor is string {
  return (
    typeof valor === 'string' &&
    valor.trim().length > 0 &&
    !EXPRESION_CONTROL_TELNET.test(valor)
  );
}

function esListaSinonimosValida(valor: unknown): valor is readonly string[] {
  return (
    Array.isArray(valor) &&
    valor.length > 0 &&
    valor.every((item) => esCadenaSeguraNoVacia(item))
  );
}

function esGrupoConfigValido(valor: unknown): valor is ConfiguracionGrupoMA2 {
  if (!esObjetoNoNulo(valor)) {
    return false;
  }
  return (
    esCadenaSeguraNoVacia(valor['id']) &&
    /^[1-9]\d{0,2}$/.test(valor['id'].trim()) &&
    esCadenaSeguraNoVacia(valor['nombre']) &&
    typeof valor['descripcion'] === 'string' &&
    !EXPRESION_CONTROL_TELNET.test(valor['descripcion']) &&
    esListaSinonimosValida(valor['sinonimos'])
  );
}

function esColorConfigValido(valor: unknown): valor is ConfiguracionColorMA2 {
  if (!esObjetoNoNulo(valor)) {
    return false;
  }
  return (
    esCadenaSeguraNoVacia(valor['id']) &&
    esCadenaSeguraNoVacia(valor['nombre']) &&
    esValorPresetColorValido(valor['preset']) &&
    typeof valor['hex'] === 'string' &&
    EXPRESION_HEX_VALIDO.test(valor['hex'].trim()) &&
    esListaSinonimosValida(valor['sinonimos'])
  );
}

function esAccesoRapidoConfigValido(valor: unknown): valor is AccesoRapidoMA2 {
  if (!esObjetoNoNulo(valor)) {
    return false;
  }
  const executor = valor['executor'];
  const accion = valor['accion'];
  return (
    esCadenaSeguraNoVacia(valor['id']) &&
    esCadenaSeguraNoVacia(valor['nombre']) &&
    esListaSinonimosValida(valor['alias']) &&
    typeof executor === 'number' &&
    Number.isInteger(executor) &&
    executor >= 1 &&
    executor <= 210 &&
    (accion === 'toggle' || accion === 'on' || accion === 'off' || accion === 'go')
  );
}

/**
 * Type Guard estricto para validar el esquema completo de config.json.
 */
export function esConfiguracionSistemaValida(valor: unknown): valor is ConfiguracionSistemaMA2 {
  if (!esObjetoNoNulo(valor)) {
    return false;
  }

  const conexion = valor['conexion'];
  const executor = valor['executorPorDefecto'];
  const grupos = valor['grupos'];
  const colores = valor['colores'];
  const interfaz = valor['interfaz'];
  const accesosRapidos = valor['accesosRapidos'];
  const voz = valor['voz'];

  if (!esObjetoNoNulo(conexion) || !esObjetoNoNulo(interfaz)) {
    return false;
  }

  const puerto = conexion['puerto'];
  const conexionValida =
    esCadenaSeguraNoVacia(conexion['host']) &&
    typeof puerto === 'number' &&
    Number.isInteger(puerto) &&
    puerto >= 1 &&
    puerto <= 65535 &&
    esCadenaSeguraNoVacia(conexion['usuario']) &&
    esCadenaSeguraNoVacia(conexion['contrasena']);

  const executorValido =
    typeof executor === 'number' &&
    Number.isInteger(executor) &&
    executor >= 1 &&
    executor <= 210;

  const gruposValidos =
    Array.isArray(grupos) && grupos.length > 0 && grupos.every(esGrupoConfigValido);

  const coloresValidos =
    Array.isArray(colores) && colores.length > 0 && colores.every(esColorConfigValido);

  const tema = interfaz['tema'];
  const autoEjecutarVoz = interfaz['autoEjecutarVoz'];
  const interfazValida =
    (tema === 'cabina' || tema === 'dia') && typeof autoEjecutarVoz === 'boolean';

  const accesosValidos =
    accesosRapidos === undefined ||
    (Array.isArray(accesosRapidos) &&
      accesosRapidos.length >= 1 &&
      accesosRapidos.length <= 4 &&
      accesosRapidos.every(esAccesoRapidoConfigValido));
  const vozValida =
    voz === undefined ||
    (esObjetoNoNulo(voz) &&
      (voz['perfil'] === 'cabina_silenciosa' ||
        voz['perfil'] === 'normal' ||
        voz['perfil'] === 'ambiente_ruidoso') &&
      typeof voz['ganancia'] === 'number' &&
      Number.isFinite(voz['ganancia']) &&
      voz['ganancia'] >= 0.25 &&
      voz['ganancia'] <= 4 &&
      (voz['dispositivoId'] === null || typeof voz['dispositivoId'] === 'string'));

  return (
    conexionValida &&
    executorValido &&
    gruposValidos &&
    coloresValidos &&
    interfazValida &&
    accesosValidos &&
    vozValida
  );
}
