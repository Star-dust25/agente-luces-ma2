import { useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { Palette } from '@phosphor-icons/react';
import type { DefinicionColorMA2 } from '../diccionario/TraductorLuces';
import type { InstantaneaGrupo, ResumenSeleccionGrupos } from '../servicios/operacionesCabina';
import type { TemaInterfaz } from '../tipos/ipc';
import { RuedaColores } from './RuedaColores';

const NIVELES_RAPIDOS = [0, 25, 50, 75, 100] as const;

const TECLAS_SLIDER_CONFIRMACION: ReadonlySet<string> = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

interface InfoColorSeleccion {
  readonly preset: string | null;
  readonly nombre: string | null;
  readonly hex: string | null;
}

interface PropiedadesPanelControlSeleccion {
  readonly resumenSeleccion: ResumenSeleccionGrupos;
  readonly grupos: Readonly<Record<string, InstantaneaGrupo>>;
  readonly gruposSeleccionados: readonly string[];
  readonly valorSlider: number;
  readonly catalogoColores: readonly DefinicionColorMA2[];
  readonly colorActivoSeleccion: InfoColorSeleccion;
  readonly ruedaAbierta: boolean;
  readonly botonRuedaRef: RefObject<HTMLButtonElement | null>;
  readonly tema: TemaInterfaz;
  readonly ruedaDisponible: boolean;
  readonly motivoRuedaNoDisponible: string;
  readonly alCambiarValorSlider: (valor: number) => void;
  readonly alConfirmarValorSlider: (valor: number) => void;
  readonly alAplicarIntensidadRapida: (porcentaje: number) => void;
  readonly alAplicarColor: (color: DefinicionColorMA2) => Promise<boolean>;
  readonly alAlternarRueda: (abierta: boolean | ((prev: boolean) => boolean)) => void;
}

export function PanelControlSeleccion({
  resumenSeleccion,
  grupos,
  gruposSeleccionados,
  valorSlider,
  catalogoColores,
  colorActivoSeleccion,
  ruedaAbierta,
  botonRuedaRef,
  tema,
  ruedaDisponible,
  motivoRuedaNoDisponible,
  alCambiarValorSlider,
  alConfirmarValorSlider,
  alAplicarIntensidadRapida,
  alAplicarColor,
  alAlternarRueda,
}: PropiedadesPanelControlSeleccion) {
  const [arrastrandoSlider, setArrastrandoSlider] = useState<boolean>(false);

  const intensidadComunSeleccion: number | null = (() => {
    if (gruposSeleccionados.length === 0) return null;
    const base = grupos[gruposSeleccionados[0]]?.intensidad;
    if (base === undefined) return null;
    const todosIguales = gruposSeleccionados.every((id) => grupos[id]?.intensidad === base);
    return todosIguales ? base : null;
  })();

  const nivelSegmentoActivo = arrastrandoSlider ? valorSlider : intensidadComunSeleccion;

  const estiloPanel = {
    ...(colorActivoSeleccion.hex !== null
      ? {
          '--color-panel-activo': colorActivoSeleccion.hex,
          '--opacidad-ambiente-panel': 0.08,
        }
      : { '--opacidad-ambiente-panel': 0 }),
  } as CSSProperties;

  const estiloSlider = {
    '--porcentaje-slider': `${valorSlider}%`,
    ...(colorActivoSeleccion.hex !== null
      ? { '--color-relleno-slider': colorActivoSeleccion.hex }
      : {}),
  } as CSSProperties;

  const etiquetaPastillaColor = (() => {
    if (colorActivoSeleccion.nombre === null) {
      return 'Sin filtro';
    }
    if (colorActivoSeleccion.preset !== null) {
      return `${colorActivoSeleccion.nombre} · ${colorActivoSeleccion.preset}`;
    }
    return colorActivoSeleccion.nombre;
  })();

  return (
    <section
      className="zona-control-seleccion"
      style={estiloPanel}
      aria-label="Control rápido de selección"
    >
      <div className="cabecera-control-seleccion">
        <div className="destino-seleccion">
          <span className="destino-badge">{resumenSeleccion.badge}</span>
          <span className="destino-nombre">{resumenSeleccion.titulo}</span>
        </div>

        <span className="destino-color-pastilla">
          <span
            className={`destino-color-muestra${colorActivoSeleccion.hex !== null ? ' activo' : ''}`}
            style={
              colorActivoSeleccion.hex !== null
                ? { backgroundColor: colorActivoSeleccion.hex }
                : undefined
            }
            aria-hidden="true"
          />
          <span>{etiquetaPastillaColor}</span>
        </span>
      </div>

      <div className="cuerpo-control-seleccion">
        {/* Columna Izquierda: Intensidad */}
        <div className="bloque-intensidad">
          <div className="parametro-cabecera">
            <span className="titulo-seccion">INTENSIDAD</span>
            <span className="lectura-fader">{valorSlider}%</span>
          </div>

          <div className="pista-segmentada" role="group" aria-label="Niveles rápidos">
            {NIVELES_RAPIDOS.map((nivel) => {
              const activo = nivelSegmentoActivo === nivel;
              return (
                <button
                  key={nivel}
                  type="button"
                  className={`segmento-nivel${activo ? ' activo' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => alAplicarIntensidadRapida(nivel)}
                >
                  {nivel}%
                </button>
              );
            })}
          </div>

          <div className="fader-consola">
            <div className="fader-contenedor">
              <input
                type="range"
                className="fader-precision"
                style={estiloSlider}
                min={0}
                max={100}
                step={1}
                value={valorSlider}
                aria-label={`Intensidad de ${resumenSeleccion.titulo}`}
                onPointerDown={(e) => {
                  setArrastrandoSlider(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onChange={(e) => alCambiarValorSlider(Number(e.target.value))}
                onPointerUp={(e) => {
                  if (!arrastrandoSlider) {
                    return;
                  }
                  setArrastrandoSlider(false);
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                  const valorFinal = Number(e.currentTarget.value);
                  alCambiarValorSlider(valorFinal);
                  alConfirmarValorSlider(valorFinal);
                }}
                onPointerCancel={(e) => {
                  if (!arrastrandoSlider) {
                    return;
                  }
                  setArrastrandoSlider(false);
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                  const valorFinal = Number(e.currentTarget.value);
                  alCambiarValorSlider(valorFinal);
                  alConfirmarValorSlider(valorFinal);
                }}
                onKeyUp={(e) => {
                  if (TECLAS_SLIDER_CONFIRMACION.has(e.key)) {
                    alConfirmarValorSlider(Number(e.currentTarget.value));
                  }
                }}
              />
            </div>
            <div className="fader-escala" aria-hidden="true">
              {NIVELES_RAPIDOS.map((marca) => (
                <span key={marca} className="fader-marca">
                  {marca}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Color */}
        <div className="bloque-color">
          <div className="parametro-cabecera">
            <span className="titulo-seccion">COLOR</span>
            <span className="lectura-secundaria">Pool 4</span>
          </div>

          <div className="paleta-presets-fila">
            <div className="paleta-presets" role="group" aria-label="Colores RF-05">
              {catalogoColores.map((color) => {
                const colorActivo = colorActivoSeleccion.preset === color.preset;
                return (
                  <button
                    key={color.id}
                    type="button"
                    className={`swatch-preset${colorActivo ? ' activo' : ''}`}
                    style={{ '--color-swatch': color.hex } as CSSProperties}
                    title={`${color.nombre} (${color.preset})`}
                    aria-label={`Aplicar ${color.nombre} a ${resumenSeleccion.titulo}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => void alAplicarColor(color)}
                  />
                );
              })}
            </div>

            <div className="rueda-anclaje">
              <button
                ref={botonRuedaRef}
                type="button"
                className={`btn-rueda-color${ruedaAbierta ? ' activo' : ''}`}
                aria-expanded={ruedaAbierta}
                aria-haspopup="dialog"
                aria-controls={ruedaAbierta ? 'rueda-colores-panel' : undefined}
                aria-label="Abrir selector circular de colores"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => alAlternarRueda((abierta) => !abierta)}
              >
                <Palette size={14} weight="duotone" aria-hidden="true" />
                <span
                  className="btn-rueda-muestra"
                  style={
                    colorActivoSeleccion.hex !== null
                      ? { background: colorActivoSeleccion.hex }
                      : undefined
                  }
                  aria-hidden="true"
                />
                <span>Rueda</span>
              </button>

              {ruedaAbierta && (
                <RuedaColores
                  ancla={botonRuedaRef.current}
                  tema={tema}
                  colores={catalogoColores}
                  colorInicial={colorActivoSeleccion.hex}
                  gruposDestino={resumenSeleccion.titulo}
                  disponible={ruedaDisponible}
                  motivoNoDisponible={motivoRuedaNoDisponible}
                  alAplicar={alAplicarColor}
                  alCerrar={(motivo) => {
                    alAlternarRueda(false);
                    if (motivo !== 'fuera') botonRuedaRef.current?.focus();
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
