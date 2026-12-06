import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import type { ResultadoInterpretacion } from '../diccionario/TraductorLuces';

export type EstadoVozCabina = 'inactivo' | 'escuchando' | 'transcribiendo';

interface PropiedadesBarraComandos {
  readonly orden: string;
  readonly enviandoTexto: boolean;
  readonly interpretacion: ResultadoInterpretacion | null;
  readonly sugerenciasActivas: readonly string[];
  readonly ejemplosRapidos: readonly string[];
  readonly estadoVoz: EstadoVozCabina;
  readonly nivelVoz: number;
  readonly progresoVoz: string | null;
  readonly errorVozReciente: string | null;
  readonly inputRef: RefObject<HTMLTextAreaElement | null>;
  readonly alCambiarOrden: (nuevoTexto: string) => void;
  readonly alManejarTecladoOrden: (evento: ReactKeyboardEvent<HTMLTextAreaElement>) => void;
  readonly alLimpiarOrden: () => void;
  readonly alEjecutarOrden: () => void;
  readonly alAplicarSugerencia: (texto: string) => void;
  readonly alPointerDownMic: () => void;
  readonly alPointerUpMic: () => void;
  readonly alPointerCancelMic: () => void;
  readonly alKeyDownMic: (evento: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function extraerPorcentajeProgreso(texto: string | null): number | null {
  if (texto === null) return null;
  const coincidencia = /(\d+)\s*%/.exec(texto);
  if (!coincidencia) return null;
  const valor = Number(coincidencia[1]);
  return Number.isFinite(valor) ? Math.max(0, Math.min(100, valor)) : null;
}

export function BarraComandosConsola({
  orden,
  enviandoTexto,
  interpretacion,
  sugerenciasActivas,
  ejemplosRapidos,
  estadoVoz,
  nivelVoz,
  progresoVoz,
  errorVozReciente,
  inputRef,
  alCambiarOrden,
  alManejarTecladoOrden,
  alLimpiarOrden,
  alEjecutarOrden,
  alAplicarSugerencia,
  alPointerDownMic,
  alPointerUpMic,
  alPointerCancelMic,
  alKeyDownMic,
}: PropiedadesBarraComandos) {
  const porcentajeWhisper = extraerPorcentajeProgreso(progresoVoz);
  const mostrarEstadoVoz =
    (estadoVoz === 'transcribiendo' && progresoVoz !== null) ||
    (estadoVoz === 'inactivo' && errorVozReciente !== null);
  const textoEstadoVoz = estadoVoz === 'transcribiendo' ? progresoVoz : errorVozReciente;

  const tieneTexto = orden.trim().length > 0;

  return (
    <section className="zona-consola-ordenes" aria-label="Orden de Iluminación">
      <div className="cabecera-seccion">
        <span className="titulo-seccion">ORDEN DE ILUMINACIÓN</span>
        {mostrarEstadoVoz && textoEstadoVoz !== null && (
          <span
            className={`estado-voz-linea${estadoVoz === 'inactivo' ? ' error' : ''}`}
            role="status"
            title={textoEstadoVoz}
          >
            {textoEstadoVoz}
          </span>
        )}
      </div>

      {/* Command Bar Spotlight / Raycast (~48px fijo, cero saltos) */}
      <div className={`barra-comando${estadoVoz === 'escuchando' ? ' grabando' : ''}`}>
        <button
          type="button"
          className={`boton-hablar ${estadoVoz}`}
          onPointerDown={alPointerDownMic}
          onPointerUp={alPointerUpMic}
          onPointerCancel={alPointerCancelMic}
          onKeyDown={alKeyDownMic}
          disabled={estadoVoz === 'transcribiendo'}
          title="Mantén presionado o usa Alt+Espacio para dictar"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="icono-mic"
            aria-hidden="true"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
          <span>
            {estadoVoz === 'escuchando'
              ? 'Escuchando...'
              : estadoVoz === 'transcribiendo'
                ? 'Transcribiendo...'
                : 'Hablar'}
          </span>
          {estadoVoz === 'escuchando' && (
            <span className="medidor-mic-inline" aria-label="Nivel de micrófono">
              <span
                className="medidor-mic-relleno"
                style={{ width: `${nivelVoz}%` }}
              />
            </span>
          )}
        </button>

        <textarea
          ref={inputRef}
          rows={1}
          className="entrada-comando"
          value={orden}
          onChange={(e) => alCambiarOrden(e.target.value)}
          onKeyDown={alManejarTecladoOrden}
          placeholder='Escribe o dicta una orden, ej. "Frontales al 70% en azul"'
          maxLength={220}
          aria-label="Instrucción de iluminación"
        />

        {orden.length > 0 && (
          <button
            type="button"
            className="btn-limpiar-comando"
            onClick={alLimpiarOrden}
            aria-label="Limpiar orden"
            title="Limpiar orden (Esc)"
          >
            ×
          </button>
        )}

        <button
          type="button"
          className="btn-primario btn-ejecutar-comando"
          onClick={alEjecutarOrden}
          disabled={!tieneTexto || enviandoTexto}
        >
          {enviandoTexto ? 'Enviando...' : 'Ejecutar'}
        </button>

        {estadoVoz === 'transcribiendo' && (
          <span
            className={`progreso-whisper-linea${porcentajeWhisper === null ? ' indeterminado' : ''}`}
            style={porcentajeWhisper !== null ? { width: `${porcentajeWhisper}%` } : undefined}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Franja inferior de altura estrictamente fija (26px, CLS = 0) */}
      <div className="franja-comando-fija">
        {!tieneTexto ? (
          <div className="fila-ejemplos-fija">
            <span className="sugerencias-prefijo">Ejemplos:</span>
            {ejemplosRapidos.map((ejemplo) => (
              <button
                key={ejemplo}
                type="button"
                className="sugerencia-enlace"
                onClick={() => alAplicarSugerencia(ejemplo)}
              >
                {ejemplo}
              </button>
            ))}
          </div>
        ) : (
          <div className="fila-previa-fija">
            <div className="previa-contenido">
              {interpretacion !== null && interpretacion.exito && interpretacion.sintaxisMA2 !== null ? (
                <>
                  <span className="previa-flecha" aria-hidden="true">→</span>
                  <span className="previa-accion">{interpretacion.etiquetaAccion}</span>
                  <code className="previa-codigo">{interpretacion.sintaxisMA2}</code>
                </>
              ) : (
                <span className="previa-motivo">
                  {interpretacion?.mensajeError ?? 'Escribe una instrucción válida'}
                </span>
              )}
            </div>

            {sugerenciasActivas.length > 0 && (
              <button
                type="button"
                className="sugerencia-autocompletar"
                onClick={() => alAplicarSugerencia(sugerenciasActivas[0])}
                title="Autocompletar con Tab"
              >
                <kbd className="kbd-inline">Tab</kbd>
                <span>{sugerenciasActivas[0]}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
