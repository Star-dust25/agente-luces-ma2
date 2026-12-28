import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import { ArrowElbowDownLeft, Microphone, X } from '@phosphor-icons/react';
import type { ResultadoInterpretacion } from '../diccionario/TraductorLuces';

export type EstadoVozCabina = 'inactivo' | 'escuchando' | 'transcribiendo';

interface PropiedadesBarraComandos {
  readonly orden: string;
  readonly enviandoTexto: boolean;
  readonly interpretacion: ResultadoInterpretacion | null;
  readonly sugerenciasActivas: readonly string[];
  readonly indiceSugerenciaSeleccionada: number;
  readonly correccionesActivas: readonly { texto: string; vistaPrevia: string }[];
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
  indiceSugerenciaSeleccionada,
  correccionesActivas,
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

      {/* Bahía de comandos hardware (~48px fijo, cero saltos) */}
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
          <Microphone size={14} weight="duotone" className="icono-mic" aria-hidden="true" />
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
            <X size={13} weight="bold" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="btn-primario btn-ejecutar-comando"
          onClick={alEjecutarOrden}
          disabled={!tieneTexto || enviandoTexto}
        >
          <ArrowElbowDownLeft size={13} weight="bold" aria-hidden="true" />
          <span>{enviandoTexto ? 'Enviando...' : 'Ejecutar'}</span>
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
              <div className="lista-autocompletar">
                {sugerenciasActivas.map((sugerencia, indice) => (
                  <button
                    type="button"
                    key={sugerencia}
                    className={`sugerencia-autocompletar${indice === indiceSugerenciaSeleccionada ? ' seleccionada' : ''}`}
                    onClick={() => alAplicarSugerencia(sugerencia)}
                    title="Autocompletar"
                  >
                    {indice === indiceSugerenciaSeleccionada && <kbd className="kbd-inline">Tab</kbd>}
                    <span>{sugerencia}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {tieneTexto && correccionesActivas.length > 0 && (
        <div className="recuadro-quisiste-decir" role="status">
          <strong>¿Quisiste decir...?</strong>
          <span>La orden no coincidió exactamente.</span>
          <div className="chips-correccion">
            {correccionesActivas.map((correccion) => (
              <button type="button" key={correccion.texto} onClick={() => alAplicarSugerencia(correccion.texto)}>
                <span>{correccion.texto}</span>
                <code>{correccion.vistaPrevia}</code>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
