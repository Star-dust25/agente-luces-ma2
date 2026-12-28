import type { MouseEvent as ReactMouseEvent } from 'react';
import { useEffect, useState } from 'react';
import {
  Broom,
  DotsThreeVertical,
  FloppyDisk,
  Play,
  Pulse,
  SkipBack,
  Stop,
} from '@phosphor-icons/react';
import type { AccesoRapidoMA2, ComandoLuces } from '../tipos/ipc';
import type { EstadoEscenaCabina } from '../servicios/operacionesCabina';

export type NivelLogCabina = 'info' | 'exito' | 'advertencia' | 'error';

export interface RegistroLogCabina {
  readonly id: string;
  readonly hora: string;
  readonly nivel: NivelLogCabina;
  readonly titulo: string;
  readonly detalleEntrega?: string;
  readonly sintaxisMA2: string | null;
  readonly comandosPayload: readonly ComandoLuces[];
  readonly textoOriginal: string | null;
}

interface PropiedadesColumnaDerecha {
  readonly executorPorDefecto: number;
  readonly alCambiarExecutor: (executor: number) => void;
  readonly accesosRapidos: readonly AccesoRapidoMA2[];
  readonly accesosRapidosActivos: Readonly<Record<string, boolean>>;
  readonly alEjecutarAccesoRapido: (acceso: AccesoRapidoMA2) => void;
  readonly alGuardarEscena: (liberar: boolean) => void;
  readonly cueNumeroInput: string;
  readonly estadoEscena: EstadoEscenaCabina;
  readonly logs: readonly RegistroLogCabina[];
  readonly alCambiarCueNumero: (valor: string) => void;
  readonly alEjecutarAccionCue: (
    accion: 'siguiente' | 'anterior' | 'ir_cue' | 'detener'
  ) => void;
  readonly alLimpiarLogs: () => void;
  readonly alAbrirMenuLog: (evento: ReactMouseEvent<HTMLElement>, idLog: string) => void;
}

export function ColumnaDerechaConsola({
  executorPorDefecto,
  alCambiarExecutor,
  accesosRapidos,
  accesosRapidosActivos,
  alEjecutarAccesoRapido,
  alGuardarEscena,
  cueNumeroInput,
  estadoEscena,
  logs,
  alCambiarCueNumero,
  alEjecutarAccionCue,
  alLimpiarLogs,
  alAbrirMenuLog,
}: PropiedadesColumnaDerecha) {
  const [confirmandoGuardar, setConfirmandoGuardar] = useState(false);
  const [liberarTrasGuardar, setLiberarTrasGuardar] = useState(true);
  useEffect(() => {
    if (!confirmandoGuardar) return;
    const temporizador = window.setTimeout(() => setConfirmandoGuardar(false), 3500);
    const cancelarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setConfirmandoGuardar(false);
    };
    window.addEventListener('keydown', cancelarConEscape);
    return () => {
      window.clearTimeout(temporizador);
      window.removeEventListener('keydown', cancelarConEscape);
    };
  }, [confirmandoGuardar]);

  const cueNumero = Number(cueNumeroInput);
  const ajustarCue = (delta: number) => {
    const base = Number.isFinite(cueNumero) && cueNumero > 0 ? cueNumero : 1;
    alCambiarCueNumero(String(Math.max(1, base + delta)));
  };
  const ajustarExecutor = (delta: number) =>
    alCambiarExecutor(Math.min(210, Math.max(1, executorPorDefecto + delta)));
  const chipsExecutor = Array.from(new Set([1, 11, 14, 15, executorPorDefecto])).slice(0, 5);

  return (
    <aside className="columna-derecha">
      {/* Módulo Superior: Escenas (Transporte Hardware Compacto) */}
      <section className="modulo-escenas" aria-label="Control de escenas y cues">
        <div className="cabecera-escenas">
          <span className="titulo-seccion">ESCENAS</span>
          <span
            className={`estado-escena estado-escena-${estadoEscena.estado}`}
            role="status"
            aria-live="polite"
            title={
              estadoEscena.cue === null
                ? `Escenas ${estadoEscena.estado}`
                : `Escenas ${estadoEscena.estado} · Cue ${estadoEscena.cue}`
            }
          >
            {estadoEscena.estado === 'inactiva'
              ? 'Inactiva'
              : estadoEscena.estado === 'detenida'
                ? 'Detenida'
                : `Activa${estadoEscena.cue === null ? '' : ` · Cue ${estadoEscena.cue}`}`}
          </span>
        </div>

        <div className="fila-executor">
          <div className="segmentado-executor" role="group" aria-label="Executores frecuentes">
            {chipsExecutor.map((executor) => (
              <button
                type="button"
                key={executor}
                className={`segmento-exec${executor === executorPorDefecto ? ' activo' : ''}`}
                aria-pressed={executor === executorPorDefecto}
                onClick={() => alCambiarExecutor(executor)}
              >
                E{executor}
              </button>
            ))}
          </div>
          <div className="stepper-grupo">
            <span className="stepper-etiqueta">EXEC</span>
            <div
              className="stepper stepper-executor"
              onWheel={(evento) => {
                evento.preventDefault();
                ajustarExecutor(evento.deltaY < 0 ? 1 : -1);
              }}
            >
              <button type="button" onClick={() => ajustarExecutor(-1)} aria-label="Disminuir executor">−</button>
              <span className="stepper-valor" aria-label={`Executor activo ${executorPorDefecto}`}>{executorPorDefecto}</span>
              <button type="button" onClick={() => ajustarExecutor(1)} aria-label="Aumentar executor">+</button>
            </div>
          </div>
        </div>

        <div className="transporte-escenas">
          <button
            type="button"
            className="btn-transporte"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { alEjecutarAccionCue('anterior'); ajustarCue(-1); }}
            title={`Retroceder escena (Executor ${executorPorDefecto})`}
          >
            <SkipBack size={14} weight="duotone" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          <button
            type="button"
            className={`btn-primario btn-transporte-principal${estadoEscena.estado === 'detenida' ? ' transporte-reiniciar' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { alEjecutarAccionCue('siguiente'); ajustarCue(1); }}
            title={`${estadoEscena.estado === 'detenida' ? 'Iniciar' : 'Siguiente'} escena (Executor ${executorPorDefecto})`}
          >
            <Play size={14} weight="fill" aria-hidden="true" />
            <span>{estadoEscena.estado === 'detenida' ? 'Iniciar' : 'Siguiente'}</span>
          </button>

          <button
            type="button"
            className={`btn-transporte btn-detener-escena${estadoEscena.estado === 'detenida' ? ' activo' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('detener')}
            title={`Detener secuencia (Executor ${executorPorDefecto})`}
          >
            <Stop size={14} weight="duotone" aria-hidden="true" />
            <span>Detener</span>
          </button>
        </div>

        <div className="subtarjeta-cue">
          <div className="fila-cue-acciones">
            <div className="stepper-grupo">
              <label htmlFor="cue-numero" className="stepper-etiqueta">CUE</label>
              <div className="stepper stepper-cue">
                <button type="button" onClick={() => ajustarCue(-1)} aria-label="Disminuir cue">−</button>
                <input
                  id="cue-numero"
                  inputMode="decimal"
                  aria-label="Número de escena"
                  value={cueNumeroInput}
                  onChange={(evento) => alCambiarCueNumero(evento.target.value)}
                  onKeyDown={(evento) => {
                    if (evento.key === 'Enter') {
                      evento.preventDefault();
                      alEjecutarAccionCue('ir_cue');
                    }
                  }}
                />
                <button type="button" onClick={() => ajustarCue(1)} aria-label="Aumentar cue">+</button>
              </div>
              <button
                type="button"
                className="btn-ir-escena"
                onClick={() => alEjecutarAccionCue('ir_cue')}
                title="Ir a cue"
              >
                ↵ Ir
              </button>
            </div>

            {confirmandoGuardar ? (
              <button
                type="button"
                className="btn-guardar-cue confirmando"
                onClick={() => { alGuardarEscena(liberarTrasGuardar); setConfirmandoGuardar(false); ajustarCue(1); }}
                title="Pulsa otra vez dentro de 3,5 s para confirmar Store; Escape cancela"
              >
                <FloppyDisk size={14} weight="duotone" aria-hidden="true" />
                <span>Confirmar</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-guardar-cue"
                onClick={() => setConfirmandoGuardar(true)}
                title="Guardar escena actual (doble confirmación)"
              >
                <FloppyDisk size={14} weight="duotone" aria-hidden="true" />
                <span>Guardar</span>
              </button>
            )}
          </div>

          <label className="fila-cue-opcion">
            <span className="switch-cabina">
              <input
                type="checkbox"
                role="switch"
                className="switch-input-oculto"
                checked={liberarTrasGuardar}
                onChange={(evento) => setLiberarTrasGuardar(evento.target.checked)}
              />
              <span className="switch-pista" aria-hidden="true">
                <span className="switch-pulgar" />
              </span>
            </span>
            <span className="switch-etiqueta">Liberar programador al guardar</span>
          </label>
        </div>

        {accesosRapidos.length > 0 && (
          <div className="bloque-accesos-rapidos" aria-label="Accesos rápidos de cabina">
            <span className="titulo-accesos">ACCESOS RÁPIDOS</span>
            <div className="rejilla-accesos">
              {accesosRapidos.slice(0, 4).map((acceso) => {
                const activo = accesosRapidosActivos[acceso.id] === true;
                return (
                  <button
                    type="button"
                    key={acceso.id}
                    className={`btn-acceso-rapido${activo ? ' activo' : ''}`}
                    aria-pressed={activo}
                    title={`E${acceso.executor} · ${activo ? 'Encendido' : 'Apagado'}`}
                    onClick={() => alEjecutarAccesoRapido(acceso)}
                  >
                    <span className="acceso-nombre">{acceso.nombre}</span>
                    <span className="acceso-exec">E{acceso.executor}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Módulo Inferior: Actividad (Bitácora de Cabina) */}
      <section className="modulo-actividad" aria-label="Bitácora de actividad">
        <div className="cabecera-actividad">
          <div className="actividad-identidad">
            <span className="titulo-seccion">ACTIVIDAD</span>
            {logs.length > 0 && <span className="contador-logs">{logs.length}</span>}
          </div>

          <div className="acciones-actividad">
            {logs.length > 0 && (
              <button
                type="button"
                className="btn-accion-bitacora"
                onMouseDown={(e) => e.preventDefault()}
                onClick={alLimpiarLogs}
                title="Vaciar lista visual de logs"
              >
                <Broom size={13} weight="duotone" aria-hidden="true" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        <div className="lista-actividad" aria-live="polite">
          {logs.length === 0 ? (
            <div className="actividad-vacia">
              <Pulse size={18} weight="duotone" aria-hidden="true" />
              <span>Sin actividad reciente</span>
            </div>
          ) : (
            logs.map((log, indice) => {
              const tooltipFila =
                log.detalleEntrega !== undefined
                  ? `${log.titulo} — ${log.detalleEntrega}`
                  : log.titulo;

              return (
                <div
                  key={log.id}
                  className={`item-actividad nivel-${log.nivel}${indice === 0 ? ' item-actividad-reciente' : ''}`}
                  title={tooltipFila}
                  onContextMenu={(e) => alAbrirMenuLog(e, log.id)}
                >
                  <div className="item-cuerpo">
                    <div className="item-fila-principal">
                      <span className="item-titulo">{log.titulo}</span>
                      <span className="item-hora">{log.hora}</span>
                    </div>
                    {log.sintaxisMA2 !== null && (
                      <code className="item-sintaxis">{log.sintaxisMA2}</code>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-icono-fila"
                    aria-label="Opciones de evento"
                    onClick={(e) => alAbrirMenuLog(e, log.id)}
                  >
                    <DotsThreeVertical size={15} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </aside>
  );
}
