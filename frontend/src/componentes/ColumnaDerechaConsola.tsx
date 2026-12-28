import type { MouseEvent as ReactMouseEvent } from 'react';
import { useEffect, useState } from 'react';
import {
  ArrowElbowDownLeft,
  Broom,
  DotsThreeVertical,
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
  readonly alEjecutarAccesoRapido: (acceso: AccesoRapidoMA2) => void;
  readonly alGuardarEscena: (liberar: boolean) => void;
  readonly cueNumeroInput: string;
  readonly estadoEscena: EstadoEscenaCabina;
  readonly logs: readonly RegistroLogCabina[];
  readonly alCambiarCueNumero: (valor: string) => void;
  readonly alEjecutarAccionCue: (
    accion: 'siguiente' | 'anterior' | 'ir_cue' | 'detener',
    fadeSegundos?: number
  ) => void;
  readonly alLimpiarLogs: () => void;
  readonly alAbrirMenuLog: (evento: ReactMouseEvent<HTMLElement>, idLog: string) => void;
}

export function ColumnaDerechaConsola({
  executorPorDefecto,
  alCambiarExecutor,
  accesosRapidos,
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
  const [fadeSegundos, setFadeSegundos] = useState('0');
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

  const fadeNormalizado = Number(fadeSegundos);
  const fadeValido =
    fadeSegundos.trim().length > 0 &&
    Number.isFinite(fadeNormalizado) &&
    fadeNormalizado >= 0 &&
    fadeNormalizado <= 60 &&
    Math.abs(fadeNormalizado * 10 - Math.round(fadeNormalizado * 10)) < 0.000001;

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

        <div className="controles-escenas">
          <label className="control-escena control-executor">
            <span>Exec</span>
            <input
              type="number"
              min={1}
              max={210}
              step={1}
              value={executorPorDefecto}
              onChange={(evento) => {
                const valor = Number(evento.target.value);
                if (Number.isInteger(valor) && valor >= 1 && valor <= 210) {
                  alCambiarExecutor(valor);
                }
              }}
              aria-label="Executor activo"
            />
          </label>

          <div className="control-escena control-cue">
            <label htmlFor="cue-numero">Cue</label>
            <input
              id="cue-numero"
              type="number"
              min={1}
              step={0.1}
              className="input-escena"
              aria-label="Número de escena"
              value={cueNumeroInput}
              onChange={(e) => alCambiarCueNumero(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (fadeValido) alEjecutarAccionCue('ir_cue', fadeNormalizado > 0 ? fadeNormalizado : undefined);
                }
              }}
              placeholder="1"
            />
            <button
              type="button"
              className="btn-ir-escena"
              disabled={cueNumeroInput.trim().length === 0 || !fadeValido}
              onClick={() =>
                alEjecutarAccionCue('ir_cue', fadeNormalizado > 0 ? fadeNormalizado : undefined)
              }
            >
              <ArrowElbowDownLeft size={12} weight="bold" aria-hidden="true" />
              <span>Ir</span>
            </button>
          </div>

          <label className="control-escena control-fade">
            <span>Fade (s)</span>
            <input
              type="number"
              min={0}
              max={60}
              step={0.1}
              value={fadeSegundos}
              onChange={(evento) => setFadeSegundos(evento.target.value)}
              aria-invalid={!fadeValido}
              aria-label="Fade en segundos"
            />
          </label>

          {accesosRapidos.length > 0 && (
            <div className="accesos-rapidos" aria-label="Accesos rápidos de cabina">
              {accesosRapidos.slice(0, 4).map((acceso) => (
                <button type="button" key={acceso.id} onClick={() => alEjecutarAccesoRapido(acceso)}>
                  {acceso.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="transporte-escenas">
          <button
            type="button"
            className="btn-transporte"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('anterior')}
            title={`Retroceder escena (Executor ${executorPorDefecto})`}
          >
            <SkipBack size={13} weight="duotone" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          <button
            type="button"
            className={`btn-primario btn-transporte-principal${estadoEscena.estado === 'detenida' ? ' transporte-reiniciar' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('siguiente')}
            title={`${estadoEscena.estado === 'detenida' ? 'Iniciar' : 'Siguiente'} escena (Executor ${executorPorDefecto})`}
          >
            <Play size={13} weight="fill" aria-hidden="true" />
            <span>{estadoEscena.estado === 'detenida' ? 'Iniciar' : 'Siguiente'}</span>
          </button>

          <button
            type="button"
            className={`btn-transporte btn-detener-escena${estadoEscena.estado === 'detenida' ? ' activo' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('detener')}
            title={`Detener secuencia (Executor ${executorPorDefecto})`}
          >
            <Stop size={13} weight="duotone" aria-hidden="true" />
            <span>Detener</span>
          </button>
        </div>

        <div className="guardar-escena">
          <label>
            <input type="checkbox" checked={liberarTrasGuardar} onChange={(evento) => setLiberarTrasGuardar(evento.target.checked)} />
            Liberar
          </label>
          {confirmandoGuardar ? (
            <button type="button" onClick={() => { alGuardarEscena(liberarTrasGuardar); setConfirmandoGuardar(false); }}>
              Confirmar Guardar
            </button>
          ) : (
            <button type="button" onClick={() => setConfirmandoGuardar(true)}>Guardar</button>
          )}
        </div>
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
