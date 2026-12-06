import type { RefObject } from 'react';

export interface InfoEstadoConexionUI {
  readonly texto: string;
  readonly variante: 'exito' | 'ambar' | 'error';
  readonly detalle: string;
}

interface PropiedadesBarraSuperior {
  readonly sincronizando: boolean;
  readonly infoEstado: InfoEstadoConexionUI;
  readonly atajosAbiertos: boolean;
  readonly confirmandoBlackout: boolean;
  readonly atajosRef: RefObject<HTMLDivElement | null>;
  readonly alAlternarAtajos: (valor: boolean | ((prev: boolean) => boolean)) => void;
  readonly alReconectar: () => void;
  readonly alAbrirAjustes: () => void;
  readonly alAccionarBlackout: () => void;
}

export function BarraSuperiorConsola({
  sincronizando,
  infoEstado,
  atajosAbiertos,
  confirmandoBlackout,
  atajosRef,
  alAlternarAtajos,
  alReconectar,
  alAbrirAjustes,
  alAccionarBlackout,
}: PropiedadesBarraSuperior) {
  return (
    <header className="barra-superior">
      <div className="barra-superior-izquierda">
        <div className="marca-consola">
          <span className="marca-icono" aria-hidden="true" />
          <span className="marca-titulo">GrandMA2</span>
          <span className="marca-subtitulo">ClauCode Lights</span>
        </div>

        <span className="divisor-vertical" aria-hidden="true" />

        <div className="conexion-bloque">
          <span
            className={`estado-consola estado-${infoEstado.variante}`}
            role="status"
            title={infoEstado.detalle}
          >
            <span className="estado-punto" aria-hidden="true" />
            <span>{infoEstado.texto}</span>
          </span>

          <button
            type="button"
            className={`btn-icono-barra${sincronizando ? ' girando' : ''}`}
            onClick={alReconectar}
            disabled={sincronizando}
            aria-label="Reconectar consola"
            title="Reconectar consola"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="barra-superior-derecha">
        <div
          className="atajos-contenedor"
          ref={atajosRef}
          onMouseEnter={() => alAlternarAtajos(true)}
          onMouseLeave={() => alAlternarAtajos(false)}
        >
          <button
            type="button"
            className={`btn-icono-barra btn-atajos${atajosAbiertos ? ' activo' : ''}`}
            aria-label="Ver atajos de teclado"
            aria-expanded={atajosAbiertos}
            aria-controls={atajosAbiertos ? 'popover-atajos-teclado' : undefined}
            onClick={() => alAlternarAtajos((abierto) => !abierto)}
          >
            ?
          </button>

          {atajosAbiertos && (
            <div
              id="popover-atajos-teclado"
              className="popover-atajos"
              role="tooltip"
              aria-label="Atajos de teclado"
            >
              <div className="popover-atajos-cabecera">Atajos de Cabina</div>
              <div className="popover-atajos-fila">
                <span>Seleccionar grupo</span>
                <kbd>Alt + 1..6</kbd>
              </div>
              <div className="popover-atajos-fila">
                <span>Seleccionar todos</span>
                <kbd>Alt + 0</kbd>
              </div>
              <div className="popover-atajos-fila">
                <span>Enfocar consola</span>
                <kbd>Ctrl+K /</kbd>
              </div>
              <div className="popover-atajos-fila">
                <span>Mantener para hablar</span>
                <kbd>Alt + Espacio</kbd>
              </div>
              <div className="popover-atajos-fila">
                <span>Historial de órdenes</span>
                <kbd>↑ / ↓</kbd>
              </div>
            </div>
          )}
        </div>

        <button type="button" className="btn-barra-sutil" onClick={alAbrirAjustes}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
          <span>Ajustes</span>
        </button>

        <span className="divisor-vertical" aria-hidden="true" />

        <button
          type="button"
          className={`btn-blackout${confirmandoBlackout ? ' armado' : ''}`}
          onClick={alAccionarBlackout}
          title="Doble clic en 3.5 s para ejecutar apagón general"
        >
          <span className="btn-blackout-punto" aria-hidden="true" />
          <span>{confirmandoBlackout ? '¿Confirmar Blackout?' : 'Blackout'}</span>
        </button>
      </div>
    </header>
  );
}
