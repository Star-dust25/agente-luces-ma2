import type { MouseEvent as ReactMouseEvent } from 'react';
import {
  ArrowElbowDownLeft,
  Broom,
  DotsThreeVertical,
  Play,
  Pulse,
  SkipBack,
  Stop,
} from '@phosphor-icons/react';
import type { ComandoLuces } from '../tipos/ipc';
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
  readonly cueNumeroInput: string;
  readonly estadoEscena: EstadoEscenaCabina;
  readonly logs: readonly RegistroLogCabina[];
  readonly alCambiarCueNumero: (valor: string) => void;
  readonly alEjecutarAccionCue: (accion: 'siguiente' | 'anterior' | 'ir_cue' | 'detener') => void;
  readonly alLimpiarLogs: () => void;
  readonly alAbrirMenuLog: (evento: ReactMouseEvent<HTMLElement>, idLog: string) => void;
}

export function ColumnaDerechaConsola({
  executorPorDefecto,
  cueNumeroInput,
  estadoEscena,
  logs,
  alCambiarCueNumero,
  alEjecutarAccionCue,
  alLimpiarLogs,
  alAbrirMenuLog,
}: PropiedadesColumnaDerecha) {
  return (
    <aside className="columna-derecha">
      {/* Módulo Superior: Escenas (Transporte Hardware Compacto) */}
      <section className="modulo-escenas" aria-label="Control de escenas y cues">
        <div className="cabecera-escenas">
          <div className="escenas-identidad">
            <span className="titulo-seccion" title={`Executor activo: ${executorPorDefecto}`}>
              ESCENAS
            </span>
            <span className="etiqueta-executor">Exec {executorPorDefecto}</span>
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
              <ArrowElbowDownLeft size={12} weight="bold" aria-hidden="true" />
              <span>Ir</span>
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
