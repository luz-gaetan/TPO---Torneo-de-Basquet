import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const DetalleEquipo = ({ isLoggedIn }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_URL = "http://localhost:3001";

  const [equipo, setEquipo] = useState(null);
  const [jugadores, setJugadores] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [ultimosPartidos, setUltimosPartidos] = useState([]);
  
  const [cargando, setCargando] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/equipos`)
      .then(res => res.json())
      .then(data => {
        const encontrado = data.find(e => e.id === parseInt(id));
        setEquipo(encontrado);
      })
      .catch(err => console.error("Error al cargar equipo:", err));

    fetch(`${API_URL}/jugadores`)
      .then(res => res.json())
      .then(data => {
        const filtrados = data.filter(j => j.nombre_equipo === equipo?.equipo_nombre || j.id_equipo === parseInt(id));
        setJugadores(filtrados);
      })
      .catch(err => console.error("Error al cargar jugadores:", err));

    fetch(`${API_URL}/clasificacion`)
      .then(res => res.json())
      .then(data => {
        const stats = data.find(e => e.equipo === equipo?.equipo_nombre || e.id === parseInt(id));
        setEstadisticas(stats || { PJ: 0, PG: 0, PP: 0, Puntos: 0 });
      })
      .catch(err => console.error("Error al cargar stats:", err));

    fetch(`${API_URL}/partidos`)
      .then(res => res.json())
      .then(data => {
        const relacionados = data.filter(p => 
          p.equipo_local_id === parseInt(id) || p.equipo_visitante_id === parseInt(id)
        ).slice(0, 3);
        setUltimosPartidos(relacionados);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al cargar partidos:", err);
        setCargando(false);
      });
  }, [id, equipo?.equipo_nombre]);

  const manejarEliminarEquipo = () => {
    const token = localStorage.getItem('token');
    setErrorEliminar('');

    fetch(`${API_URL}/equipos/delete/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(async res => {
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'No se pudo eliminar el equipo.');
        }
        setMostrarModal(false);
        navigate('/torneo-de-basquet/equipos');
      })
      .catch(err => {
        console.error(err);
        setErrorEliminar(err.message);
      });
  };

  if (cargando) return <div className="cargando-detalle">Cargando la información del club...</div>;
  if (!equipo) return <div className="error-detalle">El equipo solicitado no existe o fue removido.</div>;

  return (
    <div className="detalle-equipo-page">
      
      <div className="detalle-header-card">
        <div className="detalle-club-bloque">
          <div className="detalle-escudo-wrapper">
            <img src={`${API_URL}/img/${equipo.imagen || 'boca.png'}`} alt={equipo.equipo_nombre} />
          </div>
          <div className="detalle-club-texto">
            <h1>{equipo.equipo_nombre}</h1>
            <p className="localidad-tag">Locación: {equipo.localidad || 'Localidad no definida'}</p>
          </div>
        </div>

        {isLoggedIn && (
          <div className="detalle-acciones-admin">
            <button className="btn-action-modificar" onClick={() => navigate(`/torneo-de-basquet/equipos/${id}/editar`)}>
              <span className="material-symbols-outlined">edit</span> Modificar
            </button>
            <button className="btn-action-eliminar" onClick={() => setMostrarModal(true)}>
              <span className="material-symbols-outlined">delete</span> Eliminar
            </button>
          </div>
        )}
      </div>

      <div className="detalle-grid-layout">
        
        <div className="detalle-col-izquierda">
          <div className="sub-bloque-info">
            <h2>ENTRENADOR</h2>
            <div className="entrenador-box-card">
              <span className="material-symbols-outlined icon-entrenador">badge</span>
              <div>
                <h3>{equipo.entrenador_nombre ? `${equipo.entrenador_nombre} ${equipo.entrenador_apellido}` : 'Sin entrenador asignado'}</h3>
              </div>
            </div>
          </div>

          <div className="sub-bloque-info grid-jugadores-seccion">
            <h2>JUGADORES</h2>
            {jugadores.length > 0 ? (
              <div className="lista-jugadores-tabla">
                {jugadores.map((j) => (
                  <div key={j.id} className="item-jugador-fila-detalle">
                    <div className="avatar-anonimo">
                      {j.nombre_jugador ? j.nombre_jugador[0] : 'J'}
                    </div>
                    <div className="jugador-datos-meta">
                      <p className="jugador-full-name">{j.nombre_jugador} {j.apellido_jugador}</p>
                      <p className="jugador-categoria-badge">{j.categoria_jugador || j.categoria}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="sin-datos-aviso">Aún no hay jugadores registrados.</p>
            )}
          </div>
        </div>

        <div className="detalle-col-derecha">
          
          <div className="sub-bloque-info">
            <h2>ESTADÍSTICAS</h2>
            <div className="grid-score-cards-stats">
              <div className="stat-card-mini">
                <span className="stat-valor">{estadisticas?.PJ || 0}</span>
                <span className="stat-label">Partidos jugados</span>
              </div>
              <div className="stat-card-mini card-ganados">
                <span className="stat-valor">{estadisticas?.PG || 0}</span>
                <span className="stat-label">Partidos ganados</span>
              </div>
              <div className="stat-card-mini card-perdidos">
                <span className="stat-valor">{estadisticas?.PP || 0}</span>
                <span className="stat-label">Partidos perdidos</span>
              </div>
              <div className="stat-card-mini card-puntos">
                <span className="stat-valor">{estadisticas?.Puntos || 0}</span>
                <span className="stat-label">Puntos obtenidos</span>
              </div>
            </div>
          </div>

          <div className="sub-bloque-info seccion-fixture-mini">
            <h2>ÚLTIMOS PARTIDOS</h2>
            {ultimosPartidos.length > 0 ? (
              <div className="fixture-mini-lista">
                {ultimosPartidos.map((p) => {
                  const esLocal = p.equipo_local_id === parseInt(id);
                  const puntosPropio = esLocal ? p.puntos_local : p.puntos_visitante;
                  const puntosRival = esLocal ? p.puntos_visitante : p.puntos_local;
                  let resultadoClase = "partido-pendiente";
                  let resultadoLetra = "VS";

                  return (
                    <div key={p.id} className="tarjeta-fixture-mini">
                      <div className="info-rival-marcador">
                        <p className="rival-nombre">
                          {esLocal ? `vs ${p.equipo_visitante}` : `${p.equipo_local}`}
                        </p>
                        <p className="fecha-estadio-meta">{p.lugar}</p>
                      </div>
                      {puntosPropio !== null && (
                        <div className="marcador-mini-score">
                          {p.puntos_local} - {p.puntos_visitante}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="sin-datos-aviso">Aún no jugo ningún partido.</p>
            )}
          </div>

        </div>
      </div>

      {mostrarModal && (
        <div className="modal-overlay-backdrop">
          <div className="modal-confirmar-card">
            <span className="material-symbols-outlined icon-advertencia-modal">warning</span>
            <h2>Eliminar a {equipo.equipo_nombre}</h2>
            <p>Una vez eliminado el equipo, no se puede recuperar.</p>
            
            {errorEliminar && <div className="alerta-error-modal">{errorEliminar}</div>}

            <div className="modal-acciones-wrapper">
              <button className="btn-modal-cancelar" onClick={() => { setMostrarModal(false); setErrorEliminar(''); }}>
                Cancelar
              </button>
              <button className="btn-modal-confirmar-borrar" onClick={manejarEliminarEquipo}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DetalleEquipo;