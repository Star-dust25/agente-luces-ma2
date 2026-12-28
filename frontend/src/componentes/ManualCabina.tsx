import { useMemo, useState } from 'react';
import { X } from '@phosphor-icons/react';
import type { ConfiguracionSistemaMA2 } from '../tipos/ipc';
import { ATAJOS_MANUAL, ENTRADAS_MANUAL, generarHtmlManual } from '../manual/generadorManual';

interface PropiedadesManualCabina {
  readonly abierto: boolean;
  readonly configuracion: ConfiguracionSistemaMA2;
  readonly alCerrar: () => void;
  readonly alProbar: (frase: string) => void;
}

export function ManualCabina({ abierto, configuracion, alCerrar, alProbar }: PropiedadesManualCabina) {
  const [pestana, setPestana] = useState<'comandos' | 'atajos' | 'voz'>('comandos');
  const [busqueda, setBusqueda] = useState('');
  const [estadoPdf, setEstadoPdf] = useState<string>('Listo para exportar');
  const entradasFiltradas = useMemo(() => {
    const consulta = busqueda.trim().toLowerCase();
    if (!consulta) return ENTRADAS_MANUAL;
    return ENTRADAS_MANUAL.filter((entrada) =>
      `${entrada.categoria} ${entrada.frase} ${entrada.variaciones.join(' ')} ${entrada.ma2}`.toLowerCase().includes(consulta)
    );
  }, [busqueda]);

  if (!abierto) return null;

  const descargarPdf = () => {
    setEstadoPdf('Preparando PDF...');
    const html = generarHtmlManual(configuracion);
    if (window.api?.exportarManualPdf !== undefined) {
      void window.api.exportarManualPdf(html).then(
        (resultado) => setEstadoPdf(resultado.mensaje),
        () => setEstadoPdf('No se pudo iniciar la exportación PDF.')
      );
    } else {
      const ventana = window.open('', '_blank', 'noopener,noreferrer');
      if (ventana === null) {
        setEstadoPdf('El navegador bloqueó la ventana de impresión.');
        return;
      }
      ventana.document.open();
      ventana.document.write(html);
      ventana.document.close();
      ventana.focus();
      ventana.print();
      setEstadoPdf('Abierta la impresión del navegador.');
    }
  };

  return (
    <div className="manual-cabina-superposicion" role="presentation" onMouseDown={(evento) => {
      if (evento.target === evento.currentTarget) alCerrar();
    }}>
      <section className="manual-cabina" role="dialog" aria-modal="true" aria-label="Manual de Cabina">
        <header className="manual-cabina-cabecera">
          <div>
            <span className="manual-eyebrow">ClauCode Lights</span>
            <h2>Manual de Cabina</h2>
          </div>
          <div className="manual-cabecera-acciones">
            <div className="manual-exportacion">
              <button type="button" className="btn-secundario manual-descarga" onClick={descargarPdf}>Descargar Manual (PDF)</button>
              <small role="status">{estadoPdf}</small>
            </div>
            <button type="button" className="boton-cerrar-manual" onClick={alCerrar} aria-label="Cerrar manual"><X /></button>
          </div>
        </header>
        <nav className="manual-pestanas" aria-label="Secciones del manual">
          <button type="button" className={pestana === 'comandos' ? 'activa' : ''} onClick={() => setPestana('comandos')}>Comandos naturales</button>
          <button type="button" className={pestana === 'atajos' ? 'activa' : ''} onClick={() => setPestana('atajos')}>Atajos de teclado</button>
          <button type="button" className={pestana === 'voz' ? 'activa' : ''} onClick={() => setPestana('voz')}>Voz baja y cabina</button>
        </nav>
        <div className="manual-cabina-contenido">
          {pestana === 'comandos' && (
            <>
              <input className="manual-buscador" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Buscar comando..." />
              <div className="manual-tabla" role="table">
                {entradasFiltradas.map((entrada) => (
                  <div className="manual-fila" role="row" key={`${entrada.categoria}-${entrada.frase}`}>
                    <div><span className="manual-categoria">{entrada.categoria}</span><strong>{entrada.frase}</strong><small>{entrada.variaciones.join(' · ')}</small></div>
                    <code>{entrada.ma2}</code>
                    <button type="button" onClick={() => { alCerrar(); alProbar(entrada.frase); }}>Probar</button>
                  </div>
                ))}
              </div>
            </>
          )}
          {pestana === 'atajos' && (
            <div className="manual-atajos">
              {ATAJOS_MANUAL.map((atajo) => <div key={atajo.accion}><span>{atajo.accion}</span><kbd>{atajo.atajo}</kbd></div>)}
            </div>
          )}
          {pestana === 'voz' && (
            <article className="manual-voz">
              <h3>Operación silenciosa</h3>
              <ol>
                <li>Selecciona el perfil Cabina silenciosa en Ajustes y el micrófono adecuado.</li>
                <li>Habla cerca del micrófono, con ritmo normal y una pausa breve antes de la orden.</li>
                <li>Observa el medidor y confirma visualmente la transcripción antes de ejecutar acciones sensibles.</li>
              </ol>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
