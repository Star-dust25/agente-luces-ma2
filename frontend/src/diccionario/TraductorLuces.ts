import type {
  AccesoRapidoMA2,
  ComandoLuces,
  ConfiguracionColorMA2,
  ConfiguracionGrupoMA2,
  TipoAccionLuz,
} from '../tipos/ipc';

/**
 * Definición de un grupo o zona de iluminación en la consola GrandMA2.
 */
export type DefinicionGrupoMA2 = ConfiguracionGrupoMA2;

/**
 * Definición de un preset cromático del Pool 4 (Color) en GrandMA2.
 */
export type DefinicionColorMA2 = ConfiguracionColorMA2;

/**
 * Resultado estructurado de interpretar una orden simple o compuesta en lenguaje natural.
 */
export interface ResultadoInterpretacion {
  readonly exito: boolean;
  readonly textoOriginal: string;
  readonly textoNormalizado: string;
  readonly confianzaCoincidencia?: number;
  readonly correccionesDiccionario?: readonly {
    readonly original: string;
    readonly corregida: string;
  }[];
  readonly comandoPayload: ComandoLuces | null;
  readonly comandosPayload: readonly ComandoLuces[];
  readonly sintaxisMA2: string | null;
  readonly sintaxisListaMA2: readonly string[];
  readonly resumenesComandos: readonly string[];
  readonly etiquetaGrupo: string;
  readonly etiquetaAccion: string;
  readonly etiquetaValor: string;
  readonly colorHex?: string;
  readonly mensajeError?: string;
  readonly nuevoExecutorActivo?: number;
}

export const CATALOGO_GRUPOS: readonly DefinicionGrupoMA2[] = [
  {
    id: '1',
    nombre: 'Frontales',
    descripcion: 'Luz clave y rostro de escenario',
    sinonimos: ['frontales', 'frontal', 'frente', 'rostro', 'cara', 'key', 'frentales', 'frotales'],
  },
  {
    id: '2',
    nombre: 'Contraluz',
    descripcion: 'Recorte trasero y silueta',
    sinonimos: ['contraluz', 'contraluces', 'contra', 'contras', 'trasera', 'traseras', 'back', 'backlight', 'recorte', 'silueta', 'contralus', 'kontraluz'],
  },
  {
    id: '3',
    nombre: 'Laterales',
    descripcion: 'Calles y barras laterales',
    sinonimos: ['laterales', 'lateral', 'calles', 'calle', 'side', 'costados', 'costado', 'laterale'],
  },
  {
    id: '4',
    nombre: 'Wash Escenario',
    descripcion: 'Baño general y ambiente de piso',
    sinonimos: ['wash', 'ambiente', 'piso', 'bano', 'fondo', 'ciclorama', 'wosh'],
  },
  {
    id: '5',
    nombre: 'Cabezas Móviles',
    descripcion: 'Beams, spots y efectos aéreos',
    sinonimos: ['moviles', 'movil', 'cabezas', 'cabeza', 'beams', 'beam', 'spots', 'spot', 'movile'],
  },
  {
    id: '6',
    nombre: 'Público / Blinders',
    descripcion: 'Cegadoras e iluminación de audiencia',
    sinonimos: ['publico', 'audiencia', 'blinders', 'blinder', 'cegadoras', 'cegadora', 'publicos'],
  },
] as const;

export const CATALOGO_COLORES: readonly DefinicionColorMA2[] = [
  {
    id: 'blanco',
    nombre: 'Blanco Frío',
    preset: '4.1',
    hex: '#f8fafc',
    sinonimos: ['blanco', 'blanca', 'blancos', 'blancas', 'frio', 'white', 'neutro', 'blanka'],
  },
  {
    id: 'rojo',
    nombre: 'Rojo Carmesí',
    preset: '4.2',
    hex: '#ef4444',
    sinonimos: ['rojo', 'roja', 'rojos', 'rojas', 'red', 'carmesi'],
  },
  {
    id: 'ambar',
    nombre: 'Ámbar Cálido',
    preset: '4.3',
    hex: '#f59e0b',
    sinonimos: ['ambar', 'calido', 'calida', 'naranja', 'oro', 'dorado'],
  },
  {
    id: 'amarillo',
    nombre: 'Amarillo Sol',
    preset: '4.4',
    hex: '#eab308',
    sinonimos: ['amarillo', 'amarilla', 'sol'],
  },
  {
    id: 'verde',
    nombre: 'Verde Esmeralda',
    preset: '4.5',
    hex: '#10b981',
    sinonimos: ['verde', 'verdes', 'esmeralda', 'green', 'berde'],
  },
  {
    id: 'cian',
    nombre: 'Cian Turquesa',
    preset: '4.6',
    hex: '#06b6d4',
    sinonimos: ['cian', 'celeste', 'turquesa', 'agua', 'cyan', 'sian'],
  },
  {
    id: 'azul',
    nombre: 'Azul Cobalto',
    preset: '4.7',
    hex: '#3b82f6',
    sinonimos: ['azul', 'azules', 'blue', 'marino', 'cobalto', 'asul'],
  },
  {
    id: 'magenta',
    nombre: 'Magenta Neón',
    preset: '4.8',
    hex: '#ec4899',
    sinonimos: ['magenta', 'rosa', 'fucsia', 'neon', 'pink'],
  },
  {
    id: 'violeta',
    nombre: 'Violeta Escénico',
    preset: '4.9',
    hex: '#a855f7',
    sinonimos: ['violeta', 'morado', 'morada', 'purpura', 'lila'],
  },
] as const;

export const CATALOGO_ACCESOS_RAPIDOS: readonly AccesoRapidoMA2[] = [
  { id: 'luz-sala', nombre: 'Luz de sala', alias: ['luz de sala', 'salon'], executor: 15, accion: 'toggle' },
  { id: 'trabajo', nombre: 'Trabajo', alias: ['trabajo', 'luces de trabajo'], executor: 14, accion: 'toggle' },
  { id: 'aplausos', nombre: 'Aplausos', alias: ['aplausos', 'lanzar aplausos'], executor: 101, accion: 'toggle' },
  { id: 'oscuro', nombre: 'Oscuro', alias: ['oscuro', 'poner oscuro'], executor: 102, accion: 'go' },
] as const;

const PALABRAS_GENERAL = ['todos', 'todas', 'todo', 'general', 'escenario', 'master'] as const;
const PALABRAS_APAGAR = [
  'apagar',
  'apaga',
  'apagas',
  'apagan',
  'apagado',
  'apagada',
  'apagados',
  'apagadas',
  'apagon',
  'blackout',
  'negro',
  'negra',
  'oscuro',
  'oscura',
  'oscuros',
  'oscuras',
  'cerrar',
  'corta',
  'cortar',
  'desactivar',
  'desactiva',
  'off',
] as const;
const PALABRAS_ENCENDER = [
  'encender',
  'enciende',
  'enciendes',
  'encienden',
  'encendido',
  'encendida',
  'encendidos',
  'encendidas',
  'prender',
  'prende',
  'prendes',
  'prenden',
  'activar',
  'activa',
  'on',
  'full',
  'maximo',
  'iluminar',
  'ilumina',
  'dale',
  'tope',
] as const;
const PALABRAS_AJUSTAR = [
  'ajustar',
  'ajusta',
  'subir',
  'sube',
  'bajar',
  'baja',
  'poner',
  'pon',
  'dejar',
  'cambiar',
  'atenuar',
  'reducir',
  'reduce',
  'disminuir',
  'disminuye',
  'regular',
  'regula',
  'dimmer',
] as const;

const PALABRAS_CUE_ENTIDAD = ['escena', 'escenas', 'cue', 'cues', 'secuencia', 'executor', 'ejecutor'] as const;
const PALABRAS_CUE_SIGUIENTE = [
  'siguiente', 'proxima', 'proximo', 'avanzar', 'avanza', 'adelante', 'continua', 'continuar',
  'pasa', 'salta', 'sigue', 'go',
] as const;
const PALABRAS_CUE_ANTERIOR = [
  'anterior', 'previa', 'previo', 'volver', 'vuelve', 'regresar', 'regresa', 'retroceder',
  'retrocede', 'atras', 'goback',
] as const;
const PALABRAS_CUE_DETENER = [
  'detener', 'deten', 'parar', 'para', 'pausar', 'pausa', 'terminar', 'termina', 'finalizar',
  'finaliza', 'cancelar', 'cancela', 'cortar', 'corta', 'apagar', 'apaga', 'off', 'stop',
] as const;
const PALABRAS_CUE_GUARDAR = ['guardar', 'guarda', 'grabar', 'graba', 'store'] as const;
const PALABRAS_ACCESO_ACTIVAR = ['activar', 'activa', 'encender', 'enciende', 'prender', 'prende', 'on'] as const;
const PALABRAS_ACCESO_APAGAR = ['apagar', 'apaga', 'detener', 'deten', 'desactivar', 'desactiva', 'cortar', 'corta', 'off'] as const;
const PALABRAS_INTENSIDAD_CINCUENTA = ['mitad', 'medio', 'media', 'cincuenta'] as const;
const PALABRAS_INTENSIDAD_CERO = ['minimo', 'minima', 'cero'] as const;
const VALORES_INTENSIDAD_ESCRITOS = [
  { frase: 'diez', valor: 10 },
  { frase: 'veinte', valor: 20 },
  { frase: 'un cuarto', valor: 25 },
  { frase: 'veinticinco', valor: 25 },
  { frase: 'treinta', valor: 30 },
  { frase: 'cuarenta', valor: 40 },
  { frase: 'cincuenta', valor: 50 },
  { frase: 'sesenta', valor: 60 },
  { frase: 'setenta', valor: 70 },
  { frase: 'setenta y cinco', valor: 75 },
  { frase: 'tres cuartos', valor: 75 },
  { frase: 'ochenta', valor: 80 },
  { frase: 'noventa', valor: 90 },
  { frase: 'cien', valor: 100 },
  { frase: 'ciento', valor: 100 },
] as const;

const CARACTERES_INYECCION = /[\r\n;|\x00-\x1f]/;
const EXPRESION_MULETILLA_VOZ = '(?:por\\s+favor|porfa|porfis|oye|eh|em|pues|este|a\\s+ver)';

const PLANTILLAS_AUTOCOMPLETADO: readonly string[] = [
  'Frontales al 50%',
  'Frontales al 70% en azul',
  'Frontales al 100% y contras apagadas',
  'Frontales al 50%, contras en rojo',
  'Siguiente escena',
  'Escena anterior',
  'Ir a escena 3',
  'Detener escena',
  'Encender contras en blanco',
  'Contraluz en rojo',
  'Laterales al 75%',
  'Wash en ámbar',
  'Cabezas móviles en azul',
  'Público al 100%',
  'Apagar frontales',
  'Apagón general',
];

interface ResolucionGrupoInterna {
  readonly exito: boolean;
  readonly id?: string;
  readonly nombre?: string;
  readonly textoSinGrupo?: string;
  readonly error?: string;
  readonly esAmbiguo?: boolean;
}

interface ResolucionIntensidadInterna {
  readonly exito: boolean;
  readonly accion?: TipoAccionLuz;
  readonly valor?: string;
  readonly error?: string;
}

interface TerminoDiccionario {
  readonly palabra: string;
  readonly significado: string;
}

interface CorreccionDiccionario {
  readonly correcciones: readonly { readonly original: string; readonly corregida: string }[];
  readonly distanciaTotal: number;
  readonly longitudTotal: number;
}

interface ResolucionFadeInterna {
  readonly encontrado: boolean;
  readonly valor?: number;
  readonly textoSinFade: string;
  readonly error?: string;
}

/**
 * Traductor de lenguaje natural en español a payloads tipados para GrandMA2 (RF-03, RF-04, RF-05 y RF-07).
 */
export class TraductorLuces {
  private static gruposActivos: readonly DefinicionGrupoMA2[] = CATALOGO_GRUPOS;
  private static coloresActivos: readonly DefinicionColorMA2[] = CATALOGO_COLORES;
  private static accesosRapidosActivos: readonly AccesoRapidoMA2[] = CATALOGO_ACCESOS_RAPIDOS;
  private static executorPorDefectoActivo = 1;

  /**
   * Actualiza en tiempo real el catálogo de grupos, colores, accesos rápidos y executor por defecto desde config.json.
   */
  public static configurarCatalogoDinamico(configuracion: {
    readonly grupos?: readonly DefinicionGrupoMA2[];
    readonly colores?: readonly DefinicionColorMA2[];
    readonly accesosRapidos?: readonly AccesoRapidoMA2[];
    readonly executorPorDefecto?: number;
  }): void {
    if (configuracion.grupos !== undefined && configuracion.grupos.length > 0) {
      TraductorLuces.gruposActivos = configuracion.grupos;
    }
    if (configuracion.colores !== undefined) {
      TraductorLuces.coloresActivos = configuracion.colores;
    }
    if (configuracion.accesosRapidos !== undefined) {
      TraductorLuces.accesosRapidosActivos = configuracion.accesosRapidos;
    }
    if (
      configuracion.executorPorDefecto !== undefined &&
      Number.isInteger(configuracion.executorPorDefecto) &&
      configuracion.executorPorDefecto >= 1 &&
      configuracion.executorPorDefecto <= 210
    ) {
      TraductorLuces.executorPorDefectoActivo = configuracion.executorPorDefecto;
    }
  }

  public static restablecerCatalogoPorDefecto(): void {
    TraductorLuces.gruposActivos = CATALOGO_GRUPOS;
    TraductorLuces.coloresActivos = CATALOGO_COLORES;
    TraductorLuces.accesosRapidosActivos = CATALOGO_ACCESOS_RAPIDOS;
    TraductorLuces.executorPorDefectoActivo = 1;
  }

  public static obtenerGruposActivos(): readonly DefinicionGrupoMA2[] {
    return TraductorLuces.gruposActivos;
  }

  public static obtenerColoresActivos(): readonly DefinicionColorMA2[] {
    return TraductorLuces.coloresActivos;
  }

  public static obtenerAccesosRapidosActivos(): readonly AccesoRapidoMA2[] {
    return TraductorLuces.accesosRapidosActivos;
  }

  public static obtenerExecutorPorDefecto(): number {
    return TraductorLuces.executorPorDefectoActivo;
  }

  /**
   * Normaliza la entrada eliminando tildes/diacríticos, pasando a minúsculas
   * y limpiando signos de puntuación innecesarios.
   */
  public static normalizarTexto(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9.%+\-\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\.$/, '');
  }

  /**
   * Genera hasta `limite` sugerencias offline relevantes según lo que el operador escribe.
   */
  public static generarSugerencias(textoParcial: string, limite = 3): readonly string[] {
    const consulta = TraductorLuces.normalizarTexto(textoParcial);
    if (consulta.length === 0) {
      return [];
    }

    const tokens = consulta.split(' ').filter((t) => t.length > 0);
    const coincidencias = PLANTILLAS_AUTOCOMPLETADO.filter((plantilla) => {
      const plantillaNorm = TraductorLuces.normalizarTexto(plantilla);
      if (plantillaNorm === consulta) {
        return false;
      }
      return tokens.every((token) => plantillaNorm.includes(token));
    });

    if (coincidencias.length >= limite) {
      return coincidencias.slice(0, limite);
    }

    const dinamicas: string[] = [...coincidencias];
    const grupoMencionado = TraductorLuces.gruposActivos.find((g) =>
      g.sinonimos.some((s) => tokens.some((t) => s.startsWith(t) || t === s))
    );

    if (grupoMencionado !== undefined) {
      const nombreBase = grupoMencionado.nombre;
      const propuestas = [
        `${nombreBase} al 50%`,
        `${nombreBase} al 70% en azul`,
        `Apagar ${nombreBase.toLowerCase()}`,
      ];
      for (const propuesta of propuestas) {
        if (
          dinamicas.length < limite &&
          !dinamicas.includes(propuesta) &&
          TraductorLuces.normalizarTexto(propuesta) !== consulta
        ) {
          dinamicas.push(propuesta);
        }
      }
    }

    return dinamicas.slice(0, limite);
  }

  public static generarCorrecciones(texto: string, limite = 3): readonly { texto: string; vistaPrevia: string }[] {
    const consulta = TraductorLuces.normalizarTexto(texto);
    if (consulta.length < 3) return [];
    const candidatos = [
      ...TraductorLuces.gruposActivos.flatMap((grupo) => [
        `${grupo.nombre} al 50%`,
        `${grupo.nombre} al 100%`,
        `Apagar ${grupo.nombre}`,
      ]),
      ...TraductorLuces.coloresActivos.map((color) => `${TraductorLuces.gruposActivos[0]?.nombre ?? 'Frontales'} en ${color.nombre}`),
      ...TraductorLuces.accesosRapidosActivos.map((acceso) => `Activar ${acceso.nombre}`),
      'Siguiente escena',
      'Escena anterior',
      'Ir a escena 1',
      'Detener escenas',
      'Guardar escena 1',
    ];
    const distancia = (a: string, b: string): number => {
      const matriz = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      for (let i = 0; i <= a.length; i += 1) matriz[i][0] = i;
      for (let j = 0; j <= b.length; j += 1) matriz[0][j] = j;
      for (let i = 1; i <= a.length; i += 1) {
        for (let j = 1; j <= b.length; j += 1) {
          const costo = a[i - 1] === b[j - 1] ? 0 : 1;
          matriz[i][j] = Math.min(matriz[i - 1][j] + 1, matriz[i][j - 1] + 1, matriz[i - 1][j - 1] + costo);
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            matriz[i][j] = Math.min(matriz[i][j], matriz[i - 2][j - 2] + costo);
          }
        }
      }
      return matriz[a.length][b.length];
    };
    return candidatos
      .map((candidato) => {
        const normalizado = TraductorLuces.normalizarTexto(candidato);
        const d = distancia(consulta, normalizado);
        const ratio = d / Math.max(consulta.length, normalizado.length, 1);
        const resultado = TraductorLuces.interpretarOrden(candidato);
        return { candidato, ratio, vista: resultado.sintaxisListaMA2.join(' / ') || resultado.sintaxisMA2 || '' };
      })
      .filter((item) => item.ratio <= 0.72 && item.vista.length > 0)
      .sort((a, b) => a.ratio - b.ratio)
      .slice(0, limite)
      .map((item) => ({ texto: item.candidato, vistaPrevia: item.vista }));
  }

  /**
   * Interpreta una instrucción simple o compuesta en lenguaje natural y devuelve
   * la lista ordenada de comandos estructurados junto con su vista previa en sintaxis GrandMA2.
   */
  public static interpretarOrden(instruccionUsuario: string): ResultadoInterpretacion {
    if (CARACTERES_INYECCION.test(instruccionUsuario)) {
      return TraductorLuces.interpretarOrdenSinCorreccion(instruccionUsuario);
    }

    const textoOriginal = instruccionUsuario.trim();
    const textoSinMuletillas = TraductorLuces.quitarMuletillasVoz(textoOriginal);
    const segmentos = textoSinMuletillas.split(/((?<!\.)\.(?=\s+\S)\s*|,\s*)/);
    const correcciones: { original: string; corregida: string }[] = [];
    let distanciaTotal = 0;
    let longitudTotal = 0;
    const textoCorregido = segmentos
      .map((segmento, indice) => {
        if (indice % 2 === 1) {
          return segmento;
        }
        const correccion = TraductorLuces.corregirErroresDiccionario(
          TraductorLuces.normalizarTexto(segmento)
        );
        correcciones.push(...correccion.correcciones);
        distanciaTotal += correccion.distanciaTotal;
        longitudTotal += correccion.longitudTotal;
        const reemplazos = new Map(
          correccion.correcciones.map(({ original, corregida }) => [original, corregida])
        );
        return segmento.replace(/[A-Za-zÀ-ÿ0-9]+/g, (token) => {
          const normalizado = TraductorLuces.normalizarTexto(token);
          return reemplazos.get(normalizado) ?? token;
        });
      })
      .join('');
    const confianza =
      longitudTotal === 0
        ? 100
        : Math.max(0, Math.round((1 - distanciaTotal / longitudTotal) * 100));
    const resultado = TraductorLuces.interpretarOrdenSinCorreccion(textoCorregido);

    return {
      ...resultado,
      textoOriginal,
      textoNormalizado: TraductorLuces.normalizarTexto(textoCorregido),
      confianzaCoincidencia: confianza,
      correccionesDiccionario: correcciones,
    };
  }

  private static quitarMuletillasVoz(texto: string): string {
    return texto
      .replace(
        new RegExp(`,\\s*${EXPRESION_MULETILLA_VOZ}\\s*(?=,|[.!?]*$)`, 'gi'),
        ''
      )
      .replace(new RegExp(`^[¿¡]?\\s*${EXPRESION_MULETILLA_VOZ}\\s*,\\s*`, 'i'), '')
      .replace(new RegExp(`\\b${EXPRESION_MULETILLA_VOZ}\\b`, 'gi'), ' ')
      .replace(/[ \t]+/g, ' ');
  }

  private static corregirErroresDiccionario(textoNormalizado: string): CorreccionDiccionario {
    const terminos: TerminoDiccionario[] = [];
    const agregarTerminos = (palabras: readonly string[], significado: string): void => {
      for (const palabra of palabras) {
        const normalizada = TraductorLuces.normalizarTexto(palabra);
        if (normalizada.length > 0 && !normalizada.includes(' ')) {
          terminos.push({ palabra: normalizada, significado });
        }
      }
    };

    for (const grupo of TraductorLuces.gruposActivos) {
      agregarTerminos(grupo.sinonimos, `grupo:${grupo.id}`);
    }
    for (const color of TraductorLuces.coloresActivos) {
      agregarTerminos(color.sinonimos, `color:${color.id}`);
    }
    agregarTerminos(PALABRAS_GENERAL, 'grupo:general');
    agregarTerminos(PALABRAS_APAGAR, 'accion:apagar');
    agregarTerminos(PALABRAS_ENCENDER, 'accion:encender');
    agregarTerminos(PALABRAS_AJUSTAR, 'accion:ajustar');
    agregarTerminos(PALABRAS_CUE_ENTIDAD, 'cue:entidad');
    agregarTerminos(PALABRAS_CUE_SIGUIENTE, 'cue:siguiente');
    agregarTerminos(PALABRAS_CUE_ANTERIOR, 'cue:anterior');
    agregarTerminos(PALABRAS_CUE_DETENER, 'cue:detener');
    agregarTerminos(PALABRAS_CUE_GUARDAR, 'cue:guardar');
    agregarTerminos(PALABRAS_INTENSIDAD_CINCUENTA, 'intensidad:50');
    agregarTerminos(PALABRAS_INTENSIDAD_CERO, 'intensidad:0');

    const correcciones: { original: string; corregida: string }[] = [];
    let distanciaTotal = 0;
    let longitudTotal = 0;
    textoNormalizado.split(' ').forEach((palabra) => {
      if (palabra.length < 5 || terminos.some((termino) => termino.palabra === palabra)) {
        return;
      }

      const candidatos = terminos
        .map((termino) => ({
          ...termino,
          distancia: TraductorLuces.distanciaLevenshtein(palabra, termino.palabra),
        }))
        .filter((termino) => {
          const umbral = Math.max(palabra.length, termino.palabra.length) >= 9 ? 2 : 1;
          return termino.distancia > 0 && termino.distancia <= umbral;
        });

      if (candidatos.length === 0) {
        return;
      }

      const distanciaMinima = Math.min(...candidatos.map((candidato) => candidato.distancia));
      const mejores = candidatos.filter((candidato) => candidato.distancia === distanciaMinima);
      const significados = new Set(mejores.map((candidato) => candidato.significado));
      const palabrasMejores = new Set(mejores.map((candidato) => candidato.palabra));
      if (significados.size !== 1 && palabrasMejores.size !== 1) {
        return;
      }

      const palabraCorregida = [...palabrasMejores]
        .sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
      correcciones.push({ original: palabra, corregida: palabraCorregida });
      distanciaTotal += distanciaMinima;
      longitudTotal += palabra.length;
    });

    return {
      correcciones,
      distanciaTotal,
      longitudTotal,
    };
  }

  private static distanciaLevenshtein(a: string, b: string): number {
    const filaAnterior = Array.from({ length: b.length + 1 }, (_valor, indice) => indice);
    for (let indiceA = 1; indiceA <= a.length; indiceA += 1) {
      const filaActual = [indiceA];
      for (let indiceB = 1; indiceB <= b.length; indiceB += 1) {
        filaActual[indiceB] = Math.min(
          filaAnterior[indiceB] + 1,
          filaActual[indiceB - 1] + 1,
          filaAnterior[indiceB - 1] + (a[indiceA - 1] === b[indiceB - 1] ? 0 : 1)
        );
      }
      filaAnterior.splice(0, filaAnterior.length, ...filaActual);
    }
    return filaAnterior[b.length];
  }

  private static interpretarOrdenSinCorreccion(instruccionUsuario: string): ResultadoInterpretacion {
    const textoOriginal = instruccionUsuario.trim();

    if (CARACTERES_INYECCION.test(instruccionUsuario)) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        TraductorLuces.normalizarTexto(textoOriginal),
        '—',
        'Bloqueada',
        'Caracteres no permitidos detectados por seguridad.'
      );
    }

    const textoNormalizado = TraductorLuces.normalizarTexto(textoOriginal);
    if (textoNormalizado.length === 0) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        '—',
        'Escribe una orden de iluminación antes de interpretar.'
      );
    }

    const clausulas = TraductorLuces.dividirEnClausulas(textoOriginal);
    if (clausulas.length === 0) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        'Inválida',
        'Una de las cláusulas de la orden está vacía.'
      );
    }

    if (clausulas.length === 1) {
      return TraductorLuces.interpretarClausulaSimple(clausulas[0]);
    }

    const comandosAcumulados: ComandoLuces[] = [];
    const sintaxisAcumulada: string[] = [];
    const resumenesAcumulados: string[] = [];

    for (let indice = 0; indice < clausulas.length; indice += 1) {
      const clausula = clausulas[indice];
      const resultadoParcial = TraductorLuces.interpretarClausulaSimple(clausula);

      if (!resultadoParcial.exito || resultadoParcial.comandosPayload.length === 0) {
        return TraductorLuces.crearResultadoError(
          textoOriginal,
          textoNormalizado,
          resultadoParcial.etiquetaGrupo,
          resultadoParcial.etiquetaAccion,
          `Cláusula ${indice + 1} ("${clausula}"): ${resultadoParcial.mensajeError ?? 'No válida.'}`
        );
      }

      comandosAcumulados.push(...resultadoParcial.comandosPayload);
      sintaxisAcumulada.push(...resultadoParcial.sintaxisListaMA2);
      resumenesAcumulados.push(...resultadoParcial.resumenesComandos);
    }

    return {
      exito: true,
      textoOriginal,
      textoNormalizado,
      comandoPayload: comandosAcumulados[0],
      comandosPayload: comandosAcumulados,
      sintaxisMA2: sintaxisAcumulada.join('  ·  '),
      sintaxisListaMA2: sintaxisAcumulada,
      resumenesComandos: resumenesAcumulados,
      etiquetaGrupo: `${clausulas.length} cláusulas`,
      etiquetaAccion: `Orden Compuesta (${comandosAcumulados.length})`,
      etiquetaValor: sintaxisAcumulada.join(' · '),
    };
  }

  private static dividirEnClausulas(textoOriginal: string): readonly string[] {
    // Whisper puede separar órdenes independientes con punto seguido de espacio.
    // Un punto decimal no tiene espacio después y los puntos dobles permanecen inválidos.
    const segmentosFrase = textoOriginal.split(/(?<!\.)\.(?=\s+\S)/).map((s) => s.trim());
    if (segmentosFrase.length > 1) {
      if (segmentosFrase.some((s) => s.length === 0)) return [];
      return segmentosFrase.flatMap((segmento) => TraductorLuces.dividirEnClausulas(segmento));
    }
    if (textoOriginal.includes(',')) {
      const segmentosComa = textoOriginal.split(',').map((s) => s.trim());
      if (segmentosComa.some((s) => s.length === 0)) {
        return [];
      }
      const resultado: string[] = [];
      for (const segmento of segmentosComa) {
        resultado.push(...TraductorLuces.dividirSegmentoPorConectorY(segmento));
      }
      return resultado;
    }

    return TraductorLuces.dividirSegmentoPorConectorY(textoOriginal);
  }

  private static dividirSegmentoPorConectorY(segmento: string): readonly string[] {
    const partes = segmento.split(/\s+y\s+/i).map((p) => p.trim());
    if (partes.length < 2) {
      return [segmento.trim()];
    }

    const todasIndependientes = partes.every((parte) =>
      TraductorLuces.esSubordenIndependiente(parte)
    );

    return todasIndependientes ? partes : [segmento.trim()];
  }

  private static esSubordenIndependiente(fragmento: string): boolean {
    const norm = TraductorLuces.normalizarTexto(fragmento);
    if (norm.length === 0) {
      return false;
    }

    const palabras = norm.split(' ');
    if (TraductorLuces.esOrdenDeCue(norm, palabras)) {
      return true;
    }

    const tieneGrupoCatalogo = TraductorLuces.gruposActivos.some((g) =>
      g.sinonimos.some((s) => palabras.includes(s))
    );
    const tieneGrupoNumerico = /\bgrupos?\s+\d+/.test(norm);
    const tienePalabraGeneral = PALABRAS_GENERAL.some((p) => palabras.includes(p));
    const esBlackout = palabras.some((p) => p === 'apagon' || p === 'blackout');

    if (esBlackout) {
      return true;
    }

    const tieneGrupo = tieneGrupoCatalogo || tieneGrupoNumerico || tienePalabraGeneral;
    if (!tieneGrupo) {
      return false;
    }

    const sinGrupo = norm
      .replace(/\bgrupos?\s+\d+(?:\s*(?:al|a|hasta|thru|-)\s*\d+)?/g, ' ')
      .trim();
    const tieneColor = TraductorLuces.coloresActivos.some((c) =>
      c.sinonimos.some((s) => palabras.includes(s))
    );
    const tieneAccionOValor =
      /\d/.test(sinGrupo) ||
      PALABRAS_INTENSIDAD_CINCUENTA.some((palabra) => palabras.includes(palabra)) ||
      PALABRAS_INTENSIDAD_CERO.some((palabra) => palabras.includes(palabra)) ||
      PALABRAS_APAGAR.some((p) => palabras.includes(p)) ||
      PALABRAS_ENCENDER.some((p) => palabras.includes(p)) ||
      PALABRAS_AJUSTAR.some((p) => palabras.includes(p));

    return tieneColor || tieneAccionOValor;
  }

  private static esOrdenDeCue(textoNormalizado: string, palabras: readonly string[]): boolean {
    const tieneEntidadCue = PALABRAS_CUE_ENTIDAD.some((p) => palabras.includes(p));
    if (!tieneEntidadCue) {
      return /\b(?:goback)\b/.test(textoNormalizado);
    }

    // Evita confundir "escenario" (palabra de grupo general) con "escena"
    const tieneCueExplicita = palabras.some((p) =>
      ['escena', 'escenas', 'cue', 'cues', 'secuencia', 'executor', 'ejecutor'].includes(p)
    );
    return tieneCueExplicita;
  }

  private static extraerFadeSegundos(textoNormalizado: string): ResolucionFadeInterna {
    const matchMalformado = /\b(?:en|con\s+fade(?:\s+de)?|fade(?:\s+de)?)\s+(-?\d+(?:\.\d+\.\d+|\.\.)\d*)\s*(?:segundos?|seg|s)\b/i.exec(
      textoNormalizado
    );
    if (matchMalformado !== null) {
      return {
        encontrado: true,
        textoSinFade: textoNormalizado,
        error: 'El tiempo de Fade contiene un formato numérico inválido.',
      };
    }

    const match = /\b(?:en|con\s+fade(?:\s+de)?|fade(?:\s+de)?)\s+(-?\d+(?:\.\d+)?)\s*(?:segundos?|seg|s)\b/i.exec(
      textoNormalizado
    );
    if (match === null) {
      return { encontrado: false, textoSinFade: textoNormalizado };
    }

    const valor = Number(match[1]);
    if (
      !Number.isFinite(valor) ||
      valor < 0 ||
      valor > 60 ||
      Math.abs(valor * 10 - Math.round(valor * 10)) > 0.000001
    ) {
      return {
        encontrado: true,
        textoSinFade: textoNormalizado,
        error: 'El tiempo de Fade debe ser un número entre 0 y 60 segundos con máximo 1 decimal.',
      };
    }

    const normalizado = Math.round(valor * 10) / 10;
    const textoSinFade = textoNormalizado
      .replace(match[0], ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      encontrado: true,
      valor: normalizado,
      textoSinFade,
    };
  }

  private static interpretarCambioExecutor(
    textoOriginal: string,
    textoNormalizado: string
  ): ResultadoInterpretacion | null {
    const match = /^(?:cambiar|cambia|usar|usa|seleccionar|selecciona|poner|pon|ir)\s+(?:a\s+|al\s+|el\s+)?(?:executor|ejecutor|exec)\s+(-?\d+)$/i.exec(
      textoNormalizado
    );
    if (match === null) {
      return null;
    }

    const execNum = Number(match[1]);
    if (!Number.isInteger(execNum) || execNum < 1 || execNum > 210) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        'Executor inválido',
        'Cambiar Executor',
        'El número de executor debe ser un entero entre 1 y 210.'
      );
    }

    return {
      exito: true,
      textoOriginal,
      textoNormalizado,
      comandoPayload: null,
      comandosPayload: [],
      sintaxisMA2: `Executor activo → ${execNum}`,
      sintaxisListaMA2: [`Executor activo → ${execNum}`],
      resumenesComandos: [`Cambiar Executor activo a ${execNum}`],
      etiquetaGrupo: `Executor ${execNum}`,
      etiquetaAccion: 'Cambiar Executor',
      etiquetaValor: `Exec ${execNum}`,
      nuevoExecutorActivo: execNum,
    };
  }

  private static interpretarAccesoRapido(
    textoOriginal: string,
    textoNormalizado: string,
    palabras: readonly string[]
  ): ResultadoInterpretacion | null {
    if (TraductorLuces.accesosRapidosActivos.length === 0) {
      return null;
    }

    // No interferir si la orden menciona explícitamente un grupo, rango numérico, blackout o color
    const mencionaGrupo =
      TraductorLuces.gruposActivos.some((g) => g.sinonimos.some((s) => palabras.includes(s))) ||
      /\bgrupos?\s+\d+/.test(textoNormalizado) ||
      PALABRAS_GENERAL.some((p) => palabras.includes(p)) ||
      palabras.some((p) => p === 'apagon' || p === 'blackout');
    const mencionaColor = TraductorLuces.coloresActivos.some((c) =>
      c.sinonimos.some((s) => palabras.includes(s))
    );
    if (mencionaGrupo || mencionaColor) {
      return null;
    }

    const coincidencias: { acceso: AccesoRapidoMA2; largo: number }[] = [];
    for (const acceso of TraductorLuces.accesosRapidosActivos) {
      const frases = Array.from(
        new Set([
          TraductorLuces.normalizarTexto(acceso.nombre),
          ...acceso.alias.map((a) => TraductorLuces.normalizarTexto(a)),
        ])
      ).filter((f) => f.length > 0);

      let mejorLargo = 0;
      for (const frase of frases) {
        const regex = new RegExp(`(?:^|\\s)${frase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s|$)`);
        if (regex.test(textoNormalizado) && frase.length > mejorLargo) {
          mejorLargo = frase.length;
        }
      }
      if (mejorLargo > 0) {
        coincidencias.push({ acceso, largo: mejorLargo });
      }
    }

    if (coincidencias.length === 0) {
      return null;
    }

    coincidencias.sort((a, b) => b.largo - a.largo);
    const elegido = coincidencias[0].acceso;
    const tieneActivar = PALABRAS_ACCESO_ACTIVAR.some((p) => palabras.includes(p));
    const tieneApagar = PALABRAS_ACCESO_APAGAR.some((p) => palabras.includes(p));
    if (tieneActivar && tieneApagar) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        elegido.nombre,
        'Contradictoria',
        'Orden contradictoria: no se puede activar y apagar el acceso rápido a la vez.'
      );
    }

    const accionResuelta: 'toggle' | 'on' | 'off' | 'go' = tieneActivar
      ? 'on'
      : tieneApagar
        ? 'off'
        : elegido.accion;
    const execStr = String(elegido.executor);
    const payload: ComandoLuces = {
      accion: accionResuelta,
      grupo: execStr,
      executor: execStr,
      valor: '',
      tipo: 'executor',
    };
    const esFaderExecutor = elegido.executor >= 1 && elegido.executor <= 90;
    const verboMA2 =
      accionResuelta === 'on'
        ? 'On'
        : accionResuelta === 'off'
          ? 'Off'
          : accionResuelta === 'go'
            ? 'Go'
            : 'Toggle';
    const sintaxis =
      esFaderExecutor && accionResuelta === 'on'
        ? `Executor ${execStr} At 100`
        : esFaderExecutor && accionResuelta === 'off'
          ? `Executor ${execStr} At 0`
          : `${verboMA2} Executor ${execStr}`;

    return {
      exito: true,
      textoOriginal,
      textoNormalizado,
      comandoPayload: payload,
      comandosPayload: [payload],
      sintaxisMA2: sintaxis,
      sintaxisListaMA2: [sintaxis],
      resumenesComandos: [`${elegido.nombre} (${verboMA2} Exec ${execStr})`],
      etiquetaGrupo: elegido.nombre,
      etiquetaAccion: `Acceso Rápido (${verboMA2})`,
      etiquetaValor: `Exec ${execStr}`,
    };
  }

  private static interpretarCue(
    textoOriginal: string,
    textoNormalizado: string,
    palabras: readonly string[]
  ): ResultadoInterpretacion {
    const fade = TraductorLuces.extraerFadeSegundos(textoNormalizado);
    if (fade.error !== undefined) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        'Escenas',
        'Fade inválido',
        fade.error
      );
    }
    const textoBase = fade.textoSinFade;

    let executor = String(TraductorLuces.executorPorDefectoActivo);
    let textoSinExecutor = textoBase;

    const matchExecutor = /\b(?:en\s+(?:el\s+)?)?(?:executor|ejecutor|exec)\s+(-?\d+)\b/.exec(
      textoBase
    );
    if (matchExecutor !== null) {
      const execNum = Number(matchExecutor[1]);
      if (!Number.isInteger(execNum) || execNum < 1 || execNum > 210) {
        return TraductorLuces.crearResultadoError(
          textoOriginal,
          textoNormalizado,
          'Executor inválido',
          'Cue',
          'El número de executor debe ser un entero entre 1 y 210.'
        );
      }
      executor = String(execNum);
      textoSinExecutor = textoBase.replace(matchExecutor[0], ' ').replace(/\s+/g, ' ').trim();
    }

    // 0. Guardar escena (Store): "guardar escena", "guardar escena 3 en executor 11", "grabar escena 2"
    const esGuardar = PALABRAS_CUE_GUARDAR.some((p) => palabras.includes(p));
    if (esGuardar) {
      if (/\d+\.\d+\.\d+|\d+\.\./.test(textoSinExecutor)) {
        return TraductorLuces.crearResultadoError(
          textoOriginal,
          textoNormalizado,
          `Executor ${executor}`,
          'Guardar Escena',
          'El número de cue tiene un formato decimal inválido.'
        );
      }

      const matchCueGuardar = /\b(?:escena|escenas|cue|cues)\s+(-?\d+(?:\.\d+)?)\b/.exec(
        textoSinExecutor
      );
      let cueGuardar: string | undefined;
      if (matchCueGuardar !== null) {
        const cueStr = matchCueGuardar[1];
        const cueNum = Number(cueStr);
        if (!/^\d+(?:\.\d{1,3})?$/.test(cueStr) || !Number.isFinite(cueNum) || cueNum <= 0) {
          return TraductorLuces.crearResultadoError(
            textoOriginal,
            textoNormalizado,
            `Executor ${executor}`,
            'Guardar Escena',
            'El número de cue debe ser positivo con máximo 3 decimales (ej. "3" o "2.5").'
          );
        }
        cueGuardar = cueStr;
      }

      const payload: ComandoLuces = {
        accion: 'guardar',
        grupo: executor,
        executor,
        valor: '',
        tipo: 'cue',
        ...(cueGuardar !== undefined ? { cue: cueGuardar } : {}),
        liberarTrasGuardar: true,
      };
      const sintaxis =
        cueGuardar !== undefined
          ? `Store Cue ${cueGuardar} Executor ${executor} /merge /noconfirm · ClearAll`
          : `Store Executor ${executor} /noconfirm · ClearAll`;

      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payload,
        comandosPayload: [payload],
        sintaxisMA2: sintaxis,
        sintaxisListaMA2: [sintaxis],
        resumenesComandos: [
          cueGuardar !== undefined
            ? `Guardar Cue ${cueGuardar} (Exec ${executor})`
            : `Guardar escena (Exec ${executor})`,
        ],
        etiquetaGrupo: `Executor ${executor}`,
        etiquetaAccion: cueGuardar !== undefined ? `Guardar Cue ${cueGuardar}` : 'Guardar Escena',
        etiquetaValor: cueGuardar ?? `Exec ${executor}`,
      };
    }

    // 1. Detección de "ir a escena X" / "cue 2.5" / "goto cue X" (con Fade opcional)
    if (/\d+\.\d+\.\d+|\d+\.\./.test(textoSinExecutor)) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        `Executor ${executor}`,
        'Cue',
        'El número de cue tiene un formato decimal inválido.'
      );
    }

    const matchIrCue = /\b(?:escena|escenas|cue|cues)\s+(-?\d+(?:\.\d+)?)\b/.exec(
      textoSinExecutor
    );
    if (matchIrCue !== null) {
      const cueStr = matchIrCue[1];
      const cueNum = Number(cueStr);
      if (!/^\d+(?:\.\d{1,3})?$/.test(cueStr) || !Number.isFinite(cueNum) || cueNum <= 0) {
        return TraductorLuces.crearResultadoError(
          textoOriginal,
          textoNormalizado,
          `Executor ${executor}`,
          'Ir a Cue',
          'El número de cue debe ser positivo con máximo 3 decimales (ej. "3" o "2.5").'
        );
      }

      const tieneFadePositivo =
        fade.encontrado && fade.valor !== undefined && fade.valor > 0;
      const payload: ComandoLuces = {
        accion: 'ir_cue',
        grupo: executor,
        executor,
        valor: cueStr,
        tipo: 'cue',
        ...(tieneFadePositivo ? { fadeSegundos: fade.valor } : {}),
      };
      const sufijoFade = tieneFadePositivo ? ` Fade ${fade.valor}` : '';
      const sintaxis = `Goto Cue ${cueStr} Executor ${executor}${sufijoFade}`;

      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payload,
        comandosPayload: [payload],
        sintaxisMA2: sintaxis,
        sintaxisListaMA2: [sintaxis],
        resumenesComandos: [`Ir al Cue ${cueStr} (Exec ${executor})${sufijoFade}`],
        etiquetaGrupo: `Executor ${executor}`,
        etiquetaAccion: `Ir a Cue ${cueStr}`,
        etiquetaValor: tieneFadePositivo ? `${cueStr} (${fade.valor}s)` : cueStr,
      };
    }

    const esSiguiente = PALABRAS_CUE_SIGUIENTE.some((p) => palabras.includes(p));
    const esAnterior = PALABRAS_CUE_ANTERIOR.some((p) => palabras.includes(p));
    const esDetener = PALABRAS_CUE_DETENER.some((p) => palabras.includes(p));

    if ((esSiguiente && esAnterior) || ((esSiguiente || esAnterior) && esDetener)) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        `Executor ${executor}`,
        'Contradictoria',
        'Orden de escena contradictoria: especifica solo avanzar, retroceder o detener.'
      );
    }

    if (esSiguiente) {
      const payload: ComandoLuces = {
        accion: 'siguiente',
        grupo: executor,
        executor,
        valor: '',
        tipo: 'cue',
      };
      const sintaxis = `Go Executor ${executor}`;
      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payload,
        comandosPayload: [payload],
        sintaxisMA2: sintaxis,
        sintaxisListaMA2: [sintaxis],
        resumenesComandos: [`Siguiente escena (Exec ${executor})`],
        etiquetaGrupo: `Executor ${executor}`,
        etiquetaAccion: 'Siguiente Escena',
        etiquetaValor: `Exec ${executor}`,
      };
    }

    if (esAnterior) {
      const payload: ComandoLuces = {
        accion: 'anterior',
        grupo: executor,
        executor,
        valor: '',
        tipo: 'cue',
      };
      const sintaxis = `GoBack Executor ${executor}`;
      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payload,
        comandosPayload: [payload],
        sintaxisMA2: sintaxis,
        sintaxisListaMA2: [sintaxis],
        resumenesComandos: [`Escena anterior (Exec ${executor})`],
        etiquetaGrupo: `Executor ${executor}`,
        etiquetaAccion: 'Escena Anterior',
        etiquetaValor: `Exec ${executor}`,
      };
    }

    if (esDetener) {
      const payload: ComandoLuces = {
        accion: 'detener',
        grupo: executor,
        executor,
        valor: '',
        tipo: 'cue',
      };
      const sintaxis = `Off Executor ${executor}`;
      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payload,
        comandosPayload: [payload],
        sintaxisMA2: sintaxis,
        sintaxisListaMA2: [sintaxis],
        resumenesComandos: [`Detener secuencia (Exec ${executor})`],
        etiquetaGrupo: `Executor ${executor}`,
        etiquetaAccion: 'Detener Escena',
        etiquetaValor: `Exec ${executor}`,
      };
    }

    return TraductorLuces.crearResultadoError(
      textoOriginal,
      textoNormalizado,
      `Executor ${executor}`,
      'Cue',
      'Indica la acción de escena: "siguiente escena", "escena anterior", "ir a escena 3" o "detener escena".'
    );
  }

  private static interpretarClausulaSimple(clausulaOriginal: string): ResultadoInterpretacion {
    const textoOriginal = clausulaOriginal.trim();
    const textoNormalizado = TraductorLuces.normalizarTexto(textoOriginal);

    if (textoNormalizado.length === 0) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        '—',
        'Escribe una orden de iluminación antes de interpretar.'
      );
    }

    const palabras = textoNormalizado.split(' ');

    // 0a. Prioridad: cambio de Executor activo en interfaz ("cambiar a executor 11", "usar executor 11")
    const cambioExecutor = TraductorLuces.interpretarCambioExecutor(textoOriginal, textoNormalizado);
    if (cambioExecutor !== null) {
      return cambioExecutor;
    }

    // 0b. Prioridad: órdenes de Cues / Escenas / Guardar (RF-07)
    if (TraductorLuces.esOrdenDeCue(textoNormalizado, palabras)) {
      return TraductorLuces.interpretarCue(textoOriginal, textoNormalizado, palabras);
    }

    // 0c. Prioridad: Accesos Rápidos de cabina por nombre o alias (cuando no hay grupo/color explícito)
    const accesoRapido = TraductorLuces.interpretarAccesoRapido(
      textoOriginal,
      textoNormalizado,
      palabras
    );
    if (accesoRapido !== null) {
      return accesoRapido;
    }

    // 0d. Extracción de Fade en segundos ("en 3 segundos", "en 5 s", "en 2.5 seg")
    const fadeExtraido = TraductorLuces.extraerFadeSegundos(textoNormalizado);
    if (fadeExtraido.error !== undefined) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        'Fade inválido',
        fadeExtraido.error
      );
    }
    const textoParaGrupos = fadeExtraido.textoSinFade;
    const palabrasParaGrupos = textoParaGrupos.split(' ').filter((p) => p.length > 0);
    const fadeSegundos =
      fadeExtraido.encontrado && fadeExtraido.valor !== undefined && fadeExtraido.valor > 0
        ? fadeExtraido.valor
        : undefined;
    const sufijoFade = fadeSegundos !== undefined ? ` Fade ${fadeSegundos}` : '';

    // 1. Detección de acciones contradictorias: encender y apagar a la vez
    const tieneApagar = PALABRAS_APAGAR.some((p) => palabrasParaGrupos.includes(p));
    const tieneEncender = PALABRAS_ENCENDER.some((p) => palabrasParaGrupos.includes(p));

    if (tieneApagar && tieneEncender) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        'Contradictoria',
        'Orden contradictoria: no se puede encender y apagar a la vez.'
      );
    }

    // 2. Detección de ambigüedad por múltiples colores
    const coloresDetectados = TraductorLuces.coloresActivos.filter((color) =>
      color.sinonimos.some((sinonimo) => palabrasParaGrupos.includes(sinonimo))
    );

    if (coloresDetectados.length > 1) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        '—',
        'Ambigua',
        'Orden ambigua: se detectaron múltiples colores en la misma instrucción.'
      );
    }

    const esBlackout = palabrasParaGrupos.some((p) => p === 'apagon' || p === 'blackout');

    // 3. Resolución y validación de grupos (ambigüedad y catálogo)
    const grupoResuelto = TraductorLuces.resolverGrupo(textoParaGrupos, palabrasParaGrupos, esBlackout);

    if (!grupoResuelto.exito || grupoResuelto.id === undefined || grupoResuelto.nombre === undefined) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        grupoResuelto.esAmbiguo ? 'Ambigua' : 'No identificado',
        'Pendiente',
        grupoResuelto.error ??
          'No se identificó el grupo o zona. Prueba indicando: frontales, contraluz, laterales, wash, móviles, público o "grupo 1".'
      );
    }

    const textoSinGrupo = grupoResuelto.textoSinGrupo ?? textoParaGrupos;

    // 4. Color único: puede venir solo o combinado con intensidad (ej. "frontales al 70% en azul")
    const colorResuelto = coloresDetectados.length === 1 ? coloresDetectados[0] : null;
    if (colorResuelto !== null && !esBlackout) {
      const tieneIndicacionIntensidad =
        /\d/.test(textoSinGrupo) ||
        PALABRAS_INTENSIDAD_CINCUENTA.some((palabra) => palabrasParaGrupos.includes(palabra)) ||
        PALABRAS_INTENSIDAD_CERO.some((palabra) => palabrasParaGrupos.includes(palabra)) ||
        tieneEncender ||
        tieneApagar;

      if (tieneIndicacionIntensidad) {
        if (tieneApagar) {
          return TraductorLuces.crearResultadoError(
            textoOriginal,
            textoNormalizado,
            `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
            'Contradictoria',
            'Orden contradictoria: no se puede aplicar un color al mismo tiempo que se apaga el grupo.'
          );
        }

        const intensidadAsociada = TraductorLuces.resolverIntensidad(
          textoSinGrupo,
          palabrasParaGrupos,
          false
        );

        if (
          !intensidadAsociada.exito ||
          intensidadAsociada.accion === undefined ||
          intensidadAsociada.valor === undefined
        ) {
          return TraductorLuces.crearResultadoError(
            textoOriginal,
            textoNormalizado,
            `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
            'Pendiente',
            intensidadAsociada.error ?? 'No se pudo resolver la intensidad junto al color.'
          );
        }

        if (Number(intensidadAsociada.valor) === 0) {
          return TraductorLuces.crearResultadoError(
            textoOriginal,
            textoNormalizado,
            `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
            'Contradictoria',
            'No se puede aplicar un color con intensidad 0%.'
          );
        }

        const payloadIntensidad: ComandoLuces = {
          accion: intensidadAsociada.accion,
          grupo: grupoResuelto.id,
          valor: intensidadAsociada.valor,
          tipo: 'intensidad',
          ...(fadeSegundos !== undefined ? { fadeSegundos } : {}),
        };
        const payloadColor: ComandoLuces = {
          accion: 'color',
          grupo: grupoResuelto.id,
          valor: colorResuelto.preset,
          tipo: 'color',
        };

        const sintaxisIntensidad = `Group ${grupoResuelto.id} At ${intensidadAsociada.valor}${sufijoFade}`;
        const sintaxisColor = `Group ${grupoResuelto.id} At Preset ${colorResuelto.preset}`;

        return {
          exito: true,
          textoOriginal,
          textoNormalizado,
          comandoPayload: payloadIntensidad,
          comandosPayload: [payloadIntensidad, payloadColor],
          sintaxisMA2: `${sintaxisIntensidad}  ·  ${sintaxisColor}`,
          sintaxisListaMA2: [sintaxisIntensidad, sintaxisColor],
          resumenesComandos: [
            `${grupoResuelto.nombre} al ${intensidadAsociada.valor}%${sufijoFade}`,
            `${grupoResuelto.nombre} · ${colorResuelto.nombre}`,
          ],
          etiquetaGrupo: `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
          etiquetaAccion: 'Intensidad + Color',
          etiquetaValor: `${intensidadAsociada.valor}% · ${colorResuelto.nombre} (${colorResuelto.preset})`,
          colorHex: colorResuelto.hex,
        };
      }

      const payloadColor: ComandoLuces = {
        accion: 'color',
        grupo: grupoResuelto.id,
        valor: colorResuelto.preset,
        tipo: 'color',
      };
      const sintaxisColor = `Group ${grupoResuelto.id} At Preset ${colorResuelto.preset}`;

      return {
        exito: true,
        textoOriginal,
        textoNormalizado,
        comandoPayload: payloadColor,
        comandosPayload: [payloadColor],
        sintaxisMA2: sintaxisColor,
        sintaxisListaMA2: [sintaxisColor],
        resumenesComandos: [`${grupoResuelto.nombre} · ${colorResuelto.nombre}`],
        etiquetaGrupo: `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
        etiquetaAccion: 'Aplicar Color',
        etiquetaValor: `${colorResuelto.nombre} (Preset ${colorResuelto.preset})`,
        colorHex: colorResuelto.hex,
      };
    }

    // 5. Resolución y validación de intensidad pura
    const intensidadResuelta = TraductorLuces.resolverIntensidad(
      textoSinGrupo,
      palabrasParaGrupos,
      esBlackout
    );

    if (
      !intensidadResuelta.exito ||
      intensidadResuelta.accion === undefined ||
      intensidadResuelta.valor === undefined
    ) {
      return TraductorLuces.crearResultadoError(
        textoOriginal,
        textoNormalizado,
        `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
        'Pendiente',
        intensidadResuelta.error ??
          'Indica una acción o intensidad (ej. "encender", "apagar", "al 50%") o un color (ej. "rojo", "azul", "ámbar").'
      );
    }

    const payloadIntensidad: ComandoLuces = {
      accion: intensidadResuelta.accion,
      grupo: grupoResuelto.id,
      valor: intensidadResuelta.valor,
      tipo: 'intensidad',
      ...(fadeSegundos !== undefined ? { fadeSegundos } : {}),
    };

    const etiquetaAccion =
      intensidadResuelta.accion === 'apagar'
        ? 'Apagar'
        : intensidadResuelta.accion === 'encender'
          ? 'Encender'
          : 'Ajustar Intensidad';

    const sintaxisMA2 = `Group ${grupoResuelto.id} At ${intensidadResuelta.valor}${sufijoFade}`;

    return {
      exito: true,
      textoOriginal,
      textoNormalizado,
      comandoPayload: payloadIntensidad,
      comandosPayload: [payloadIntensidad],
      sintaxisMA2,
      sintaxisListaMA2: [sintaxisMA2],
      resumenesComandos: [`${grupoResuelto.nombre} al ${intensidadResuelta.valor}%${sufijoFade}`],
      etiquetaGrupo: `${grupoResuelto.nombre} (Grp ${grupoResuelto.id})`,
      etiquetaAccion,
      etiquetaValor: fadeSegundos !== undefined ? `${intensidadResuelta.valor}% (${fadeSegundos}s)` : `${intensidadResuelta.valor}%`,
    };
  }

  private static crearResultadoError(
    textoOriginal: string,
    textoNormalizado: string,
    etiquetaGrupo: string,
    etiquetaAccion: string,
    mensajeError: string
  ): ResultadoInterpretacion {
    return {
      exito: false,
      textoOriginal,
      textoNormalizado,
      comandoPayload: null,
      comandosPayload: [],
      sintaxisMA2: null,
      sintaxisListaMA2: [],
      resumenesComandos: [],
      etiquetaGrupo,
      etiquetaAccion,
      etiquetaValor: '—',
      mensajeError,
    };
  }

  private static resolverGrupo(
    textoNormalizado: string,
    palabras: readonly string[],
    esBlackout: boolean
  ): ResolucionGrupoInterna {
    const gruposCatalogoCoincidentes = TraductorLuces.gruposActivos.filter((grupo) =>
      grupo.sinonimos.some((sinonimo) => palabras.includes(sinonimo))
    );

    const coincidenciaRango = /\bgrupos?\s+(\d+)\s*(?:al|a|hasta|thru|-)\s*(\d+)(?!\s*%)\b/.exec(
      textoNormalizado
    );

    const regexGrupoIndividual = /\bgrupos?\s+(\d+)\b/g;
    const gruposNumericos: string[] = [];
    let matchGrupo: RegExpExecArray | null;
    while ((matchGrupo = regexGrupoIndividual.exec(textoNormalizado)) !== null) {
      gruposNumericos.push(matchGrupo[1]);
    }

    const tieneGruposEnumerados = /\bgrupos?\s+(\d+)\s*(?:y|,|e)\s*(\d+)\b/.test(textoNormalizado);
    const tienePalabraGeneral = PALABRAS_GENERAL.some((palabra) => palabras.includes(palabra));

    if (gruposCatalogoCoincidentes.length > 1 || tieneGruposEnumerados) {
      return {
        exito: false,
        esAmbiguo: true,
        error: 'Orden ambigua: se detectaron múltiples grupos o zonas en la misma instrucción.',
      };
    }

    if (coincidenciaRango !== null && gruposCatalogoCoincidentes.length > 0) {
      return {
        exito: false,
        esAmbiguo: true,
        error: 'Orden ambigua: se detectaron múltiples grupos o zonas en la misma instrucción.',
      };
    }

    if (coincidenciaRango === null && gruposNumericos.length > 1) {
      return {
        exito: false,
        esAmbiguo: true,
        error: 'Orden ambigua: se detectaron múltiples grupos o zonas en la misma instrucción.',
      };
    }

    if (
      coincidenciaRango === null &&
      gruposNumericos.length === 1 &&
      gruposCatalogoCoincidentes.length > 0 &&
      gruposCatalogoCoincidentes[0].id !== gruposNumericos[0]
    ) {
      return {
        exito: false,
        esAmbiguo: true,
        error: 'Orden ambigua: se detectaron múltiples grupos o zonas en la misma instrucción.',
      };
    }

    if (tienePalabraGeneral && (gruposCatalogoCoincidentes.length > 0 || gruposNumericos.length > 0)) {
      return {
        exito: false,
        esAmbiguo: true,
        error: 'Orden ambigua: se detectaron múltiples grupos o zonas en la misma instrucción.',
      };
    }

    if (coincidenciaRango !== null) {
      const inicio = Number(coincidenciaRango[1]);
      const fin = Number(coincidenciaRango[2]);
      if (!Number.isInteger(inicio) || !Number.isInteger(fin) || inicio < 1 || fin < inicio) {
        return {
          exito: false,
          error: 'El rango de grupos no es válido: el grupo inicial debe ser menor o igual al final.',
        };
      }
      if (fin > TraductorLuces.gruposActivos.length) {
        return {
          exito: false,
          error: `El rango de grupos excede el catálogo configurado (grupos 1 al ${TraductorLuces.gruposActivos.length}).`,
        };
      }
      const idRango = `${inicio} thru ${fin}`;
      return {
        exito: true,
        id: idRango,
        nombre: `Grupos ${inicio}–${fin}`,
        textoSinGrupo: textoNormalizado.replace(coincidenciaRango[0], ' ').trim(),
      };
    }

    if (coincidenciaRango === null && gruposNumericos.length === 1) {
      const idGrupo = gruposNumericos[0];
      const grupoConocido = TraductorLuces.gruposActivos.find((g) => g.id === idGrupo);
      if (grupoConocido === undefined) {
        return {
          exito: false,
          error: `El grupo ${idGrupo} no existe en el catálogo configurado (grupos válidos: 1 al ${TraductorLuces.gruposActivos.length}).`,
        };
      }
      const matchTexto = `grupo ${idGrupo}`;
      const matchPlural = `grupos ${idGrupo}`;
      let textoLimpio = textoNormalizado.replace(matchTexto, ' ');
      textoLimpio = textoLimpio.replace(matchPlural, ' ').trim();
      return {
        exito: true,
        id: idGrupo,
        nombre: grupoConocido.nombre,
        textoSinGrupo: textoLimpio,
      };
    }

    if (gruposCatalogoCoincidentes.length === 1) {
      const grupo = gruposCatalogoCoincidentes[0];
      let textoLimpio = textoNormalizado;
      for (const s of grupo.sinonimos) {
        if (palabras.includes(s)) {
          textoLimpio = textoLimpio.replace(new RegExp(`\\b${s}\\b`, 'g'), ' ');
        }
      }
      return {
        exito: true,
        id: grupo.id,
        nombre: grupo.nombre,
        textoSinGrupo: textoLimpio.trim(),
      };
    }

    if (esBlackout || tienePalabraGeneral) {
      return {
        exito: true,
        id: `1 thru ${TraductorLuces.gruposActivos.length}`,
        nombre: 'General (Todos)',
        textoSinGrupo: textoNormalizado,
      };
    }

    return {
      exito: false,
      error:
        'No se identificó el grupo o zona. Prueba indicando: frontales, contraluz, laterales, wash, móviles, público o "grupo 1".',
    };
  }

  private static resolverIntensidad(
    textoSinGrupo: string,
    palabras: readonly string[],
    esBlackout: boolean
  ): ResolucionIntensidadInterna {
    const tieneApagar = esBlackout || PALABRAS_APAGAR.some((palabra) => palabras.includes(palabra));
    const tieneEncender = PALABRAS_ENCENDER.some((palabra) => palabras.includes(palabra));
    const tieneAjustar = PALABRAS_AJUSTAR.some((palabra) => palabras.includes(palabra));

    if (/\d+\.\d+\.\d+/.test(textoSinGrupo) || /\d+\.\./.test(textoSinGrupo) || /\.\.\d+/.test(textoSinGrupo)) {
      return {
        exito: false,
        error: 'El valor de intensidad contiene un formato numérico malformado.',
      };
    }

    const matchPorcentaje = /(-?\d+(?:\.\d+)?)\s*%/.exec(textoSinGrupo);
    const matchNumero = /(?:^|\s)(-?\d+(?:\.\d+)?)(?:\s|$)/.exec(textoSinGrupo);
    const numeroCandidatoStr = matchPorcentaje ? matchPorcentaje[1] : matchNumero ? matchNumero[1] : null;

    if (numeroCandidatoStr !== null) {
      const numero = Number(numeroCandidatoStr);
      if (!Number.isFinite(numero) || Number.isNaN(numero)) {
        return {
          exito: false,
          error: 'El valor de intensidad contiene un formato numérico malformado.',
        };
      }

      if (numero < 0 || numero > 100) {
        return {
          exito: false,
          error: 'El valor de intensidad debe estar entre 0 y 100%.',
        };
      }

      if (tieneApagar && numero > 0) {
        return {
          exito: false,
          error: 'Orden contradictoria: no se puede apagar con un valor de intensidad mayor a 0%.',
        };
      }

      const valorRedondeado = Number.isInteger(numero)
        ? String(numero)
        : String(Math.round(numero * 100) / 100);

      if (numero === 0) {
        return { exito: true, accion: 'apagar', valor: '0' };
      }
      if (tieneEncender) {
        return { exito: true, accion: 'encender', valor: valorRedondeado };
      }
      return { exito: true, accion: 'ajustar', valor: valorRedondeado };
    }

    const intensidadEscrita = VALORES_INTENSIDAD_ESCRITOS
      .filter(({ frase }) => new RegExp(`\\b${frase.replace(/\s+/g, '\\s+')}\\b`).test(textoSinGrupo))
      .sort((a, b) => b.frase.length - a.frase.length)[0];
    if (intensidadEscrita !== undefined) {
      if (tieneApagar && intensidadEscrita.valor > 0) {
        return {
          exito: false,
          error: 'Orden contradictoria: no se puede apagar con una intensidad mayor a 0%.',
        };
      }

      return {
        exito: true,
        accion: tieneApagar
          ? 'apagar'
          : tieneEncender
            ? 'encender'
            : 'ajustar',
        valor: String(intensidadEscrita.valor),
      };
    }

    if (tieneApagar) {
      return { exito: true, accion: 'apagar', valor: '0' };
    }

    if (PALABRAS_INTENSIDAD_CERO.some((palabra) => palabras.includes(palabra))) {
      return { exito: true, accion: 'apagar', valor: '0' };
    }

    if (PALABRAS_INTENSIDAD_CINCUENTA.some((palabra) => palabras.includes(palabra))) {
      return { exito: true, accion: 'ajustar', valor: '50' };
    }

    if (tieneEncender) {
      return { exito: true, accion: 'encender', valor: '100' };
    }

    if (tieneAjustar) {
      return {
        exito: false,
        error:
          'Especifica el nivel o porcentaje de intensidad para ajustar (ej. "subir frontales al 70%").',
      };
    }

    return {
      exito: false,
      error:
        'Indica una acción o intensidad (ej. "encender", "apagar", "al 50%") o un color (ej. "rojo", "azul", "ámbar").',
    };
  }
}
