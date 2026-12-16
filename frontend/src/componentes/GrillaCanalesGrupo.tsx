import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import {
  Aperture,
  ArrowsInLineHorizontal,
  ArrowUUpLeft,
  Crosshair,
  Eraser,
  LampPendant,
  LightbulbFilament,
  Power,
  SunHorizon,
  UsersThree,
  type Icon,
} from '@phosphor-icons/react';
import type { DefinicionGrupoMA2 } from '../diccionario/TraductorLuces';
import { alternarSeleccionGrupo, type InstantaneaGrupo } from '../servicios/operacionesCabina';

interface PropiedadesGrillaCanales {
  readonly catalogoGrupos: readonly DefinicionGrupoMA2[];
  readonly grupos: Readonly<Record<string, InstantaneaGrupo>>;
  readonly gruposSeleccionados: readonly string[];
  readonly todosSeleccionados: boolean;
  readonly confirmandoLiberar: boolean;
  readonly cantidadDeshacer: number;
  readonly etiquetaDeshacer: string | null;
  readonly alSeleccionarGrupos: (ids: readonly string[]) => void;
  readonly alAlternarGrupoRapido: (idGrupo: string, porcentaje: number) => void;
  readonly alDeshacer: () => void;
  readonly alLiberarProgramador: () => void;
  readonly alAbrirMenuGrupo: (evento: ReactMouseEvent<HTMLElement>, idGrupo: string) => void;
}

function normalizarNombreRol(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Asigna el icono hardware representativo acorde al rol escénico de cada grupo,
 * devolviendo un icono base neutro cuando el operador personaliza el nombre.
 */
function resolverIconoGrupo(nombreGrupo: string): Icon {
  const rol = normalizarNombreRol(nombreGrupo);
  if (/frontal|recorte|fresnel|pc\b/.test(rol)) {
    return LampPendant;
  }
  if (/contra|trasera|silueta|backlight/.test(rol)) {
    return SunHorizon;
  }
  if (/lateral|calle|boom|side/.test(rol)) {
    return ArrowsInLineHorizontal;
  }
  if (/wash|bano|escenario|general/.test(rol)) {
    return Aperture;
  }
  if (/cabeza|movil|moving|beam|spot|robot/.test(rol)) {
    return Crosshair;
  }
  if (/publico|blinder|cegador|audiencia|platea/.test(rol)) {
    return UsersThree;
  }
  return LightbulbFilament;
}

export function GrillaCanalesGrupo({
  catalogoGrupos,
  grupos,
  gruposSeleccionados,
  todosSeleccionados,
  confirmandoLiberar,
  cantidadDeshacer,
  etiquetaDeshacer,
  alSeleccionarGrupos,
  alAlternarGrupoRapido,
  alDeshacer,
  alLiberarProgramador,
  alAbrirMenuGrupo,
}: PropiedadesGrillaCanales) {
  const etiquetaContador = todosSeleccionados
    ? 'Todos activos'
    : gruposSeleccionados.length === 1
      ? '1 seleccionado'
      : `${gruposSeleccionados.length} seleccionados`;

  return (
    <section className="zona-grupos" aria-label="Grupos de luces">
      <div className="cabecera-seccion">
        <span className="titulo-seccion">GRUPOS</span>
        <div className="cabecera-seccion-derecha">
          <span className="contador-seleccion">{etiquetaContador}</span>
          <button
            type="button"
            className={`btn-todos-canales${todosSeleccionados ? ' activo' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alSeleccionarGrupos(catalogoGrupos.map((g) => g.id))}
            title={`Seleccionar todos los grupos G1–G${catalogoGrupos.length} (Alt + 0)`}
          >
            Todos (G1–G{catalogoGrupos.length})
          </button>
          <button
            type="button"
            className="btn-deshacer-grupos"
            disabled={cantidadDeshacer === 0}
            onMouseDown={(e) => e.preventDefault()}
            onClick={alDeshacer}
            title={
              etiquetaDeshacer === null
                ? 'No hay cambios de grupos que deshacer'
                : `Deshacer: ${etiquetaDeshacer}`
            }
          >
            <ArrowUUpLeft size={12} weight="bold" aria-hidden="true" />
            <span>Deshacer</span>
            <span className="contador-deshacer">{cantidadDeshacer}</span>
          </button>
          <button
            type="button"
            className={`btn-liberar-programador${confirmandoLiberar ? ' confirmando' : ''}`}
            aria-pressed={confirmandoLiberar}
            onMouseDown={(e) => e.preventDefault()}
            onClick={alLiberarProgramador}
            title={
              confirmandoLiberar
                ? 'Pulsa otra vez dentro de 3,5 s para enviar ClearAll; Escape cancela'
                : 'Pulsa para armar la liberación del programador durante 3,5 s'
            }
          >
            <Eraser size={13} weight="duotone" aria-hidden="true" />
            <span>{confirmandoLiberar ? '¿Confirmar?' : 'Liberar'}</span>
          </button>
        </div>
      </div>

      <div className="rejilla-canales">
        {catalogoGrupos.map((g) => {
          const estado = grupos[g.id];
          const nombreGrupo = estado?.nombre ?? g.nombre;
          const intensidad = estado?.intensidad ?? 0;
          const encendido = intensidad > 0;
          const seleccionado = gruposSeleccionados.includes(g.id);
          const colorHex = estado?.colorHex ?? null;
          const colorLuz = colorHex ?? '#f59e0b';
          const IconoGrupo = resolverIconoGrupo(nombreGrupo);
          const tieneAtajoNumerico = /^[1-6]$/.test(g.id);
          const factorIntensidad = intensidad / 100;

          const estiloCanal = {
            '--nivel-barra': `${intensidad}%`,
            '--opacidad-luz': factorIntensidad * 0.24,
            '--opacidad-icono': encendido ? 0.52 + factorIntensidad * 0.48 : 0.78,
            '--brillo-halo-px': `${Math.round(4 + factorIntensidad * 8)}px`,
            '--color-luz': colorLuz,
          } as CSSProperties;

          return (
            <div
              key={g.id}
              className={`canal-pad${encendido ? ' encendido' : ''}${seleccionado ? ' seleccionado' : ''}`}
              style={estiloCanal}
              onClick={(e) => {
                const multiseleccion = e.ctrlKey || e.metaKey;
                alSeleccionarGrupos(
                  alternarSeleccionGrupo(gruposSeleccionados, g.id, multiseleccion)
                );
              }}
              onDoubleClick={() => alAlternarGrupoRapido(g.id, encendido ? 0 : 100)}
              onContextMenu={(e) => alAbrirMenuGrupo(e, g.id)}
              role="button"
              tabIndex={0}
              aria-pressed={seleccionado}
              title="Clic: seleccionar en cabina y GrandMA2 · Ctrl+Clic: multi-selección · Doble clic: alternar 0% / 100%"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  alSeleccionarGrupos(
                    alternarSeleccionGrupo(
                      gruposSeleccionados,
                      g.id,
                      e.ctrlKey || e.metaKey
                    )
                  );
                }
              }}
            >
              <span className="canal-resplandor" aria-hidden="true" />

              <div className="canal-fila-superior">
                <div className="canal-identidad">
                  <span className="canal-codigo">G{g.id}</span>
                  {tieneAtajoNumerico && (
                    <span className="canal-atajo" aria-hidden="true">
                      {g.id}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className={`canal-btn-power${encendido ? ' activo' : ''}`}
                  aria-label={`Alternar ${nombreGrupo} entre 0% y 100%`}
                  aria-pressed={encendido}
                  title={
                    encendido
                      ? `Apagar ${nombreGrupo} (0%)`
                      : `Encender ${nombreGrupo} (100%)`
                  }
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    alAlternarGrupoRapido(g.id, encendido ? 0 : 100);
                  }}
                  onDoubleClick={(e) => e.stopPropagation()}
                >
                  <Power size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>

              <div className="canal-centro">
                <span className="canal-icono-caja" aria-hidden="true">
                  <IconoGrupo size={22} weight="duotone" />
                </span>
                <span className={`canal-porcentaje${encendido ? ' encendido' : ''}`}>
                  {intensidad}%
                </span>
              </div>

              <span className="canal-nombre" title={nombreGrupo}>
                {nombreGrupo}
              </span>

              <span className="canal-barra-base" aria-hidden="true">
                <span className="canal-barra-relleno" />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
