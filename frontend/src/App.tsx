import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { BarraComandosConsola, type EstadoVozCabina } from './componentes/BarraComandosConsola';
import { BarraSuperiorConsola, type InfoEstadoConexionUI } from './componentes/BarraSuperiorConsola';
import {
  ColumnaDerechaConsola,
  type NivelLogCabina,
  type RegistroLogCabina,
} from './componentes/ColumnaDerechaConsola';
import { GrillaCanalesGrupo } from './componentes/GrillaCanalesGrupo';
import { ModalAjustes } from './componentes/ModalAjustes';
import { ManualCabina } from './componentes/ManualCabina';
import { PanelControlSeleccion } from './componentes/PanelControlSeleccion';
import {
  CATALOGO_COLORES,
  CATALOGO_GRUPOS,
  TraductorLuces,
  type DefinicionColorMA2,
  type ResultadoInterpretacion,
} from './diccionario/TraductorLuces';
import {
  bloqueoDeSeguridad,
  bloqueoDeSeguridadCompuesto,
} from './seguridadComandos';
import { GrabadoraVozCabina } from './servicios/capturaAudio';
import {
  actualizarEstadoEscena,
  capturarInstantaneaAfectados,
  construirComandoLiberarProgramador,
  construirComandoSeleccionGrupos,
  construirComandosColorSeleccion,
  construirComandosIntensidadSeleccion,
  construirComandosRestauracion,
  esSeleccionCompleta,
  expandirIdsGrupo,
  formatearResumenSeleccion,
  registrarPasoDeshacer,
  restablecerEstadoManualGrupos,
  type EstadoEscenaCabina,
  type InstantaneaGrupo,
  type PasoDeshacer,
} from './servicios/operacionesCabina';
import type {
  ComandoLuces,
  ConfiguracionSistemaMA2,
  EstadoConexionMA2,
  RespuestaComandoIPC,
} from './tipos/ipc';

interface AvisoCritico {
  readonly id: string;
  readonly nivel: NivelLogCabina;
  readonly mensaje: string;
  readonly duracionMs: number;
}

type MenuContextual =
  | { readonly tipo: 'grupo'; readonly x: number; readonly y: number; readonly idGrupo: string }
  | { readonly tipo: 'log'; readonly x: number; readonly y: number; readonly idLog: string };

interface OpcionesDespacho {
  readonly textoOriginal?: string | null;
  readonly colorOpcional?: DefinicionColorMA2;
  readonly registrarDeshacer?: boolean;
  readonly esBlackout?: boolean;
}

const CONFIGURACION_POR_DEFECTO_UI: ConfiguracionSistemaMA2 = {
  conexion: {
    host: '127.0.0.1',
    puerto: 30000,
    usuario: 'administrator',
    contrasena: 'admin',
  },
  executorPorDefecto: 1,
  grupos: CATALOGO_GRUPOS,
  colores: CATALOGO_COLORES,
  interfaz: {
    tema: 'cabina',
    autoEjecutarVoz: false,
  },
  accesosRapidos: [
    { id: 'luz-sala', nombre: 'Luz de sala', alias: ['luz de sala'], executor: 15, accion: 'toggle' },
    { id: 'trabajo', nombre: 'Trabajo', alias: ['trabajo', 'luces de trabajo'], executor: 14, accion: 'toggle' },
    { id: 'aplausos', nombre: 'Aplausos', alias: ['aplausos'], executor: 101, accion: 'toggle' },
    { id: 'oscuro', nombre: 'Oscuro', alias: ['oscuro'], executor: 102, accion: 'go' },
  ],
  voz: {
    perfil: 'cabina_silenciosa',
    ganancia: 1.8,
    dispositivoId: null,
  },
};

const EJEMPLOS_RAPIDOS = [
  'Frontales al 50%',
  'Contraluz en azul',
  'Frontales 100% y contras 0%',
] as const;

function etiquetaEstadoConexion(
  estado: EstadoConexionMA2 | 'SIN_PUENTE_WEB',
  host: string,
  puerto: number
): InfoEstadoConexionUI {
  switch (estado) {
    case 'AUTENTICADO':
      return {
        texto: 'Conectado',
        variante: 'exito',
        detalle: `Sesión Telnet autenticada en GrandMA2 (${host}:${puerto})`,
      };
    case 'CONECTADO':
      return {
        texto: 'Autenticando...',
        variante: 'ambar',
        detalle: `Socket TCP conectado a ${host}:${puerto}, autenticando sesión...`,
      };
    case 'CONECTANDO':
      return {
        texto: 'Conectando...',
        variante: 'ambar',
        detalle: `Conectando con GrandMA2 en ${host}:${puerto}...`,
      };
    case 'RECONECTANDO':
      return {
        texto: 'Reconectando...',
        variante: 'ambar',
        detalle: `Reintentando conexión con GrandMA2 (${host}:${puerto})...`,
      };
    case 'SIN_PUENTE_WEB':
      return {
        texto: 'Vista navegador',
        variante: 'error',
        detalle: 'Vista abierta fuera de Electron (usa la ventana de Electron para conectar Telnet)',
      };
    case 'ERROR':
    case 'DESCONECTADO':
      return {
        texto: 'Sin conexión',
        variante: 'error',
        detalle: `Sin conexión Telnet con GrandMA2 (${host}:${puerto})`,
      };
  }
}

function horaActual(): string {
  return new Intl.DateTimeFormat('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
}

function crearId(prefijo: string): string {
  return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function crearMapaGruposDesdeConfig(
  config: ConfiguracionSistemaMA2,
  actual?: Readonly<Record<string, InstantaneaGrupo>>
): Record<string, InstantaneaGrupo> {
  const mapa: Record<string, InstantaneaGrupo> = {};
  for (const g of config.grupos) {
    const previo = actual?.[g.id];
    const presetPrevio = previo?.colorPreset ?? null;
    const colorActualizado =
      presetPrevio !== null
        ? config.colores.find((color) => color.preset === presetPrevio)
        : undefined;

    mapa[g.id] = {
      id: g.id,
      nombre: g.nombre,
      intensidad: previo?.intensidad ?? 0,
      colorNombre: colorActualizado?.nombre ?? null,
      colorHex: colorActualizado?.hex ?? null,
      colorPreset: colorActualizado?.preset ?? null,
    };
  }
  return mapa;
}

function posicionarMenu(x: number, y: number): { left: number; top: number } {
  return {
    left: Math.min(x, Math.max(12, window.innerWidth - 228)),
    top: Math.min(y, Math.max(12, window.innerHeight - 420)),
  };
}

function construirSintaxisDesdePayload(payload: ComandoLuces): string {
  const sufijoFade =
    payload.fadeSegundos !== undefined && payload.fadeSegundos > 0
      ? ` Fade ${payload.fadeSegundos}`
      : '';

  if (payload.tipo === 'executor') {
    const exec = payload.executor ?? payload.grupo;
    const numero = Number(exec);
    if (Number.isFinite(numero) && numero >= 1 && numero <= 90) {
      if (payload.accion === 'on') return `Executor ${exec} At 100`;
      if (payload.accion === 'off') return `Executor ${exec} At 0`;
      if (payload.accion === 'go') return `Go Executor ${exec}`;
      return `Toggle Executor ${exec}`;
    }
    const verbo =
      payload.accion === 'on'
        ? 'On'
        : payload.accion === 'off'
          ? 'Off'
          : payload.accion === 'go'
            ? 'Go'
            : 'Toggle';
    return `${verbo} Executor ${exec}`;
  }

  if (payload.tipo === 'cue') {
    const exec = payload.executor ?? payload.grupo;
    switch (payload.accion) {
      case 'siguiente':
        return `Go Executor ${exec}`;
      case 'anterior':
        return `GoBack Executor ${exec}`;
      case 'detener':
        return `Off Executor ${exec}`;
      case 'ir_cue':
        return `Goto Cue ${payload.valor} Executor ${exec}${sufijoFade}`;
      case 'guardar': {
        const tieneCue = payload.cue !== undefined && payload.cue.trim().length > 0;
        const base = tieneCue
          ? `Store Cue ${payload.cue?.trim()} Executor ${exec} /merge /noconfirm`
          : `Store Executor ${exec} /noconfirm`;
        return payload.liberarTrasGuardar === true ? `${base} · ClearAll` : base;
      }
      default:
        return `Go Executor ${exec}`;
    }
  }

  if (payload.tipo === 'programador') {
    return payload.accion === 'liberar'
      ? 'ClearAll'
      : `ClearSelection ; Group ${payload.grupo}`;
  }

  if (payload.tipo === 'color') {
    const preset = payload.valor.includes('.') ? payload.valor : `4.${payload.valor}`;
    return `Group ${payload.grupo} At Preset ${preset}`;
  }
  const nivel = payload.accion === 'apagar' ? '0' : payload.valor;
  return `Group ${payload.grupo} At ${nivel}${sufijoFade}`;
}

export default function App() {
  const esElectron = typeof window !== 'undefined' && window.api !== undefined;

  const [configuracion, setConfiguracion] = useState<ConfiguracionSistemaMA2>(
    CONFIGURACION_POR_DEFECTO_UI
  );
  const [executorActivo, setExecutorActivo] = useState<number>(
    CONFIGURACION_POR_DEFECTO_UI.executorPorDefecto
  );
  const [modalAjustesAbierto, setModalAjustesAbierto] = useState<boolean>(false);
  const [confirmandoLiberar, setConfirmandoLiberar] = useState<boolean>(false);
  const [estadoEscena, setEstadoEscena] = useState<EstadoEscenaCabina>({
    estado: 'inactiva',
    cue: null,
  });
  const [accesosRapidosActivos, setAccesosRapidosActivos] = useState<Readonly<Record<string, boolean>>>({});
  const [guardandoAjustes, setGuardandoAjustes] = useState<boolean>(false);

  const [orden, setOrden] = useState<string>('');
  const [cueNumeroInput, setCueNumeroInput] = useState<string>('1');
  const [grupos, setGrupos] = useState<Record<string, InstantaneaGrupo>>(() =>
    crearMapaGruposDesdeConfig(CONFIGURACION_POR_DEFECTO_UI)
  );
  const [gruposSeleccionados, setGruposSeleccionados] = useState<readonly string[]>(['1']);
  const [valorSlider, setValorSlider] = useState<number>(0);
  const [estadoConexion, setEstadoConexion] = useState<EstadoConexionMA2 | 'SIN_PUENTE_WEB'>(
    esElectron ? 'CONECTANDO' : 'SIN_PUENTE_WEB'
  );
  const [sincronizando, setSincronizando] = useState<boolean>(false);
  const [enviandoTexto, setEnviandoTexto] = useState<boolean>(false);
  const [logs, setLogs] = useState<RegistroLogCabina[]>([]);
  const [avisoActivo, setAvisoActivo] = useState<AvisoCritico | null>(null);
  const [menu, setMenu] = useState<MenuContextual | null>(null);
  const [confirmandoBlackout, setConfirmandoBlackout] = useState<boolean>(false);
  const [pilaDeshacer, setPilaDeshacer] = useState<readonly PasoDeshacer[]>([]);
  const [historialOrdenes, setHistorialOrdenes] = useState<readonly string[]>([]);
  const [indiceHistorial, setIndiceHistorial] = useState<number>(-1);
  const [borradorTemporal, setBorradorTemporal] = useState<string>('');
  const [sugerenciasOcultas, setSugerenciasOcultas] = useState<boolean>(false);
  const [indiceSugerencia, setIndiceSugerencia] = useState<number>(0);

  const [estadoVoz, setEstadoVoz] = useState<EstadoVozCabina>('inactivo');
  const [nivelVoz, setNivelVoz] = useState<number>(0);
  const [progresoVoz, setProgresoVoz] = useState<string | null>(null);
  const [errorVozReciente, setErrorVozReciente] = useState<string | null>(null);
  const [atajosAbiertos, setAtajosAbiertos] = useState<boolean>(false);
  const [manualAbierto, setManualAbierto] = useState<boolean>(false);

  const gruposRef = useRef<Record<string, InstantaneaGrupo>>(grupos);
  gruposRef.current = grupos;

  const configuracionRef = useRef<ConfiguracionSistemaMA2>(configuracion);
  configuracionRef.current = configuracion;

  const estadoConexionRef = useRef<EstadoConexionMA2 | 'SIN_PUENTE_WEB'>(estadoConexion);
  estadoConexionRef.current = estadoConexion;

  const grabadoraRef = useRef<GrabadoraVozCabina | null>(null);
  const inicioPresionMicRef = useRef<number | null>(null);
  const estadoVozRef = useRef<EstadoVozCabina>(estadoVoz);
  estadoVozRef.current = estadoVoz;

  const timerAvisoRef = useRef<number | null>(null);
  const restanteAvisoMsRef = useRef<number>(0);
  const inicioTimerAvisoRef = useRef<number>(0);
  const timerBlackoutRef = useRef<number | null>(null);
  const timerLiberarRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const atajosRef = useRef<HTMLDivElement | null>(null);
  const ultimoSliderConfirmadoRef = useRef<{ clave: string; valor: number; instante: number } | null>(null);
  const enviandoRef = useRef(false);
  const ultimoIntentoRef = useRef<{ clave: string; instante: number } | null>(null);

  const catalogoGruposActual = configuracion.grupos;
  const catalogoColoresActual = configuracion.colores;

  const interpretacion = useMemo<ResultadoInterpretacion | null>(() => {
    if (orden.trim().length === 0) {
      return null;
    }
    const resultado = TraductorLuces.interpretarOrden(orden);
    if (resultado.exito && resultado.comandosPayload.length > 0) {
      const bloqueo = bloqueoDeSeguridadCompuesto(
        resultado.comandosPayload,
        resultado.textoOriginal
      );
      if (bloqueo !== null) {
        return {
          ...resultado,
          exito: false,
          comandoPayload: null,
          comandosPayload: [],
          sintaxisMA2: null,
          sintaxisListaMA2: [],
          resumenesComandos: [],
          mensajeError: bloqueo,
        };
      }
    }
    return resultado;
  }, [orden, configuracion]);

  const sugerenciasActivas = useMemo<readonly string[]>(() => {
    if (sugerenciasOcultas || orden.trim().length === 0) {
      return [];
    }
    return TraductorLuces.generarSugerencias(orden, 3);
  }, [orden, sugerenciasOcultas, configuracion]);
  const correccionesActivas = useMemo<readonly { texto: string; vistaPrevia: string }[]>(() => {
    if (sugerenciasOcultas || interpretacion === null || interpretacion.exito || orden.trim().length < 3) return [];
    return TraductorLuces.generarCorrecciones(orden, 3);
  }, [orden, interpretacion, sugerenciasOcultas]);

  const resumenSeleccion = useMemo(
    () => formatearResumenSeleccion(gruposSeleccionados, catalogoGruposActual),
    [gruposSeleccionados, catalogoGruposActual]
  );

  const todosSeleccionados = useMemo(
    () => esSeleccionCompleta(gruposSeleccionados, catalogoGruposActual.length),
    [gruposSeleccionados, catalogoGruposActual.length]
  );

  const colorActivoSeleccion = useMemo(() => {
    if (gruposSeleccionados.length === 0) {
      return { preset: null as string | null, nombre: null as string | null, hex: null as string | null };
    }
    const primero = grupos[gruposSeleccionados[0]];
    if (primero === undefined || primero.colorPreset === null) {
      return { preset: null, nombre: null, hex: null };
    }
    const todosComparten = gruposSeleccionados.every(
      (id) => grupos[id]?.colorPreset === primero.colorPreset
    );
    if (!todosComparten) {
      return { preset: null, nombre: 'Mixto', hex: null };
    }
    return {
      preset: primero.colorPreset,
      nombre: primero.colorNombre,
      hex: primero.colorHex,
    };
  }, [grupos, gruposSeleccionados]);

  const aplicarConfiguracionEnMemoria = useCallback((config: ConfiguracionSistemaMA2) => {
    setConfiguracion(config);
    setExecutorActivo((actual) => (actual >= 1 && actual <= 210 ? actual : config.executorPorDefecto));
    TraductorLuces.configurarCatalogoDinamico({
      grupos: config.grupos,
      colores: config.colores,
      accesosRapidos: config.accesosRapidos,
      executorPorDefecto: config.executorPorDefecto,
    });
    setGrupos((prev) => crearMapaGruposDesdeConfig(config, prev));
  }, []);

  const sincronizarSeleccionConsola = useCallback(async (ids: readonly string[]) => {
    if (window.api === undefined || estadoConexionRef.current !== 'AUTENTICADO') {
      return;
    }

    const comando = construirComandoSeleccionGrupos(ids, configuracionRef.current.grupos.length);
    if (comando === null || bloqueoDeSeguridad(comando) !== null) {
      return;
    }

    try {
      const respuesta = await window.api.enviarComandoLuces(comando);
      setEstadoConexion(respuesta.estadoConexion);
    } catch {
      // Sincronización silenciosa de selección: no ensucia Actividad ni muestra banners
    }
  }, []);

  const seleccionarGrupos = useCallback(
    (nuevosIds: readonly string[]) => {
      setGruposSeleccionados(nuevosIds);
      const idReferencia = nuevosIds[0];
      if (idReferencia !== undefined && gruposRef.current[idReferencia] !== undefined) {
        setValorSlider(gruposRef.current[idReferencia].intensidad);
      }
      void sincronizarSeleccionConsola(nuevosIds);
    },
    [sincronizarSeleccionConsola]
  );

  const sincronizarSliderConSeleccion = useCallback(() => {
    const idReferencia = gruposSeleccionados[0];
    if (idReferencia !== undefined && gruposRef.current[idReferencia] !== undefined) {
      setValorSlider(gruposRef.current[idReferencia].intensidad);
    }
  }, [gruposSeleccionados]);

  const cerrarAviso = useCallback(() => {
    if (timerAvisoRef.current !== null) {
      window.clearTimeout(timerAvisoRef.current);
      timerAvisoRef.current = null;
    }
    restanteAvisoMsRef.current = 0;
    setAvisoActivo(null);
  }, []);

  const lanzarAviso = useCallback((nivel: NivelLogCabina, mensaje: string) => {
    if (timerAvisoRef.current !== null) {
      window.clearTimeout(timerAvisoRef.current);
      timerAvisoRef.current = null;
    }
    const duracionMs = nivel === 'exito' || nivel === 'info' ? 2800 : 4500;
    const id = crearId('aviso');
    restanteAvisoMsRef.current = duracionMs;
    inicioTimerAvisoRef.current = Date.now();
    setAvisoActivo({ id, nivel, mensaje, duracionMs });
    timerAvisoRef.current = window.setTimeout(() => {
      timerAvisoRef.current = null;
      setAvisoActivo((actual) => (actual?.id === id ? null : actual));
    }, duracionMs);
  }, []);

  const pausarAviso = useCallback(() => {
    if (timerAvisoRef.current === null) {
      return;
    }
    window.clearTimeout(timerAvisoRef.current);
    timerAvisoRef.current = null;
    const transcurrido = Date.now() - inicioTimerAvisoRef.current;
    restanteAvisoMsRef.current = Math.max(400, restanteAvisoMsRef.current - transcurrido);
  }, []);

  const reanudarAviso = useCallback(() => {
    if (avisoActivo === null || timerAvisoRef.current !== null) {
      return;
    }
    const { id } = avisoActivo;
    const restante = Math.max(400, restanteAvisoMsRef.current);
    inicioTimerAvisoRef.current = Date.now();
    timerAvisoRef.current = window.setTimeout(() => {
      timerAvisoRef.current = null;
      setAvisoActivo((actual) => (actual?.id === id ? null : actual));
    }, restante);
  }, [avisoActivo]);

  const registrarLog = useCallback((item: Omit<RegistroLogCabina, 'id' | 'hora'>) => {
    setLogs((prev) => [{ ...item, id: crearId('log'), hora: horaActual() }, ...prev.slice(0, 29)]);
  }, []);

  const sincronizar = useCallback(
    async (notificar = false) => {
      setSincronizando(true);
      try {
        if (window.api !== undefined) {
          const [estado, configPersistida] = await Promise.all([
            window.api.obtenerEstadoConexion(),
            window.api.obtenerConfiguracion(),
          ]);
          setEstadoConexion(estado);
          if (configPersistida !== null && configPersistida !== undefined) {
            aplicarConfiguracionEnMemoria(configPersistida);
          }
          if (notificar && (estado === 'ERROR' || estado === 'DESCONECTADO')) {
            lanzarAviso('error', 'Sin conexión Telnet con GrandMA2');
          }
        } else {
          setEstadoConexion('SIN_PUENTE_WEB');
        }
      } catch {
        if (notificar) {
          lanzarAviso('error', 'No se pudo reconectar con la consola');
        }
      } finally {
        setSincronizando(false);
      }
    },
    [aplicarConfiguracionEnMemoria, lanzarAviso]
  );

  useEffect(() => {
    void sincronizar(false);
    if (window.api === undefined) {
      return undefined;
    }
    const desuscribirEstado = window.api.suscribirEstadoConexion((nuevoEstado) => {
      setEstadoConexion(nuevoEstado);
    });
    const desuscribirProgresoVoz =
      typeof window.api.suscribirProgresoVoz === 'function'
        ? window.api.suscribirProgresoVoz((mensaje) => {
            setProgresoVoz(mensaje);
          })
        : () => {};
    return () => {
      desuscribirEstado();
      desuscribirProgresoVoz();
    };
  }, [sincronizar]);

  useEffect(() => {
    if (menu === null) {
      return undefined;
    }
    const cerrar = () => setMenu(null);
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar();
    };
    window.addEventListener('click', cerrar);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('click', cerrar);
      window.removeEventListener('keydown', escape);
    };
  }, [menu]);

  useEffect(() => {
    if (!atajosAbiertos) {
      return undefined;
    }
    const cerrarFuera = (evento: globalThis.PointerEvent) => {
      const destino = evento.target;
      if (destino instanceof Node && !atajosRef.current?.contains(destino)) {
        setAtajosAbiertos(false);
      }
    };
    const cerrarEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAtajosAbiertos(false);
      }
    };
    document.addEventListener('pointerdown', cerrarFuera, true);
    document.addEventListener('keydown', cerrarEscape, true);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera, true);
      document.removeEventListener('keydown', cerrarEscape, true);
    };
  }, [atajosAbiertos]);

  useEffect(() => {
    if (!confirmandoLiberar) {
      return undefined;
    }

    const cancelarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        if (timerLiberarRef.current !== null) {
          window.clearTimeout(timerLiberarRef.current);
          timerLiberarRef.current = null;
        }
        setConfirmandoLiberar(false);
      }
    };

    window.addEventListener('keydown', cancelarConEscape);
    return () => window.removeEventListener('keydown', cancelarConEscape);
  }, [confirmandoLiberar]);

  useEffect(() => {
    return () => {
      if (timerAvisoRef.current !== null) {
        window.clearTimeout(timerAvisoRef.current);
      }
      if (timerBlackoutRef.current !== null) {
        window.clearTimeout(timerBlackoutRef.current);
      }
      if (timerLiberarRef.current !== null) {
        window.clearTimeout(timerLiberarRef.current);
      }
      void grabadoraRef.current?.cancelar();
    };
  }, []);

  const actualizarEstadoGrupoLocal = useCallback(
    (payload: ComandoLuces, color?: DefinicionColorMA2) => {
      if (payload.tipo === 'executor') {
        return;
      }

      if (payload.tipo === 'cue') {
        if (payload.accion === 'guardar') {
          if (payload.liberarTrasGuardar === true) {
            setGrupos((prev) => {
              const copia = restablecerEstadoManualGrupos(prev);
              gruposRef.current = copia;
              return copia;
            });
            setValorSlider(0);
          }
          return;
        }
        setEstadoEscena((actual) => actualizarEstadoEscena(actual, payload));
        return;
      }

      if (payload.tipo === 'programador') {
        if (payload.accion === 'liberar') {
          setGrupos((prev) => {
            const copia = restablecerEstadoManualGrupos(prev);
            gruposRef.current = copia;
            return copia;
          });
          setValorSlider(0);
        }
        return;
      }

      const ids = expandirIdsGrupo(payload.grupo);
      setGrupos((prev) => {
        const copia = { ...prev };
        for (const id of ids) {
          const actual = copia[id];
          if (actual === undefined) continue;
          if (payload.tipo === 'color') {
            const c =
              color ??
              configuracionRef.current.colores.find((item) => item.preset === payload.valor);
            copia[id] = {
              ...actual,
              colorNombre: c?.nombre ?? `Preset ${payload.valor}`,
              colorHex: c?.hex ?? actual.colorHex,
              colorPreset: c?.preset ?? payload.valor,
            };
          } else {
            const valorNum = Number(payload.valor);
            copia[id] = {
              ...actual,
              intensidad: Number.isFinite(valorNum) ? valorNum : actual.intensidad,
            };
          }
        }
        gruposRef.current = copia;
        return copia;
      });

      if (ids.includes(gruposSeleccionados[0]) && payload.tipo === 'intensidad') {
        const valorNum = Number(payload.valor);
        if (Number.isFinite(valorNum)) {
          setValorSlider(valorNum);
        }
      }
    },
    [gruposSeleccionados]
  );

  const despacharLoteComandos = useCallback(
    async (
      comandos: readonly ComandoLuces[],
      tituloLote: string,
      opciones: OpcionesDespacho = {}
    ): Promise<boolean> => {
      const {
        textoOriginal = null,
        colorOpcional,
        registrarDeshacer = true,
        esBlackout = false,
      } = opciones;

      const bloqueo = bloqueoDeSeguridadCompuesto(comandos, textoOriginal);
      if (bloqueo !== null) {
        lanzarAviso('advertencia', bloqueo);
        return false;
      }

      if (enviandoRef.current) {
        return false;
      }

      const clave = JSON.stringify(comandos);
      const ahora = Date.now();
      if (
        registrarDeshacer &&
        ultimoIntentoRef.current?.clave === clave &&
        ahora - ultimoIntentoRef.current.instante < 220
      ) {
        return false;
      }

      const comandosConGrupos = comandos.filter(
        (c) => c.tipo !== 'cue' && c.tipo !== 'programador'
      );
      const instantaneaPrevia =
        registrarDeshacer && comandosConGrupos.length > 0
          ? capturarInstantaneaAfectados(gruposRef.current, comandosConGrupos)
          : [];

      ultimoIntentoRef.current = { clave, instante: ahora };
      enviandoRef.current = true;

      const sintaxisEnviadas: string[] = [];
      let falloEnvio = false;

      try {
        for (let indice = 0; indice < comandos.length; indice += 1) {
          const payload = comandos[indice];
          const sintaxisEsperada = construirSintaxisDesdePayload(payload);
          const etiquetaPaso =
            comandos.length > 1
              ? `${tituloLote} (${indice + 1}/${comandos.length})`
              : tituloLote;

          if (window.api !== undefined) {
            let respuesta: RespuestaComandoIPC;
            try {
              respuesta = await window.api.enviarComandoLuces(payload);
            } catch (error) {
              falloEnvio = true;
              const mensajeFallo =
                error instanceof Error ? error.message : 'Fallo de comunicación Telnet';
              registrarLog({
                nivel: 'error',
                titulo: `Error · ${etiquetaPaso}`,
                detalleEntrega: mensajeFallo,
                sintaxisMA2: sintaxisEsperada,
                comandosPayload: [payload],
                textoOriginal,
              });
              lanzarAviso('error', mensajeFallo);
              break;
            }
            setEstadoConexion(respuesta.estadoConexion);
            const comandoFinal = respuesta.comandoGenerado?.trim() ?? sintaxisEsperada;

            if (respuesta.exito) {
              actualizarEstadoGrupoLocal(payload, colorOpcional);
              sintaxisEnviadas.push(comandoFinal);
              registrarLog({
                nivel: 'info',
                titulo: etiquetaPaso,
                detalleEntrega: 'Comando entregado a Telnet; ejecución física no confirmada.',
                sintaxisMA2: comandoFinal,
                comandosPayload: [payload],
                textoOriginal,
              });
            } else {
              falloEnvio = true;
              const mensajeFallo =
                respuesta.estadoConexion === 'DESCONECTADO' || respuesta.estadoConexion === 'ERROR'
                  ? 'Consola desconectada · orden no entregada'
                  : respuesta.mensaje;
              registrarLog({
                nivel: 'error',
                titulo: `Error · ${etiquetaPaso}`,
                detalleEntrega: respuesta.mensaje,
                sintaxisMA2: comandoFinal,
                comandosPayload: [payload],
                textoOriginal,
              });
              lanzarAviso('error', mensajeFallo);
              break;
            }
          } else {
            actualizarEstadoGrupoLocal(payload, colorOpcional);
            sintaxisEnviadas.push(sintaxisEsperada);
            registrarLog({
              nivel: 'info',
              titulo: etiquetaPaso,
              detalleEntrega: 'Simulación local sin conexión Telnet',
              sintaxisMA2: sintaxisEsperada,
              comandosPayload: [payload],
              textoOriginal,
            });
          }
        }

        if (sintaxisEnviadas.length > 0) {
          const idsEnviados = new Set(
            comandos.slice(0, sintaxisEnviadas.length).flatMap((comando) =>
              comando.tipo === 'cue' ? [] : expandirIdsGrupo(comando.grupo)
            )
          );
          const instantaneaEnviada = instantaneaPrevia.filter((grupo) => idsEnviados.has(grupo.id));
          if (registrarDeshacer && instantaneaEnviada.length > 0) {
            setPilaDeshacer((prev) =>
              registrarPasoDeshacer(prev, {
                id: crearId('undo'),
                etiqueta: tituloLote,
                estadosPrevios: instantaneaEnviada,
              })
            );
          }

          if (falloEnvio) {
            lanzarAviso('advertencia', 'Envío parcial · usa Deshacer si deseas revertir');
          } else if (esBlackout) {
            lanzarAviso('error', 'Blackout general enviado a consola');
          }
        }

        return !falloEnvio;
      } finally {
        enviandoRef.current = false;
      }
    },
    [actualizarEstadoGrupoLocal, lanzarAviso, registrarLog]
  );

  const ejecutarOrdenDesdeTexto = useCallback(
    async (textoAProcesar: string) => {
      const res = TraductorLuces.interpretarOrden(textoAProcesar);
      if (res.exito && res.nuevoExecutorActivo !== undefined) {
        const nuevoExec = res.nuevoExecutorActivo;
        setExecutorActivo(nuevoExec);
        TraductorLuces.configurarCatalogoDinamico({ executorPorDefecto: nuevoExec });
        registrarLog({
          nivel: 'info',
          titulo: `Executor activo cambiado a Exec ${nuevoExec}`,
          detalleEntrega: 'Selector de ESCENAS actualizado localmente.',
          sintaxisMA2: `Exec ${nuevoExec}`,
          comandosPayload: [],
          textoOriginal: res.textoOriginal,
        });
        if (res.textoOriginal.length > 0) {
          setHistorialOrdenes((prev) =>
            prev[0] === res.textoOriginal ? prev : [res.textoOriginal, ...prev.slice(0, 24)]
          );
          setIndiceHistorial(-1);
          setBorradorTemporal('');
          setSugerenciasOcultas(true);
        }
        return;
      }

      if (!res.exito || res.comandosPayload.length === 0) {
        const msg = res.mensajeError ?? 'No se pudo interpretar la instrucción.';
        lanzarAviso('advertencia', msg);
        return;
      }

      const titulo =
        res.comandosPayload.length > 1
          ? `${res.etiquetaAccion} (${res.comandosPayload.length})`
          : `${res.etiquetaAccion} · ${res.etiquetaGrupo}`;

      setEnviandoTexto(true);
      try {
        const exitoEnvio = await despacharLoteComandos(res.comandosPayload, titulo, {
          textoOriginal: res.textoOriginal,
        });

        if (exitoEnvio && res.textoOriginal.length > 0) {
          setHistorialOrdenes((prev) => {
            if (prev[0] === res.textoOriginal) {
              return prev;
            }
            return [res.textoOriginal, ...prev.slice(0, 24)];
          });
          setIndiceHistorial(-1);
          setBorradorTemporal('');
          setSugerenciasOcultas(true);
        }
      } finally {
        setEnviandoTexto(false);
      }
    },
    [despacharLoteComandos, lanzarAviso]
  );

  const procesarFormulario = useCallback(async () => {
    await ejecutarOrdenDesdeTexto(orden);
  }, [ejecutarOrdenDesdeTexto, orden]);

  // Control por voz local (Push-to-Talk y clic para iniciar/detener)
  const iniciarGrabacionVoz = useCallback(async () => {
    if (estadoVozRef.current !== 'inactivo') {
      return;
    }

    if (grabadoraRef.current === null) {
      grabadoraRef.current = new GrabadoraVozCabina();
    }

    try {
      setNivelVoz(0);
      setProgresoVoz(null);
      setErrorVozReciente(null);
      await grabadoraRef.current.iniciar(
        (nivel) => setNivelVoz(nivel),
        {
          dispositivoId: configuracion.voz?.dispositivoId,
          ganancia: configuracion.voz?.ganancia,
          perfil: configuracion.voz?.perfil,
        }
      );
      setEstadoVoz('escuchando');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      setEstadoVoz('inactivo');
      setNivelVoz(0);
      setProgresoVoz(null);
      setErrorVozReciente(msg);
      lanzarAviso('error', msg);
      registrarLog({
        nivel: 'error',
        titulo: 'Error de micrófono',
        detalleEntrega: msg,
        sintaxisMA2: null,
        comandosPayload: [],
        textoOriginal: null,
      });
    }
  }, [lanzarAviso, registrarLog]);

  const detenerYTranscribirVoz = useCallback(async () => {
    if (estadoVozRef.current !== 'escuchando' || grabadoraRef.current === null) {
      return;
    }

    setEstadoVoz('transcribiendo');
    setNivelVoz(0);

    try {
      const muestras16k = await grabadoraRef.current.detener();

      if (window.api === undefined) {
        setErrorVozReciente('Solo disponible en Electron');
        lanzarAviso('advertencia', 'Dictado por voz disponible solo en Electron');
        return;
      }

      const resultado = await window.api.transcribirAudio(muestras16k);
      if (!resultado.exito || resultado.texto.trim().length === 0) {
        console.warn('[Reconocimiento de voz] Audio sin transcripción utilizable.', {
          textoReconocido: resultado.texto,
          mensaje: resultado.mensaje,
        });
        setErrorVozReciente(resultado.mensaje);
        lanzarAviso('advertencia', resultado.mensaje);
        registrarLog({
          nivel: 'advertencia',
          titulo: 'Voz no procesada',
          detalleEntrega: resultado.mensaje,
          sintaxisMA2: null,
          comandosPayload: [],
          textoOriginal: null,
        });
        return;
      }

      const textoTranscrito = resultado.texto.trim();
      const interpretacionVoz = TraductorLuces.interpretarOrden(textoTranscrito);
      console.info('[Reconocimiento de voz]', {
        textoReconocido: textoTranscrito,
        confianzaCoincidenciaDiccionario: `${interpretacionVoz.confianzaCoincidencia ?? 100}%`,
        confianzaASR: 'No disponible: Whisper no entrega una puntuación de confianza.',
        correccionesDiccionario: interpretacionVoz.correccionesDiccionario ?? [],
        comandoDiccionario: interpretacionVoz.exito
          ? {
              resumen: interpretacionVoz.resumenesComandos,
              sintaxisMA2: interpretacionVoz.sintaxisListaMA2,
            }
          : 'Ninguno',
      });
      const interpretacionIncompleta =
        !interpretacionVoz.exito || interpretacionVoz.comandosPayload.length === 0;
      if (interpretacionIncompleta) {
        const mensaje = 'La transcripción no se pudo resolver como una orden única; puede estar cortada o ser ambigua. Revísala y complétala antes de ejecutarla.';
        console.warn('[Reconocimiento de voz] Texto reconocido sin comando completo.', {
          textoReconocido: textoTranscrito,
          textoNormalizado: interpretacionVoz.textoNormalizado,
          mensajeError: interpretacionVoz.mensajeError,
        });
        setErrorVozReciente(mensaje);
        lanzarAviso('advertencia', mensaje);
      } else {
        setErrorVozReciente(null);
      }
      setOrden(textoTranscrito);
      setSugerenciasOcultas(true);
      inputRef.current?.focus();

      if (configuracionRef.current.interfaz.autoEjecutarVoz && !interpretacionIncompleta) {
        await ejecutarOrdenDesdeTexto(textoTranscrito);
      }
    } catch (error: unknown) {
      const detalle = error instanceof Error ? error.message : String(error);
      setErrorVozReciente(detalle);
      lanzarAviso('error', detalle);
    } finally {
      setEstadoVoz('inactivo');
      setNivelVoz(0);
      setProgresoVoz(null);
    }
  }, [ejecutarOrdenDesdeTexto, lanzarAviso, registrarLog]);

  const manejarPointerDownMic = () => {
    if (estadoVoz === 'transcribiendo') {
      return;
    }
    if (estadoVoz === 'escuchando') {
      inicioPresionMicRef.current = null;
      void detenerYTranscribirVoz();
      return;
    }
    inicioPresionMicRef.current = Date.now();
    void iniciarGrabacionVoz();
  };

  const manejarPointerUpMic = () => {
    if (inicioPresionMicRef.current === null) {
      return;
    }
    const duracionPresion = Date.now() - inicioPresionMicRef.current;
    inicioPresionMicRef.current = null;
    if (duracionPresion >= 320 && estadoVozRef.current === 'escuchando') {
      void detenerYTranscribirVoz();
    }
  };

  const manejarPointerCancelMic = () => {
    if (inicioPresionMicRef.current === null && estadoVozRef.current !== 'escuchando') {
      return;
    }
    inicioPresionMicRef.current = null;
    void grabadoraRef.current?.cancelar();
    setEstadoVoz('inactivo');
    setNivelVoz(0);
    setProgresoVoz(null);
  };

  const manejarKeyDownMic = (evento: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (evento.altKey || evento.repeat) {
      return;
    }
    if (evento.key !== 'Enter' && evento.key !== ' ') {
      return;
    }
    evento.preventDefault();
    if (estadoVozRef.current === 'transcribiendo') {
      return;
    }
    if (estadoVozRef.current === 'escuchando') {
      inicioPresionMicRef.current = null;
      void detenerYTranscribirVoz();
      return;
    }
    inicioPresionMicRef.current = null;
    void iniciarGrabacionVoz();
  };

  // Atajos globales de teclado + Alt+Espacio Push-to-Talk
  useEffect(() => {
    const manejarAtajosGlobales = (evento: KeyboardEvent) => {
      if (modalAjustesAbierto) {
        return;
      }

      if (evento.altKey && evento.code === 'Space') {
        evento.preventDefault();
        if (!evento.repeat && estadoVozRef.current === 'inactivo') {
          void iniciarGrabacionVoz();
        }
        return;
      }

      const objetivo = evento.target as HTMLElement | null;
      const enCampoTexto =
        objetivo !== null &&
        (objetivo.tagName === 'TEXTAREA' ||
          objetivo.tagName === 'INPUT' ||
          objetivo.isContentEditable);

      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
        evento.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (evento.key === '/' && !enCampoTexto && !evento.altKey && !evento.ctrlKey && !evento.metaKey) {
        evento.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (evento.altKey && !evento.ctrlKey && !evento.metaKey) {
        if (/^[1-6]$/.test(evento.key)) {
          evento.preventDefault();
          seleccionarGrupos([evento.key]);
          return;
        }
        if (evento.key === '0') {
          evento.preventDefault();
          seleccionarGrupos(configuracionRef.current.grupos.map((g) => g.id));
        }
      }
    };

    const manejarSoltarPushToTalk = (evento: KeyboardEvent) => {
      if ((evento.code === 'Space' || evento.key === 'Alt') && estadoVozRef.current === 'escuchando') {
        if (inicioPresionMicRef.current === null) {
          void detenerYTranscribirVoz();
        }
      }
    };

    window.addEventListener('keydown', manejarAtajosGlobales);
    window.addEventListener('keyup', manejarSoltarPushToTalk);
    return () => {
      window.removeEventListener('keydown', manejarAtajosGlobales);
      window.removeEventListener('keyup', manejarSoltarPushToTalk);
    };
  }, [
    detenerYTranscribirVoz,
    iniciarGrabacionVoz,
    modalAjustesAbierto,
    seleccionarGrupos,
  ]);

  const accionRapidaGrupo = useCallback(
    async (idGrupo: string, porcentaje: number, esBlackout = false) => {
      const g = grupos[idGrupo];
      const nombre = g?.nombre ?? `Grupo ${idGrupo}`;
      const accion = porcentaje === 0 ? 'apagar' : porcentaje === 100 ? 'encender' : 'ajustar';

      const exito = await despacharLoteComandos(
        [{ accion, grupo: idGrupo, valor: String(porcentaje), tipo: 'intensidad' }],
        esBlackout ? 'Blackout general' : `${nombre} al ${porcentaje}%`,
        {
          textoOriginal: `${nombre} al ${porcentaje}%`,
          esBlackout,
        }
      );

      if (!exito) {
        sincronizarSliderConSeleccion();
      }
    },
    [despacharLoteComandos, grupos, sincronizarSliderConSeleccion]
  );

  const ejecutarLiberarProgramador = useCallback(async () => {
    const comando = construirComandoLiberarProgramador();
    await despacharLoteComandos([comando], 'Programador liberado (ClearAll)', {
      textoOriginal: 'Liberar programador (ClearAll)',
      registrarDeshacer: false,
    });
  }, [despacharLoteComandos]);

  const manejarLiberarProgramador = useCallback(() => {
    if (!confirmandoLiberar) {
      setConfirmandoLiberar(true);
      if (timerLiberarRef.current !== null) {
        window.clearTimeout(timerLiberarRef.current);
      }
      timerLiberarRef.current = window.setTimeout(() => {
        timerLiberarRef.current = null;
        setConfirmandoLiberar(false);
      }, 3500);
      return;
    }

    if (timerLiberarRef.current !== null) {
      window.clearTimeout(timerLiberarRef.current);
      timerLiberarRef.current = null;
    }
    setConfirmandoLiberar(false);
    void ejecutarLiberarProgramador();
  }, [confirmandoLiberar, ejecutarLiberarProgramador]);

  const aplicarIntensidadSeleccion = useCallback(
    async (porcentaje: number) => {
      const comandos = construirComandosIntensidadSeleccion(
        gruposSeleccionados,
        porcentaje,
        catalogoGruposActual.length
      );
      setValorSlider(porcentaje);
      const exito = await despacharLoteComandos(comandos, `${resumenSeleccion.titulo} al ${porcentaje}%`, {
        textoOriginal: `${resumenSeleccion.titulo} al ${porcentaje}%`,
      });
      if (!exito) {
        sincronizarSliderConSeleccion();
      }
    },
    [
      catalogoGruposActual.length,
      despacharLoteComandos,
      gruposSeleccionados,
      resumenSeleccion.titulo,
      sincronizarSliderConSeleccion,
    ]
  );

  const confirmarValorSlider = useCallback(
    (nuevoValor: number) => {
      const claveSeleccion = gruposSeleccionados.join(',');
      const ahora = Date.now();
      const ultimo = ultimoSliderConfirmadoRef.current;
      if (
        ultimo !== null &&
        ultimo.clave === claveSeleccion &&
        ultimo.valor === nuevoValor &&
        ahora - ultimo.instante < 240
      ) {
        return;
      }
      ultimoSliderConfirmadoRef.current = {
        clave: claveSeleccion,
        valor: nuevoValor,
        instante: ahora,
      };
      void aplicarIntensidadSeleccion(nuevoValor);
    },
    [aplicarIntensidadSeleccion, gruposSeleccionados]
  );

  const aplicarColorSeleccion = useCallback(
    async (color: DefinicionColorMA2) => {
      const comandos = construirComandosColorSeleccion(
        gruposSeleccionados,
        color.preset,
        catalogoGruposActual.length
      );
      return despacharLoteComandos(comandos, `${resumenSeleccion.titulo} · ${color.nombre}`, {
        textoOriginal: `Poner ${resumenSeleccion.titulo.toLowerCase()} en ${color.nombre.toLowerCase()}`,
        colorOpcional: color,
      });
    },
    [catalogoGruposActual.length, despacharLoteComandos, gruposSeleccionados, resumenSeleccion.titulo]
  );

  const colorRapidoGrupo = useCallback(
    async (idGrupo: string, color: DefinicionColorMA2) => {
      const g = grupos[idGrupo];
      const nombre = g?.nombre ?? `Grupo ${idGrupo}`;
      await despacharLoteComandos(
        [{ accion: 'color', grupo: idGrupo, valor: color.preset, tipo: 'color' }],
        `${nombre} · ${color.nombre}`,
        {
          textoOriginal: `Poner ${nombre.toLowerCase()} en ${color.nombre.toLowerCase()}`,
          colorOpcional: color,
        }
      );
    },
    [despacharLoteComandos, grupos]
  );

  const ejecutarAccionCue = useCallback(
    async (
      accionCue: 'siguiente' | 'anterior' | 'ir_cue' | 'detener',
      fadeSegundos?: number
    ) => {
      const execStr = String(executorActivo);
      const valorCue = accionCue === 'ir_cue' ? cueNumeroInput.trim() : '';

      const payload: ComandoLuces = {
        accion: accionCue,
        grupo: execStr,
        executor: execStr,
        valor: valorCue,
        tipo: 'cue',
        ...(fadeSegundos !== undefined ? { fadeSegundos } : {}),
      };

      const etiquetas: Record<'siguiente' | 'anterior' | 'ir_cue' | 'detener', string> = {
        siguiente: `Siguiente escena (Exec ${execStr})`,
        anterior: `Escena anterior (Exec ${execStr})`,
        ir_cue: `Ir a Cue ${valorCue} (Exec ${execStr})`,
        detener: `Detener secuencia (Exec ${execStr})`,
      };

      await despacharLoteComandos([payload], etiquetas[accionCue], {
        textoOriginal: etiquetas[accionCue],
        registrarDeshacer: false,
      });
    },
    [executorActivo, cueNumeroInput, despacharLoteComandos]
  );

  const ejecutarAccesoRapido = useCallback(
    async (acceso: NonNullable<ConfiguracionSistemaMA2['accesosRapidos']>[number]) => {
      const executor = String(acceso.executor);
      const esFader = acceso.executor >= 1 && acceso.executor <= 90;
      const activoPrevio = accesosRapidosActivos[acceso.id] === true;
      let accion: ComandoLuces['accion'] = acceso.accion;
      let nuevoEstadoActivo: boolean | null = null;

      if (acceso.accion === 'toggle') {
        nuevoEstadoActivo = !activoPrevio;
        if (esFader) {
          accion = activoPrevio ? 'off' : 'on';
        }
      } else if (acceso.accion === 'on' || acceso.accion === 'go') {
        nuevoEstadoActivo = true;
      } else if (acceso.accion === 'off') {
        nuevoEstadoActivo = false;
      }

      const enviado = await despacharLoteComandos(
        [{ accion, grupo: executor, valor: '', tipo: 'executor', executor }],
        `${acceso.nombre} · Exec ${executor}`,
        { textoOriginal: acceso.nombre, registrarDeshacer: false }
      );

      if (enviado && nuevoEstadoActivo !== null) {
        setAccesosRapidosActivos((actual) => ({ ...actual, [acceso.id]: nuevoEstadoActivo }));
      }
    },
    [accesosRapidosActivos, despacharLoteComandos]
  );

  const guardarEscena = useCallback(
    async (liberar: boolean) => {
      await despacharLoteComandos(
        [{
          accion: 'guardar',
          grupo: String(executorActivo),
          valor: '',
          tipo: 'cue',
          executor: String(executorActivo),
          cue: cueNumeroInput.trim() || undefined,
          liberarTrasGuardar: liberar,
        }],
        `Guardar escena${cueNumeroInput.trim() ? ` ${cueNumeroInput.trim()}` : ''} (Exec ${executorActivo})`,
        { textoOriginal: 'Guardar escena', registrarDeshacer: false }
      );
    },
    [cueNumeroInput, executorActivo, despacharLoteComandos]
  );

  const ejecutarDeshacer = useCallback(async () => {
    if (pilaDeshacer.length === 0 || enviandoRef.current) {
      return;
    }

    const [ultimoPaso, ...restoPila] = pilaDeshacer;
    const comandosRestauracion = construirComandosRestauracion(ultimoPaso.estadosPrevios);

    const exito = await despacharLoteComandos(
      comandosRestauracion,
      `Deshacer · ${ultimoPaso.etiqueta}`,
      { registrarDeshacer: false }
    );

    if (exito) {
      setGrupos((prev) => {
        const copia = { ...prev };
        for (const estadoPrevio of ultimoPaso.estadosPrevios) {
          copia[estadoPrevio.id] = { ...estadoPrevio };
        }
        gruposRef.current = copia;
        return copia;
      });

      const primeroSeleccionado = ultimoPaso.estadosPrevios.find(
        (e) => e.id === gruposSeleccionados[0]
      );
      if (primeroSeleccionado !== undefined) {
        setValorSlider(primeroSeleccionado.intensidad);
      }

      setPilaDeshacer(restoPila);
    }
  }, [despacharLoteComandos, gruposSeleccionados, pilaDeshacer]);

  const guardarAjustesSistema = useCallback(
    async (nuevaConfig: ConfiguracionSistemaMA2) => {
      setGuardandoAjustes(true);
      try {
        if (window.api !== undefined) {
          const respuesta = await window.api.guardarConfiguracion(nuevaConfig);
          if (!respuesta.exito) {
            lanzarAviso('error', respuesta.mensaje);
            return;
          }
          aplicarConfiguracionEnMemoria(respuesta.configuracion);
          setModalAjustesAbierto(false);
          lanzarAviso('exito', 'Ajustes guardados');
        } else {
          aplicarConfiguracionEnMemoria(nuevaConfig);
          setModalAjustesAbierto(false);
          lanzarAviso('info', 'Ajustes aplicados en vista local');
        }
      } finally {
        setGuardandoAjustes(false);
      }
    },
    [aplicarConfiguracionEnMemoria, lanzarAviso]
  );

  const copiarTexto = useCallback(
    async (texto: string) => {
      try {
        await navigator.clipboard.writeText(texto);
      } catch {
        lanzarAviso('advertencia', 'No se pudo copiar al portapapeles');
      }
    },
    [lanzarAviso]
  );

  const abrirMenuGrupo = (e: ReactMouseEvent<HTMLElement>, idGrupo: string) => {
    e.preventDefault();
    e.stopPropagation();
    seleccionarGrupos([idGrupo]);
    setMenu({ tipo: 'grupo', x: e.clientX, y: e.clientY, idGrupo });
  };

  const abrirMenuLog = (e: ReactMouseEvent<HTMLElement>, idLog: string) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ tipo: 'log', x: e.clientX, y: e.clientY, idLog });
  };

  const aplicarSugerencia = (textoSugerido: string) => {
    setOrden(textoSugerido);
    setIndiceHistorial(-1);
    setSugerenciasOcultas(true);
    inputRef.current?.focus();
  };

  const limpiarOrdenTexto = () => {
    setOrden('');
    setIndiceHistorial(-1);
    setBorradorTemporal('');
    setSugerenciasOcultas(true);
  };

  const manejarTecladoOrden = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void procesarFormulario();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      limpiarOrdenTexto();
      setMenu(null);
      return;
    }

    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && sugerenciasActivas.length > 0) {
      e.preventDefault();
      setIndiceSugerencia((actual) => {
        if (e.key === 'ArrowDown') return (actual + 1) % sugerenciasActivas.length;
        return (actual - 1 + sugerenciasActivas.length) % sugerenciasActivas.length;
      });
      return;
    }

    if (e.key === 'Tab' && sugerenciasActivas.length > 0) {
      e.preventDefault();
      aplicarSugerencia(sugerenciasActivas[indiceSugerencia] ?? sugerenciasActivas[0]);
      return;
    }

    if (e.key === 'ArrowUp' && !orden.includes('\n') && historialOrdenes.length > 0) {
      e.preventDefault();
      if (indiceHistorial === -1) {
        setBorradorTemporal(orden);
      }
      const siguienteIndice = Math.min(indiceHistorial + 1, historialOrdenes.length - 1);
      setIndiceHistorial(siguienteIndice);
      setOrden(historialOrdenes[siguienteIndice]);
      setSugerenciasOcultas(true);
      return;
    }

    if (e.key === 'ArrowDown' && !orden.includes('\n') && indiceHistorial >= 0) {
      e.preventDefault();
      const siguienteIndice = indiceHistorial - 1;
      setIndiceHistorial(siguienteIndice);
      setOrden(siguienteIndice < 0 ? borradorTemporal : historialOrdenes[siguienteIndice]);
      setSugerenciasOcultas(true);
    }
  };

  const manejarBlackout = useCallback(() => {
    if (!confirmandoBlackout) {
      setConfirmandoBlackout(true);
      if (timerBlackoutRef.current !== null) {
        window.clearTimeout(timerBlackoutRef.current);
      }
      timerBlackoutRef.current = window.setTimeout(() => {
        timerBlackoutRef.current = null;
        setConfirmandoBlackout(false);
      }, 3500);
      lanzarAviso('advertencia', 'Pulsa Blackout otra vez para apagar todo');
      return;
    }

    if (timerBlackoutRef.current !== null) {
      window.clearTimeout(timerBlackoutRef.current);
      timerBlackoutRef.current = null;
    }
    setConfirmandoBlackout(false);
    void accionRapidaGrupo(`1 thru ${catalogoGruposActual.length}`, 0, true);
  }, [accionRapidaGrupo, catalogoGruposActual.length, confirmandoBlackout, lanzarAviso]);

  const grupoEnMenu = menu?.tipo === 'grupo' ? grupos[menu.idGrupo] : undefined;
  const logEnMenu =
    menu?.tipo === 'log' ? logs.find((item) => item.id === menu.idLog) : undefined;
  const infoEstado = etiquetaEstadoConexion(
    estadoConexion,
    configuracion.conexion.host,
    configuracion.conexion.puerto
  );

  return (
    <div className="lienzo" data-tema={configuracion.interfaz.tema}>
      <BarraSuperiorConsola
        sincronizando={sincronizando}
        infoEstado={infoEstado}
        atajosAbiertos={atajosAbiertos}
        confirmandoBlackout={confirmandoBlackout}
        atajosRef={atajosRef}
        alAlternarAtajos={setAtajosAbiertos}
        alReconectar={() => {
          void (async () => {
            if (window.api === undefined) {
              setEstadoConexion('SIN_PUENTE_WEB');
              return;
            }
            setSincronizando(true);
            try {
              const nuevoEstado = await window.api.reconectarConsola();
              setEstadoConexion(nuevoEstado);
              if (nuevoEstado === 'DESCONECTADO' || nuevoEstado === 'ERROR') {
                lanzarAviso('error', 'Sin conexión Telnet con GrandMA2');
              } else if (nuevoEstado === 'CONECTANDO' || nuevoEstado === 'RECONECTANDO') {
                lanzarAviso('info', 'Reintentando conexión TCP con GrandMA2...');
              }
            } catch {
              lanzarAviso('error', 'No se pudo iniciar la reconexión con la consola');
            } finally {
              setSincronizando(false);
            }
          })();
        }}
        alAbrirAjustes={() => setModalAjustesAbierto(true)}
        alAbrirManual={() => setManualAbierto(true)}
        alAccionarBlackout={manejarBlackout}
      />

      <ManualCabina
        abierto={manualAbierto}
        configuracion={configuracion}
        alCerrar={() => setManualAbierto(false)}
        alProbar={(frase) => {
          setOrden(frase);
          setSugerenciasOcultas(false);
          inputRef.current?.focus();
        }}
      />

      <div className="mesa-trabajo">
        <main className="columna-mesa">
          <GrillaCanalesGrupo
            catalogoGrupos={catalogoGruposActual}
            grupos={grupos}
            gruposSeleccionados={gruposSeleccionados}
            todosSeleccionados={todosSeleccionados}
            alSeleccionarGrupos={seleccionarGrupos}
            alAlternarGrupoRapido={(id, pct) => void accionRapidaGrupo(id, pct)}
            confirmandoLiberar={confirmandoLiberar}
            cantidadDeshacer={pilaDeshacer.length}
            etiquetaDeshacer={pilaDeshacer[0]?.etiqueta ?? null}
            alDeshacer={() => void ejecutarDeshacer()}
            alLiberarProgramador={manejarLiberarProgramador}
            alAbrirMenuGrupo={abrirMenuGrupo}
          />

          <PanelControlSeleccion
            resumenSeleccion={resumenSeleccion}
            grupos={grupos}
            gruposSeleccionados={gruposSeleccionados}
            valorSlider={valorSlider}
            catalogoColores={catalogoColoresActual}
            colorActivoSeleccion={colorActivoSeleccion}
            alCambiarValorSlider={setValorSlider}
            alConfirmarValorSlider={confirmarValorSlider}
            alAplicarIntensidadRapida={(pct) => void aplicarIntensidadSeleccion(pct)}
            alAplicarColor={aplicarColorSeleccion}
          />

          <BarraComandosConsola
            orden={orden}
            enviandoTexto={enviandoTexto}
            interpretacion={interpretacion}
            sugerenciasActivas={sugerenciasActivas}
            indiceSugerenciaSeleccionada={indiceSugerencia}
            correccionesActivas={correccionesActivas}
            ejemplosRapidos={EJEMPLOS_RAPIDOS}
            estadoVoz={estadoVoz}
            nivelVoz={nivelVoz}
            progresoVoz={progresoVoz}
            errorVozReciente={errorVozReciente}
            inputRef={inputRef}
            alCambiarOrden={(texto) => {
              setOrden(texto);
              setIndiceHistorial(-1);
              setSugerenciasOcultas(false);
              setErrorVozReciente(null);
            }}
            alManejarTecladoOrden={manejarTecladoOrden}
            alLimpiarOrden={limpiarOrdenTexto}
            alEjecutarOrden={() => void procesarFormulario()}
            alAplicarSugerencia={aplicarSugerencia}
            alPointerDownMic={manejarPointerDownMic}
            alPointerUpMic={manejarPointerUpMic}
            alPointerCancelMic={manejarPointerCancelMic}
            alKeyDownMic={manejarKeyDownMic}
          />
        </main>

        <ColumnaDerechaConsola
          executorPorDefecto={executorActivo}
          alCambiarExecutor={(valor) => {
            setExecutorActivo(valor);
            TraductorLuces.configurarCatalogoDinamico({ executorPorDefecto: valor });
          }}
          accesosRapidos={configuracion.accesosRapidos ?? []}
          accesosRapidosActivos={accesosRapidosActivos}
          alEjecutarAccesoRapido={(acceso) => void ejecutarAccesoRapido(acceso)}
          alGuardarEscena={(liberar) => void guardarEscena(liberar)}
          cueNumeroInput={cueNumeroInput}
          estadoEscena={estadoEscena}
          logs={logs}
          alCambiarCueNumero={setCueNumeroInput}
          alEjecutarAccionCue={(accion) => void ejecutarAccionCue(accion)}
          alLimpiarLogs={() => setLogs([])}
          alAbrirMenuLog={abrirMenuLog}
        />
      </div>

      {/* Modal de Ajustes (no cierra con clic accidental fuera) */}
      {modalAjustesAbierto && (
        <ModalAjustes
          configuracionActual={configuracion}
          guardando={guardandoAjustes}
          alCerrar={() => setModalAjustesAbierto(false)}
          alGuardar={guardarAjustesSistema}
        />
      )}

      {/* Menú contextual */}
      {menu !== null && (
        <div
          className="menu-contextual"
          style={posicionarMenu(menu.x, menu.y)}
          role="menu"
          onClick={(e) => e.stopPropagation()}
        >
          {menu.tipo === 'grupo' && grupoEnMenu !== undefined && (
            <>
              <div className="menu-encabezado">
                <span>G{grupoEnMenu.id}</span>
                <strong>{grupoEnMenu.nombre}</strong>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null);
                  void accionRapidaGrupo(grupoEnMenu.id, 100);
                }}
              >
                Encender al 100%
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null);
                  void accionRapidaGrupo(grupoEnMenu.id, 50);
                }}
              >
                Ajustar al 50%
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null);
                  void accionRapidaGrupo(grupoEnMenu.id, 0);
                }}
              >
                Apagar (0%)
              </button>
              <div className="menu-divisor" />
              {catalogoColoresActual.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null);
                    void colorRapidoGrupo(grupoEnMenu.id, color);
                  }}
                >
                  <span className="menu-color-item">
                    <span
                      className="menu-color-punto"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span>{color.nombre}</span>
                    <span className="menu-color-preset">{color.preset}</span>
                  </span>
                </button>
              ))}
            </>
          )}

          {menu.tipo === 'log' && logEnMenu !== undefined && (
            <>
              <div className="menu-encabezado">
                <span>{logEnMenu.hora}</span>
                <strong>Evento</strong>
              </div>
              {logEnMenu.comandosPayload.length > 0 && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const lote = logEnMenu.comandosPayload;
                    const titulo = logEnMenu.titulo;
                    const orig = logEnMenu.textoOriginal;
                    setMenu(null);
                    void despacharLoteComandos(lote, titulo, { textoOriginal: orig });
                  }}
                >
                  Reenviar comando
                </button>
              )}
              {logEnMenu.sintaxisMA2 !== null && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const s = logEnMenu.sintaxisMA2;
                    setMenu(null);
                    if (s !== null) void copiarTexto(s);
                  }}
                >
                  Copiar sintaxis MA2
                </button>
              )}
              {logEnMenu.textoOriginal !== null && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const t = logEnMenu.textoOriginal;
                    setMenu(null);
                    if (t !== null) {
                      setOrden(t);
                      setSugerenciasOcultas(true);
                      inputRef.current?.focus();
                    }
                  }}
                >
                  Editar en consola
                </button>
              )}
              <div className="menu-divisor" />
              <button
                type="button"
                role="menuitem"
                className="texto-peligro"
                onClick={() => {
                  const id = logEnMenu.id;
                  setMenu(null);
                  setLogs((prev) => prev.filter((item) => item.id !== id));
                }}
              >
                Eliminar
              </button>
            </>
          )}
        </div>
      )}

      {/* Único aviso crítico minimalista en cápsula flotante */}
      {avisoActivo !== null && (
        <aside className="aviso-flotante-contenedor" aria-live="polite">
          <div
            key={avisoActivo.id}
            className={`aviso-capsula aviso-${avisoActivo.nivel}`}
            role={avisoActivo.nivel === 'error' ? 'alert' : 'status'}
            onMouseEnter={pausarAviso}
            onMouseLeave={reanudarAviso}
          >
            <span className="aviso-punto" aria-hidden="true" />
            <span className="aviso-mensaje">{avisoActivo.mensaje}</span>
            <button
              type="button"
              className="aviso-cerrar"
              aria-label="Cerrar aviso"
              onClick={cerrarAviso}
            >
              ×
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
