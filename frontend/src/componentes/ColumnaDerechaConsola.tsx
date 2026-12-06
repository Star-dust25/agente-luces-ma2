import type { MouseEvent as ReactMouseEvent } from 'react';
import type { ComandoLuces } from '../tipos/ipc';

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
  readonly cueNumeroInput: string;
  readonly logs: readonly RegistroLogCabina[];
  readonly etiquetaDeshacer: string | null;
  readonly alCambiarCueNumero: (valor: string) => void;
  readonly alEjecutarAccionCue: (accion: 'siguiente' | 'anterior' | 'ir_cue' | 'detener') => void;
  readonly alDeshacer: () => void;
  readonly alLimpiarLogs: () => void;
  readonly alAbrirMenuLog: (evento: ReactMouseEvent<HTMLElement>, idLog: string) => void;
}

export function ColumnaDerechaConsola({
  executorPorDefecto,
  cueNumeroInput,
  logs,
  etiquetaDeshacer,
  alCambiarCueNumero,
  alEjecutarAccionCue,
  alDeshacer,
  alLimpiarLogs,
  alAbrirMenuLog,
}: PropiedadesColumnaDerecha) {
  return (
    <aside className="columna-derecha">
      {/* Módulo Superior: Escenas (Playback Compacto) */}
      <section className="modulo-escenas" aria-label="Control de escenas y cues">
        <div className="cabecera-escenas">
          <div className="escenas-identidad">
            <span className="titulo-seccion" title={`Executor activo: ${executorPorDefecto}`}>
              ESCENAS
            </span>
            <span className="etiqueta-executor">Exec {executorPorDefecto}</span>
          </div>

          <div className="salto-escena">
            <label htmlFor="cue-numero" className="salto-escena-label">
              Ir a
            </label>
            <input
              id="cue-numero"
              type="text"
              inputMode="decimal"
              className="input-escena"
              aria-label="Número de escena"
              value={cueNumeroInput}
              onChange={(e) => alCambiarCueNumero(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  alEjecutarAccionCue('ir_cue');
                }
              }}
              placeholder="1"
            />
            <button
              type="button"
              className="btn-ir-escena"
              disabled={cueNumeroInput.trim().length === 0}
              onClick={() => alEjecutarAccionCue('ir_cue')}
            >
              Ir
            </button>
          </div>
        </div>

        <div className="transporte-escenas">
          <button
            type="button"
            className="btn-transporte"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('anterior')}
            title={`Retroceder escena (Executor ${executorPorDefecto})`}
          >
            ◀ Anterior
          </button>

          <button
            type="button"
            className="btn-primario btn-transporte-principal"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('siguiente')}
            title={`Siguiente escena (Executor ${executorPorDefecto})`}
          >
            ▶ Siguiente
          </button>

          <button
            type="button"
            className="btn-transporte btn-detener-escena"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alEjecutarAccionCue('detener')}
            title={`Detener secuencia (Executor ${executorPorDefecto})`}
          >
            ■ Detener
          </button>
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
            {etiquetaDeshacer !== null && (
              <button
                type="button"
                className="btn-accion-bitacora"
                onClick={alDeshacer}
                title={`Deshacer: ${etiquetaDeshacer}`}
              >
                Deshacer
              </button>
            )}
            {logs.length > 0 && (
              <button
                type="button"
                className="btn-accion-bitacora"
                onClick={alLimpiarLogs}
                title="Vaciar lista visual de logs"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="lista-actividad" aria-live="polite">
          {logs.length === 0 ? (
            <div className="actividad-vacia">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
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
                  <span className="item-punto" aria-hidden="true" />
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
                    ⋮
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
