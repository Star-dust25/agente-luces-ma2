import type { RefObject } from 'react';
import { ArrowsClockwise, GearSix, Power, Question } from '@phosphor-icons/react';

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
  readonly alAbrirManual: () => void;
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
  alAbrirManual,
}: PropiedadesBarraSuperior) {
  return (
    <header className="barra-superior">
      <div className="barra-superior-izquierda">
        <div className="marca-consola">
          <span className="marca-icono" aria-hidden="true" />
          <span className="marca-titulo">ClauCode Lights</span>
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
            <ArrowsClockwise size={15} weight="duotone" aria-hidden="true" />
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
            <Question size={15} weight="duotone" aria-hidden="true" />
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
              <button
                type="button"
                className="btn-abrir-manual"
                onClick={() => {
                  alAlternarAtajos(false);
                  alAbrirManual();
                }}
              >
                Abrir Manual completo
              </button>
            </div>
          )}
        </div>

        <button type="button" className="btn-barra-sutil" onClick={alAbrirAjustes}>
          <GearSix size={14} weight="duotone" aria-hidden="true" />
          <span>Ajustes</span>
        </button>

        <span className="divisor-vertical" aria-hidden="true" />

        <button
          type="button"
          className={`btn-blackout${confirmandoBlackout ? ' armado' : ''}`}
          onClick={alAccionarBlackout}
          title="Doble clic en 3.5 s para ejecutar apagón general"
        >
          <Power size={13} weight="bold" className="btn-blackout-icono" aria-hidden="true" />
          <span>{confirmandoBlackout ? '¿Confirmar Blackout?' : 'Blackout'}</span>
        </button>
      </div>
    </header>
  );
}
