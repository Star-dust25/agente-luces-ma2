import { useEffect } from 'react';
import { Eraser, X } from '@phosphor-icons/react';

interface PropiedadesModalConfirmarLiberar {
  readonly alCancelar: () => void;
  readonly alConfirmar: () => void;
}

/**
 * Modal de confirmación obligatoria antes de enviar ClearAll a GrandMA2.
 */
export function ModalConfirmarLiberar({
  alCancelar,
  alConfirmar,
}: PropiedadesModalConfirmarLiberar) {
  useEffect(() => {
    const manejarTeclado = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        alCancelar();
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [alCancelar]);

  return (
    <div
      className="modal-fondo"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-liberar"
      onClick={alCancelar}
    >
      <div
        className="modal-caja modal-confirmacion"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="modal-cabecera">
          <div className="modal-cabecera-titulo-icono">
            <span className="modal-icono-advertencia" aria-hidden="true">
              <Eraser size={18} weight="duotone" />
            </span>
            <div>
              <h2 id="titulo-modal-liberar">¿Liberar el programador?</h2>
              <p className="texto-secundario">Confirmación de seguridad en cabina</p>
            </div>
          </div>

          <button
            type="button"
            className="btn-icono-barra"
            aria-label="Cerrar confirmación"
            onClick={alCancelar}
          >
            <X size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="modal-confirmacion-cuerpo">
          <p>
            Se enviará <code className="codigo-inline-ma2">ClearAll</code> a GrandMA2, soltando
            los valores manuales de intensidad y color para que las escenas activas retomen el
            control del escenario.
          </p>
        </div>

        <div className="modal-pie">
          <button type="button" className="btn-secundario" onClick={alCancelar}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-confirmar-liberar"
            onClick={alConfirmar}
            autoFocus
          >
            <Eraser size={14} weight="duotone" aria-hidden="true" />
            <span>Sí, liberar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
