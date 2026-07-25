import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const EditarEquipo = ({ isLoggedIn }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_URL = "http://localhost:3001";
  const fileInputRef = useRef(null);

  const [nombreEquipo, setNombreEquipo] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [imagenArchivo, setImagenArchivo] = useState(null);
  const [imagenUrlActual, setImagenUrlActual] = useState('');

  const [entrenador, setEntrenador] = useState({ id: null, nombre: '', apellido: '' });
  const [jugadores, setJugadores] = useState([]);

  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);

  // 1. Cargar los datos base del equipo y su director técnico
  useEffect(() => {
    fetch(`${API_URL}/equipos`)
      .then(res => res.json())
      .then(data => {
        const encontrado = data.find(e => e.id === parseInt(id));
        if (encontrado) {
          setNombreEquipo(encontrado.equipo_nombre || encontrado.nombre || '');
          setLocalidad(encontrado.localidad || '');
          setImagenUrlActual(encontrado.imagen || 'Logo.svg');
          
          setEntrenador({
            id: encontrado.entrenador_id || null, 
            nombre: encontrado.entrenador_nombre || '',
            apellido: encontrado.entrenador_apellido || ''
          });
        }
      })
      .catch(err => console.error("Error al recuperar equipo para edición:", err));
  }, [id]);

  // 2. Cargar los jugadores una vez que sepamos el nombre del equipo
  useEffect(() => {
    if (!nombreEquipo) return;

    fetch(`${API_URL}/jugadores`)
      .then(res => res.json())
      .then(data => {
        // Filtramos macheando por el nombre del equipo como en tu listado original
        const filtrados = data.filter(j => j.nombre_equipo === nombreEquipo);
        
        if (filtrados.length > 0) {
          setJugadores(filtrados.map(j => ({
            id: j.id,
            nombre: j.nombre_jugador || '',
            apellido: j.apellido_jugador || '',
            categoria: j.categoria_jugador || ''
          })));
        } else {
          setJugadores([
            { nombre: '', apellido: '', categoria: '' },
            { nombre: '', apellido: '', categoria: '' }
          ]);
        }
      })
      .catch(err => console.error("Error al recuperar jugadores:", err));
  }, [nombreEquipo]);

  const manejarCambioEntrenador = (campo, valor) => {
    setEntrenador(prev => ({ ...prev, [campo]: valor }));
  };

  const manejarCambioJugador = (index, campo, valor) => {
    const nuevosJugadores = [...jugadores];
    nuevosJugadores[index][campo] = valor;
    setJugadores(nuevosJugadores);
  };

  const agregarFilaJugador = () => {
    setJugadores([...jugadores, { nombre: '', apellido: '', categoria: '' }]);
  };

  const removerFilaJugador = (indexARemover) => {
    if (jugadores.length > 1) {
      setJugadores(jugadores.filter((_, index) => index !== indexARemover));
    } else {
      setJugadores([{ nombre: '', apellido: '', categoria: '' }]);
    }
  };

  const activarCargaArchivo = () => {
    fileInputRef.current.click();
  };

  const manejarCambioArchivo = (e) => {
    const archivo = e.target.files[0];
    if (archivo) setImagenArchivo(archivo);
  };

  const removerArchivo = () => {
    setImagenArchivo(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatearTamano = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(1) + 'MB';
  };

  const manejarGuardarEdicion = (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    setMensaje('');
    setEsError(false);

    const nombreImagenFinal = imagenArchivo ? imagenArchivo.name : imagenUrlActual;

    const payload = {
      equipo_nombre: nombreEquipo, 
      localidad,
      imagen_url: nombreImagenFinal,
      entrenador,
      jugadores: jugadores.filter(j => j.nombre.trim() !== '' && j.apellido.trim() !== '')
    };

    fetch(`${API_URL}/equipos/edit/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })
      .then(async res => {
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || 'Error al guardar los cambios.');
        }
        setEsError(false);
        setMensaje('¡Equipo actualizado correctamente!');
        setTimeout(() => navigate(`/torneo-de-basquet/equipos/${id}`), 1500);
      })
      .catch(err => {
        console.error(err);
        setEsError(true);
        setMensaje(err.message || 'Error al intentar conectar con el servidor.');
      });
  };

  if (!isLoggedIn) {
    return (
      <div className="panel-admin-bloqueado" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Acceso Denegado</h2>
        <p>Iniciá sesión como administrador para poder editar la información de los clubes.</p>
      </div>
    );
  }

  return (
    <div className="alta-unificada-contenedor-page">
      <div className="alta-unificada-card">

        {mensaje && (
          <div className={`mensaje-alerta-proto ${esError ? 'error' : 'exito'}`}>
            {mensaje}
          </div>
        )}

        <form onSubmit={manejarGuardarEdicion} className="formulario-liga">
          
          <div className="seccion-bloque">
            <h2 className="subtitulo-alta">EDITAR EQUIPO</h2>
            <div className="fila-inputs">
              <div className="campo-wrapper">
                <label>Nombre <span className="asterisco">*</span></label>
                <input type="text" value={nombreEquipo} onChange={(e) => setNombreEquipo(e.target.value)} required />
              </div>
              <div className="campo-wrapper">
                <label>Localidad <span className="asterisco">*</span></label>
                <input type="text" value={localidad} onChange={(e) => setLocalidad(e.target.value)} required />
              </div>
            </div>

            <div className="uploader-real-container">
              <input type="file" ref={fileInputRef} onChange={manejarCambioArchivo} accept="image/*" style={{ display: 'none' }} />
              <button type="button" className="btn-upload-proto" onClick={activarCargaArchivo}>
                <span className="material-symbols-outlined icon-btn">upload</span>
                Reemplazar escudo
              </button>

              {imagenArchivo ? (
                <div className="file-tag-proto">
                  <span className="material-symbols-outlined icon-pic">image</span>
                  <span className="file-name">{imagenArchivo.name}</span>
                  <span className="file-size">{formatearTamano(imagenArchivo.size)}</span>
                  <span className="btn-remove-file-proto" onClick={removerArchivo}>✕</span>
                </div>
              ) : (
                <div className="file-tag-proto actual-file-info">
                  <span className="material-symbols-outlined icon-pic">cloud_done</span>
                  <span className="file-name">Escudo actual: {imagenUrlActual}</span>
                </div>
              )}
            </div>
          </div>

          <hr className="separador-alta-proto" />

          <div className="seccion-bloque">
            <h2 className="subtitulo-alta">ENTRENADOR</h2>
            <div className="fila-inputs-dos-col">
              <div className="campo-wrapper">
                <label>Nombre <span className="asterisco">*</span></label>
                <input type="text" placeholder="Nombre" value={entrenador.nombre} onChange={(e) => manejarCambioEntrenador('nombre', e.target.value)} required />
              </div>
              <div className="campo-wrapper">
                <label>Apellido <span className="asterisco">*</span></label>
                <input type="text" placeholder="Apellido" value={entrenador.apellido} onChange={(e) => manejarCambioEntrenador('apellido', e.target.value)} required />
              </div>
            </div>
          </div>

          <hr className="separador-alta-proto" />

          <div className="seccion-bloque">
            <h2 className="subtitulo-alta">JUGADORES</h2>
            {jugadores.map((jugador, index) => (
              <div key={jugador.id || index} className="fila-inputs-jugador-con-accion jugador-fila">
                <div className="campo-wrapper">
                  <label>Nombre <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Nombre" value={jugador.nombre} onChange={(e) => manejarCambioJugador(index, 'nombre', e.target.value)} required />
                </div>
                <div className="campo-wrapper">
                  <label>Apellido <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Apellido" value={jugador.apellido} onChange={(e) => manejarCambioJugador(index, 'apellido', e.target.value)} required />
                </div>
                <div className="campo-wrapper">
                  <label>Categoría <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Categoría" value={jugador.categoria} onChange={(e) => manejarCambioJugador(index, 'categoria', e.target.value)} required />
                </div>
                
                <div className="accion-eliminar-wrapper">
                  <button 
                    type="button" 
                    className="btn-eliminar-jugador-fila" 
                    onClick={() => removerFilaJugador(index)}
                    title="Remover fila"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
            ))}
            <div className="contenedor-agregar-mas-proto">
              <button type="button" onClick={agregarFilaJugador} className="btn-agregar-jugador-proto">
                <span>+</span> Agregar jugador
              </button>
            </div>
          </div>

          <div className="contenedor-submit-final-proto">
            <button type="button" className="btn-cancelar-proto" onClick={() => navigate(`/torneo-de-basquet/equipos/${id}`)}>
              Cancelar
            </button>
            <button type="submit" className="btn-submit-alta-proto">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditarEquipo;