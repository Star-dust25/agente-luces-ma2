import { ComandoLuces, TipoAccionLuz } from '../interfaces/ComandoLuces';

/**
 * Contrato para los constructores de comandos nativos de GrandMA2 (Inversión de Dependencias).
 */
export interface IConstructorComandosMA2 {
  construirComando(comando: ComandoLuces): string;
  construirComandoLogin(usuario: string, contrasena: string): string;
}

/**
 * Servicio responsable de traducir objetos tipados del frontend a sintaxis exacta
 * de línea de comandos para GrandMA2 vía Telnet (RF-04, RF-05 y RF-07).
 */
export class ConstructorComandosMA2 implements IConstructorComandosMA2 {
  private static readonly TERMINADOR_LINEA_MA2 = '\r\n';
  private static readonly INTENSIDAD_MINIMA = 0;
  private static readonly INTENSIDAD_MAXIMA = 100;
  private static readonly EXPRESION_GRUPO_VALIDO = /^\d+(?:\s*(?:thru|\+|-)\s*\d+)*$/i;
  private static readonly EXPRESION_PRESET_COLOR_VALIDO = /^(?:4\.)?[1-9]\d?$/;
  private static readonly EXPRESION_EXECUTOR_VALIDO = /^[1-9]\d{0,2}$/;
  private static readonly EXPRESION_CUE_VALIDO = /^\d+(?:\.\d{1,3})?$/;
  private static readonly EXPRESION_CARACTERES_CONTROL = /[\r\n\0]/;

  /**
   * Construye la instrucción Telnet exacta que requiere la consola GrandMA2.
   * Ejemplos: "Group 1 At 50\r\n", "Group 1 At Preset 4.2\r\n", "Go Executor 1\r\n"
   */
  public construirComando(comando: ComandoLuces): string {
    switch (comando.tipo) {
      case 'intensidad':
        return this.construirComandoIntensidad(comando);
      case 'color':
        return this.construirComandoColor(comando);
      case 'cue':
        return this.construirComandoCue(comando);
      case 'programador':
        return this.construirComandoProgramador(comando);
      case 'executor':
        return this.construirComandoExecutor(comando);
      default: {
        const tipoNoSoportado: never = comando.tipo;
        throw new Error(`Tipo de parámetro no soportado para GrandMA2: ${String(tipoNoSoportado)}`);
      }
    }
  }

  /**
   * Construye la sentencia de autenticación Telnet para la sesión en GrandMA2.
   */
  public construirComandoLogin(usuario: string, contrasena: string): string {
    const usuarioLimpio = this.sanitizarCredencial(usuario, 'usuario');
    const contrasenaLimpia = this.sanitizarCredencial(contrasena, 'contraseña');

    return `login ${usuarioLimpio} ${contrasenaLimpia}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
  }

  /**
   * Traduce un comando de intensidad a sintaxis "Group <grupo> At <intensidad>\r\n".
   */
  private construirComandoIntensidad(comando: ComandoLuces): string {
    const grupoNormalizado = this.sanitizarGrupo(comando.grupo);
    const intensidadResuelta = this.resolverValorIntensidad(comando.accion, comando.valor);
    const fade =
      comando.fadeSegundos !== undefined
        ? (() => {
            const fadeLimpio = this.sanitizarFade(comando.fadeSegundos);
            return comando.fadeSegundos > 0 ? ` Fade ${fadeLimpio}` : '';
          })()
        : '';
    return `Group ${grupoNormalizado} At ${intensidadResuelta}${fade}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
  }

  /**
   * Traduce un comando de color a sintaxis de preset en GrandMA2:
   * "Group <grupo> At Preset 4.<indice>\r\n".
   */
  private construirComandoColor(comando: ComandoLuces): string {
    const grupoNormalizado = this.sanitizarGrupo(comando.grupo);
    const presetNormalizado = this.normalizarPresetColor(comando.valor);

    return `Group ${grupoNormalizado} At Preset ${presetNormalizado}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
  }

  /**
   * Traduce un comando de escena/cue a sintaxis Telnet de GrandMA2 (RF-07).
   */
  private construirComandoCue(comando: ComandoLuces): string {
    const executor = this.sanitizarExecutor(comando.executor ?? comando.grupo);

    switch (comando.accion) {
      case 'siguiente':
        return `Go Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'anterior':
        return `GoBack Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'detener':
        return `Off Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'ir_cue': {
        const numeroCue = this.sanitizarNumeroCue(comando.valor);
        const fade =
          comando.fadeSegundos !== undefined
            ? (() => {
                const fadeLimpio = this.sanitizarFade(comando.fadeSegundos);
                return comando.fadeSegundos > 0 ? ` Fade ${fadeLimpio}` : '';
              })()
            : '';
        return `Goto Cue ${numeroCue} Executor ${executor}${fade}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      }
      case 'guardar': {
        const tieneCue = comando.cue !== undefined && comando.cue.trim() !== '';
        const cue = tieneCue ? ` Cue ${this.sanitizarNumeroCue(comando.cue ?? '')}` : '';
        const flags = tieneCue ? '/merge /noconfirm' : '/noconfirm';
        const liberar = comando.liberarTrasGuardar === true
          ? `${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}ClearAll${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`
          : ConstructorComandosMA2.TERMINADOR_LINEA_MA2;
        return `Store${cue} Executor ${executor} ${flags}${liberar}`;
      }
      default:
        throw new Error(`Acción de cue no válida para GrandMA2: "${comando.accion}".`);
    }
  }

  private construirComandoExecutor(comando: ComandoLuces): string {
    const executor = this.sanitizarExecutor(comando.executor ?? comando.grupo);
    const numeroExecutor = Number(executor);
    if (numeroExecutor >= 1 && numeroExecutor <= 90) {
      switch (comando.accion) {
        case 'on':
          return `Executor ${executor} At 100${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
        case 'off':
          return `Executor ${executor} At 0${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
        case 'go':
          return `Go Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
        case 'toggle':
          return `Toggle Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
        default:
          throw new Error(`Acción de executor no válida: "${comando.accion}".`);
      }
    }
    switch (comando.accion) {
      case 'toggle':
        return `Toggle Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'on':
        return `On Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'off':
        return `Off Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      case 'go':
        return `Go Executor ${executor}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
      default:
        throw new Error(`Acción de executor no válida: "${comando.accion}".`);
    }
  }

  private sanitizarFade(valor: number): string {
    if (
      typeof valor !== 'number' ||
      !Number.isFinite(valor) ||
      valor < 0 ||
      valor > 60 ||
      Math.abs(valor * 10 - Math.round(valor * 10)) > 0.000001
    ) {
      throw new Error('Fade debe ser un número de 0 a 60 con máximo una decimal.');
    }
    return String(Math.round(valor * 10) / 10);
  }

  /**
   * Traduce acciones del Programador de GrandMA2:
   * - seleccionar: "ClearSelection\r\nGroup <selector>\r\n"
   * - liberar: "ClearAll\r\n"
   */
  private construirComandoProgramador(comando: ComandoLuces): string {
    if (
      ConstructorComandosMA2.EXPRESION_CARACTERES_CONTROL.test(comando.grupo) ||
      ConstructorComandosMA2.EXPRESION_CARACTERES_CONTROL.test(comando.valor) ||
      comando.grupo.includes(';') ||
      comando.valor.includes(';')
    ) {
      throw new Error('El comando de programador contiene caracteres de control inválidos.');
    }

    if (comando.accion === 'liberar') {
      if (comando.grupo.trim().length > 0 || comando.valor.trim().length > 0) {
        throw new Error('La acción liberar (ClearAll) no admite grupo ni valor adicional.');
      }
      return `ClearAll${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
    }

    if (comando.accion === 'seleccionar') {
      if (comando.valor.trim().length > 0) {
        throw new Error('La acción seleccionar no admite valor adicional.');
      }
      const selector = this.sanitizarGrupoSeleccion(comando.grupo);
      return `ClearSelection${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}Group ${selector}${ConstructorComandosMA2.TERMINADOR_LINEA_MA2}`;
    }

    throw new Error(`Acción de programador no válida para GrandMA2: "${comando.accion}".`);
  }

  private sanitizarGrupoSeleccion(grupo: string): string {
    const limpio = grupo.trim().replace(/\s+/g, ' ');
    if (/^[1-6]$/.test(limpio)) {
      return limpio;
    }

    const rango = /^([1-6])\s+thru\s+([1-6])$/i.exec(limpio);
    if (rango !== null) {
      const inicio = Number(rango[1]);
      const fin = Number(rango[2]);
      if (inicio <= fin) {
        return `${inicio} thru ${fin}`;
      }
    }

    if (/^[1-6](?:\s*\+\s*[1-6])+$/.test(limpio)) {
      const partes = limpio.split(/\s*\+\s*/);
      if (new Set(partes).size === partes.length) {
        return partes.join(' + ');
      }
    }

    throw new Error(
      `El grupo "${grupo}" no es válido para selección (usa enteros únicos del 1 al 6, suma con + o rango "1 thru 6").`
    );
  }

  /**
   * Normaliza el identificador del preset de color hacia el pool 4 de GrandMA2.
   */
  private normalizarPresetColor(valorPreset: string): string {
    const presetLimpio = valorPreset.trim();
    if (!ConstructorComandosMA2.EXPRESION_PRESET_COLOR_VALIDO.test(presetLimpio)) {
      throw new Error(
        `El preset de color "${valorPreset}" no es válido. Se esperaba un índice de preset (ej. "4.2" o "2").`
      );
    }

    return presetLimpio.includes('.') ? presetLimpio : `4.${presetLimpio}`;
  }

  private sanitizarExecutor(executorTexto: string): string {
    if (ConstructorComandosMA2.EXPRESION_CARACTERES_CONTROL.test(executorTexto)) {
      throw new Error('El identificador de executor contiene caracteres de control inválidos.');
    }

    const limpio = executorTexto.trim();
    const numero = Number(limpio);
    if (!ConstructorComandosMA2.EXPRESION_EXECUTOR_VALIDO.test(limpio) || !Number.isInteger(numero) || numero < 1 || numero > 210) {
      throw new Error(
        `El executor "${executorTexto}" no es válido. Debe ser un entero entre 1 y 210.`
      );
    }
    return limpio;
  }

  private sanitizarNumeroCue(cueTexto: string): string {
    if (ConstructorComandosMA2.EXPRESION_CARACTERES_CONTROL.test(cueTexto)) {
      throw new Error('El número de cue contiene caracteres de control inválidos.');
    }

    const limpio = cueTexto.trim();
    if (!ConstructorComandosMA2.EXPRESION_CUE_VALIDO.test(limpio) || Number(limpio) <= 0) {
      throw new Error(
        `El número de cue "${cueTexto}" no es válido. Se esperaba un número positivo (ej. "3" o "2.5").`
      );
    }
    return limpio;
  }

  /**
   * Normaliza el identificador de grupo y verifica que cumpla con la sintaxis segura de GrandMA2.
   */
  private sanitizarGrupo(grupo: string): string {
    const grupoNormalizado = grupo.trim().replace(/\s+/g, ' ');

    if (
      grupoNormalizado.length === 0 ||
      !ConstructorComandosMA2.EXPRESION_GRUPO_VALIDO.test(grupoNormalizado)
    ) {
      throw new Error(
        `El grupo "${grupo}" no es válido. Se esperaba un número o rango de GrandMA2 (ej. "1" o "1 thru 10").`
      );
    }

    return grupoNormalizado;
  }

  /**
   * Calcula y valida el nivel de intensidad final en el rango [0, 100].
   * Si la acción es "apagar", fuerza la intensidad a 0 independientemente del valor recibido.
   */
  private resolverValorIntensidad(accion: TipoAccionLuz, valorTexto: string): number {
    if (accion === 'apagar') {
      return ConstructorComandosMA2.INTENSIDAD_MINIMA;
    }

    const valorLimpio = valorTexto.trim();
    if (valorLimpio.length === 0) {
      throw new Error('El valor de intensidad no puede estar vacío.');
    }

    const valorNumerico = Number(valorLimpio);
    if (!Number.isFinite(valorNumerico)) {
      throw new Error(`El valor de intensidad "${valorTexto}" no es un número válido.`);
    }

    if (
      valorNumerico < ConstructorComandosMA2.INTENSIDAD_MINIMA ||
      valorNumerico > ConstructorComandosMA2.INTENSIDAD_MAXIMA
    ) {
      throw new Error(
        `La intensidad (${valorNumerico}) está fuera del rango permitido (${ConstructorComandosMA2.INTENSIDAD_MINIMA}-${ConstructorComandosMA2.INTENSIDAD_MAXIMA}).`
      );
    }

    return Number.isInteger(valorNumerico)
      ? valorNumerico
      : Math.round(valorNumerico * 100) / 100;
  }

  /**
   * Valida que las credenciales no contengan saltos de línea ni caracteres de control Telnet.
   */
  private sanitizarCredencial(valor: string, nombreCampo: string): string {
    if (ConstructorComandosMA2.EXPRESION_CARACTERES_CONTROL.test(valor)) {
      throw new Error(`El campo ${nombreCampo} contiene un formato inválido para Telnet.`);
    }

    const textoLimpio = valor.trim();
    if (textoLimpio.length === 0) {
      throw new Error(`El campo ${nombreCampo} contiene un formato inválido para Telnet.`);
    }

    return textoLimpio;
  }
}
