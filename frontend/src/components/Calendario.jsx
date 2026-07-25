import { useEffect, useState, useMemo } from 'react';

const Calendario = ({ isLogeado, onActualizarResultado }) => {
  const API_URL = "http://localhost:3001";

  const [partidos, setPartidos] = useState([]);
  const [equipos, setEquipos] = useState([]);

  // Estados para Filtros y Paginación
  const [equipoFiltro, setEquipoFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('todos'); // 'todos', 'jugados', 'pendientes'
  const [paginaActual, setPaginaActual] = useState(1);
  const partidosPorPagina = 5;

  // Estados de Modales
  const [modalPartido, setModalPartido] = useState({ abierto: false, modo: 'crear', id: null });
  const [modalResultado, setModalResultado] = useState({ abierto: false, id: null });
  const [modalEliminar, setModalEliminar] = useState({ abierto: false, id: null, nombreMatch: '' });

  // Estados de Formularios
  const [formPartido, setFormPartido] = useState({
    equipo_local_id: '',
    equipo_visitante_id: '',
    fecha: '',
    horario: '',
    lugar: ''
  });
  const [formResultado, setFormResultado] = useState({ puntos_local: '', puntos_visitante: '' });
  const [errorModal, setErrorModal] = useState('');

  const cargarDatos = () => {
    fetch(`${API_URL}/partidos`)
      .then(res => res.json())
      .then(data => setPartidos(data))
      .catch(err => console.error("Error al cargar el calendario:", err));

    fetch(`${API_URL}/equipos`)
      .then(res => res.json())
      .then(data => setEquipos(data))
      .catch(err => console.error("Error al cargar los equipos:", err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Volver a la primera página si cambian los filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [equipoFiltro, estadoFiltro]);

  const formatearFecha = (fechaString) => {
    if (!fechaString) return '';
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
    return new Date(fechaString).toLocaleDateString('es-AR', opciones);
  };

  // --- LÓGICA DE FILTRADO Y ORDENAMIENTO ---
  const partidosProcesados = useMemo(() => {
    return partidos
      // 1. Filtrar
      .filter(p => {
        const coincideEquipo = equipoFiltro === '' || 
          p.equipo_local_id === parseInt(equipoFiltro) || 
          p.equipo_visitante_id === parseInt(equipoFiltro);

        const tieneResultado = p.puntos_local !== null && p.puntos_visitante !== null;
        const coincideEstado = 
          estadoFiltro === 'todos' ||
          (estadoFiltro === 'jugados' && tieneResultado) ||
          (estadoFiltro === 'pendientes' && !tieneResultado);

        return coincideEquipo && coincideEstado;
      })
      // 2. Ordenar del más nuevo al más viejo (por fecha y horario)
      .sort((a, b) => {
        const fechaA = new Date(`${a.fecha.split('T')[0]}T${a.horario || '00:00'}`);
        const fechaB = new Date(`${b.fecha.split('T')[0]}T${b.horario || '00:00'}`);
        return fechaB - fechaA; // Orden descendente
      });
  }, [partidos, equipoFiltro, estadoFiltro]);

  // --- LÓGICA DE PAGINACIÓN ---
  const totalPaginas = Math.ceil(partidosProcesados.length / partidosPorPagina);
  const indiceUltimoPartido = paginaActual * partidosPorPagina;
  const indicePrimerPartido = indiceUltimoPartido - partidosPorPagina;
  const partidosPaginados = partidosProcesados.slice(indicePrimerPartido, indiceUltimoPartido);

  const manejarGuardarPartido = (e) => {
    e.preventDefault();
    setErrorModal('');
    const token = localStorage.getItem('token');

    if (parseInt(formPartido.equipo_local_id) === parseInt(formPartido.equipo_visitante_id)) {
      setErrorModal('El equipo local y el visitante no pueden ser el mismo.');
      return;
    }

    const url = modalPartido.modo === 'crear'
      ? `${API_URL}/partidos`
      : `${API_URL}/partidos/edit/${modalPartido.id}`;

    const metodo = modalPartido.modo === 'crear' ? 'POST' : 'PUT';

    fetch(url, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formPartido)
    })
      .then(async res => {
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'Error al procesar el partido.');
        }
        setModalPartido({ abierto: false, modo: 'crear', id: null });
        cargarDatos();
      })
      .catch(err => setErrorModal(err.message));
  };

  const manejarGuardarResultado = (e) => {
    e.preventDefault();
    setErrorModal('');
    const token = localStorage.getItem('token');

    fetch(`${API_URL}/partidos/resultado/${modalResultado.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        puntos_local: parseInt(formResultado.puntos_local),
        puntos_visitante: parseInt(formResultado.puntos_visitante)
      })
    })
      .then(async res => {
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'Error al cargar el resultado.');
        }
        setModalResultado({ abierto: false, id: null });
        cargarDatos();

        if (onActualizarResultado) {
          onActualizarResultado();
        }
      })
      .catch(err => setErrorModal(err.message));
  };

  const manejarEliminarPartido = () => {
    setErrorModal('');
    const token = localStorage.getItem('token');

    fetch(`${API_URL}/partidos/delete/${modalEliminar.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(async res => {
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'No se pudo eliminar el partido.');
        }
        setModalEliminar({ abierto: false, id: null, nombreMatch: '' });
        cargarDatos();
        if (onActualizarResultado) {
          onActualizarResultado();
        }
      })
      .catch(err => setErrorModal(err.message));
  };

  const abrirEditarPartido = (p) => {
    const fechaFormateada = p.fecha ? p.fecha.split('T')[0] : '';
    setFormPartido({
      equipo_local_id: p.equipo_local_id,
      equipo_visitante_id: p.equipo_visitante_id,
      fecha: fechaFormateada,
      horario: p.horario || '',
      lugar: p.lugar || ''
    });
    setErrorModal('');
    setModalPartido({ abierto: true, modo: 'editar', id: p.id });
  };

  const abrirCargarResultado = (p) => {
    setFormResultado({
      puntos_local: p.puntos_local !== null ? p.puntos_local : '',
      puntos_visitante: p.puntos_visitante !== null ? p.puntos_visitante : ''
    });
    setErrorModal('');
    setModalResultado({ abierto: true, id: p.id });
  };

  return (
    <div className="calendario-seccion" style={{ padding: '20px' }}>

      {/* HEADER Y BOTÓN DE CREAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <span className='titulo'>Calendario de partidos</span>

        {isLogeado && (
          <a
            onClick={() => {
              setFormPartido({ equipo_local_id: '', equipo_visitante_id: '', fecha: '', horario: '', lugar: '' });
              setErrorModal('');
              setModalPartido({ abierto: true, modo: 'crear', id: null });
            }}
            style={{ display: 'flex', gap: '8px', fontSize: '14px', alignItems: 'center', cursor: 'pointer', fontFamily: 'Inter' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span> Agregar partido
          </a>
        )}
      </div>

      {/* BLOQUE DE FILTROS */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px', color: '#64748b', fontFamily: 'Inter' }}>Filtrar por Equipo</label>
          <select
            value={equipoFiltro}
            onChange={(e) => setEquipoFiltro(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'Inter' }}
          >
            <option value="">Todos los equipos</option>
            {equipos.map(e => (
              <option key={e.id} value={e.id}>{e.equipo_nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px', color: '#64748b', fontFamily: 'Inter' }}>Filtrar por Estado</label>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'Inter' }}
          >
            <option value="todos">Todos los partidos</option>
            <option value="jugados">Jugados (con resultado)</option>
            <option value="pendientes">Pendientes</option>
          </select>
        </div>
      </div>

      {/* CONTENEDOR DE TARJETAS */}
      <div className="calendario-contenedor">
        {partidosPaginados.length > 0 ? (
          partidosPaginados.map((partido) => {
            const tieneResultado = partido.puntos_local !== null && partido.puntos_visitante !== null;

            return (
              <div key={partido.id} className="tarjeta-partido" style={{ position: 'relative' }}>

                <div className="partido-meta-header">
                  <span className="meta-fecha">{formatearFecha(partido.fecha)}</span>
                  <span className="meta-hora">{partido.horario ? partido.horario.substring(0, 5) : 'Por definir'} hs</span>
                </div>

                <div className="partido-vs-bloque">
                  <div className="bando-equipo local">
                    <div className="escudo-wrapper">
                      <img
                        src={`${API_URL}/img/${partido.imagen_local || 'boca.png'}`}
                        alt={partido.equipo_local}
                      />
                    </div>
                    <span className="club-nombre">{partido.equipo_local}</span>
                  </div>

                  <div className="bando-centro">
                    {tieneResultado ? (
                      <div className="marcador-deportivo">
                        <span className="goles">{partido.puntos_local}</span>
                        <span className="guion">-</span>
                        <span className="goles">{partido.puntos_visitante}</span>
                      </div>
                    ) : (
                      <div className="vs-badge">VS</div>
                    )}
                  </div>

                  <div className="bando-equipo visitante">
                    <div className="escudo-wrapper">
                      <img
                        src={`${API_URL}/img/${partido.imagen_visitante || 'boca.png'}`}
                        alt={partido.equipo_visitante}
                      />
                    </div>
                    <span className="club-nombre">{partido.equipo_visitante}</span>
                  </div>
                </div>

                <div className="partido-meta-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <span className="meta-estadio">Estadio: {partido.lugar}</span>

                  {isLogeado && (
                    <div style={{ display: 'flex', gap: '32px' }}>
                      <a
                        onClick={() => abrirCargarResultado(partido)}
                        style={{ display: 'flex', gap: '8px', fontSize: '14px', alignItems: 'center', cursor: 'pointer', fontFamily: 'Inter' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span> Cargar resultado
                      </a>
                      <a
                        onClick={() => abrirEditarPartido(partido)}
                        style={{ display: 'flex', gap: '8px', fontSize: '14px', alignItems: 'center', cursor: 'pointer', fontFamily: 'Inter' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span> Editar partido
                      </a>
                      <a
                        onClick={() => setModalEliminar({ abierto: true, id: partido.id, nombreMatch: `${partido.equipo_local} vs ${partido.equipo_visitante}` })}
                        style={{ display: 'flex', gap: '8px', fontSize: '14px', alignItems: 'center', cursor: 'pointer', fontFamily: 'Inter' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span> Eliminar partido
                      </a>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        ) : (
          <p className="sin-partidos">No se encontraron partidos con los filtros aplicados.</p>
        )}
      </div>

      {/* CONTROLES DE PAGINACIÓN */}
      {totalPaginas > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
          <button
            onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}
            disabled={paginaActual === 1}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: paginaActual === 1 ? '#e2e8f0' : '#1e293b',
              color: paginaActual === 1 ? '#94a3b8' : '#fff',
              cursor: paginaActual === 1 ? 'not-allowed' : 'pointer',
              fontWeight: '600'
            }}
          >
            Anterior
          </button>

          <span style={{ fontFamily: 'Inter', fontSize: '14px', color: '#475569' }}>
            Página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong>
          </span>

          <button
            onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))}
            disabled={paginaActual === totalPaginas}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: paginaActual === totalPaginas ? '#e2e8f0' : '#1e293b',
              color: paginaActual === totalPaginas ? '#94a3b8' : '#fff',
              cursor: paginaActual === totalPaginas ? 'not-allowed' : 'pointer',
              fontWeight: '600'
            }}
          >
            Siguiente
          </button>
        </div>
      )}

      {/* MODAL CREAR / EDITAR PARTIDO */}
      {modalPartido.abierto && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '16px', maxWidth: '500px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 20px 0', fontFamily: 'inter', fontSize: '20px', color: '#560617' }}>
              {modalPartido.modo === 'crear' ? 'CARGAR PARTIDO' : 'MODIFICAR PARTIDO'}
            </h2>

            <form onSubmit={manejarGuardarPartido} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Equipo Local</label>
                <select
                  value={formPartido.equipo_local_id}
                  onChange={e => setFormPartido({ ...formPartido, equipo_local_id: e.target.value })}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inter' }}
                >
                  <option value="">Seleccionar club</option>
                  {equipos.map(e => <option key={e.id} value={e.id}>{e.equipo_nombre}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Equipo Visitante</label>
                <select
                  value={formPartido.equipo_visitante_id}
                  onChange={e => setFormPartido({ ...formPartido, equipo_visitante_id: e.target.value })}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inter' }}
                >
                  <option value="">Seleccionar club</option>
                  {equipos.map(e => <option key={e.id} value={e.id}>{e.equipo_nombre}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Fecha</label>
                  <input
                    type="date"
                    value={formPartido.fecha}
                    onChange={e => setFormPartido({ ...formPartido, fecha: e.target.value })}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inter' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Horario</label>
                  <input
                    type="time"
                    value={formPartido.horario}
                    onChange={e => setFormPartido({ ...formPartido, horario: e.target.value })}
                    required
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Lugar</label>
                <input
                  type="text"
                  placeholder="Ej: Estadio Ferro Carril Oeste"
                  value={formPartido.lugar}
                  onChange={e => setFormPartido({ ...formPartido, lugar: e.target.value })}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>

              {errorModal && (
                <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', fontSize: '14px' }}>
                  ⚠️ {errorModal}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px' }}>
                <button type="button" className="btn-cancelar-proto" onClick={() => setModalPartido({ abierto: false, modo: 'crear', id: null })}>
                  Cancelar
                </button>
                <button type="submit" className="btn-submit-alta-proto">
                  Guardar Partido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RESULTADO */}
      {modalResultado.abierto && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '16px', maxWidth: '400px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 20px 0', fontFamily: 'inter', fontSize: '20px', color: '#560617' }}>CARGAR RESULTADOS</h2>
            <form onSubmit={manejarGuardarResultado} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              <div style={{ display: 'grid', gap: '20px', alignItems: 'center', textAlign: 'center' }}>
                <div>
                  <label style={{ display: 'flex', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Puntos equipo local</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formResultado.puntos_local}
                    onChange={e => setFormResultado({ ...formResultado, puntos_local: e.target.value })}
                    required
                    style={{ width: '100%', padding: '8px', fontSize: '18px', textAlign: 'center', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', marginBottom: '8px', color: '#000000', fontSize: '14px', fontFamily: 'inter' }}>Puntos equipo visitante</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formResultado.puntos_visitante}
                    onChange={e => setFormResultado({ ...formResultado, puntos_visitante: e.target.value })}
                    required
                    style={{ width: '100%', padding: '8px', fontSize: '18px', textAlign: 'center', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {errorModal && (
                <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', fontSize: '14px' }}>
                  ⚠️ {errorModal}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px' }}>
                <button type="button" className="btn-cancelar-proto" onClick={() => setModalResultado({ abierto: false, id: null })}>
                  Cancelar
                </button>
                <button type="submit" className="btn-submit-alta-proto">
                  Guardar resultado
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR */}
      {modalEliminar.abierto && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '16px', maxWidth: '450px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '15px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#ef4444' }}>warning</span>
            </div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1.4rem', color: '#1e293b', textAlign: 'center' }}>¿Confirmás que querés eliminar este partido?</h3>
            <p style={{ margin: '0 0 20px 0', color: '#64748b', lineHeight: '1.5', textAlign: 'center' }}>
              Esta acción removerá de forma permanente el partido programado: <br />
              <strong>{modalEliminar.nombreMatch}</strong>.
            </p>

            {errorModal && (
              <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}>
                ⚠️ {errorModal}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => { setModalEliminar({ abierto: false, id: null, nombreMatch: '' }); setErrorModal(''); }}
                style={{ backgroundColor: '#e2e8f0', color: '#334155', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={manejarEliminarPartido}
                style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Calendario;