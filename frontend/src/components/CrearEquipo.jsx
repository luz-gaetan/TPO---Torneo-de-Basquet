import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const CrearEquipo = ({ isLoggedIn }) => {
  const API_URL = "http://localhost:3001";
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [nombreEquipo, setNombreEquipo] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [imagenArchivo, setImagenArchivo] = useState(null);

  const [entrenador, setEntrenador] = useState({ nombre: '', apellido: '' });
  
  const [jugadores, setJugadores] = useState([
    { nombre: '', apellido: '', categoria: '' },
    { nombre: '', apellido: '', categoria: '' }
  ]);

  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);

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

  const manejarAltaUnificada = (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    setMensaje('');
    setEsError(false);

    const nombreImagen = imagenArchivo ? imagenArchivo.name : 'boca.png';

    const payload = {
      nombre: nombreEquipo,
      localidad,
      imagen_url: nombreImagen, 
      entrenador,
      jugadores: jugadores.filter(j => j.nombre.trim() !== '' && j.apellido.trim() !== '')
    };

    fetch(`${API_URL}/equipos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setEsError(true);
          setMensaje(data.error);
        } else {
          setEsError(false);
          setMensaje(data.mensaje || '¡Equipo guardado con éxito!');
          
          setNombreEquipo('');
          setLocalidad('');
          setImagenArchivo(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          setEntrenador({ nombre: '', apellido: '' });
          setJugadores([
            { nombre: '', apellido: '', categoria: '' },
            { nombre: '', apellido: '', categoria: '' }
          ]);
          setTimeout(() => setMensaje(''), 5000);
        }
      })
      .catch(err => {
        console.error(err);
        setEsError(true);
        setMensaje('Ocurrió un error en la conexión con el servidor.');
      });
  };

  if (!isLoggedIn) {
    return (
      <div className="panel-admin-bloqueado" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Acceso Restringido</h2>
        <p>Debes iniciar sesión como administrador para gestionar las altas.</p>
      </div>
    );
  }

  return (
    <div className="alta-unificada-contenedor-page">
      <div className="alta-unificada-card">
        {mensaje && (
          <div className={esError ? "alerta-error" : "alerta-exito"}>
            {mensaje}
          </div>
        )}

        <form onSubmit={manejarAltaUnificada} className="formulario-liga">
          
          <div className="seccion-bloque">
            <h2 className="subtitulo-alta">CREAR EQUIPO</h2>
            <div className="fila-inputs">
              <div className="campo-wrapper">
                <label>Nombre <span className="asterisco">*</span></label>
                <input type="text" placeholder="Nombre equipo" value={nombreEquipo} onChange={(e) => setNombreEquipo(e.target.value)} required />
              </div>
              <div className="campo-wrapper">
                <label>Localidad <span className="asterisco">*</span></label>
                <input type="text" placeholder="Localidad equipo" value={localidad} onChange={(e) => setLocalidad(e.target.value)} required />
              </div>
            </div>

            <div className="uploader-real-container">
              <input type="file" ref={fileInputRef} onChange={manejarCambioArchivo} accept="image/*" style={{ display: 'none' }} />
              <button type="button" className="btn-upload-proto" onClick={activarCargaArchivo}>
                <span className="material-symbols-outlined icon-btn">upload</span>
                Cargar escudo
              </button>

              {imagenArchivo && (
                <div className="file-tag-proto">
                  <span className="material-symbols-outlined icon-pic">image</span>
                  <span className="file-name">{imagenArchivo.name}</span>
                  <span className="file-size">{formatearTamano(imagenArchivo.size)}</span>
                  <span className="btn-remove-file-proto" onClick={removerArchivo}>✕</span>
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
                <input type="text" placeholder="Nombre entrenador" value={entrenador.nombre} onChange={(e) => manejarCambioEntrenador('nombre', e.target.value)} required />
              </div>
              <div className="campo-wrapper">
                <label>Apellido <span className="asterisco">*</span></label>
                <input type="text" placeholder="Apellido entrenador" value={entrenador.apellido} onChange={(e) => manejarCambioEntrenador('apellido', e.target.value)} required />
              </div>
            </div>
          </div>

          <hr className="separador-alta-proto" />

          <div className="seccion-bloque">
            <h2 className="subtitulo-alta">JUGADORES</h2>
            {jugadores.map((jugador, index) => (
              <div key={index} className="fila-inputs-jugador-con-accion jugador-fila">
                <div className="campo-wrapper">
                  <label>Nombre <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Nombre jugador" value={jugador.nombre} onChange={(e) => manejarCambioJugador(index, 'nombre', e.target.value)} required />
                </div>
                <div className="campo-wrapper">
                  <label>Apellido <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Apellido jugador" value={jugador.apellido} onChange={(e) => manejarCambioJugador(index, 'apellido', e.target.value)} required />
                </div>
                <div className="campo-wrapper">
                  <label>Categoría <span className="asterisco">*</span></label>
                  <input type="text" placeholder="Categoría jugador" value={jugador.categoria} onChange={(e) => manejarCambioJugador(index, 'categoria', e.target.value)} required />
                </div>
                
                <div className="accion-eliminar-wrapper">
                  <button 
                    type="button" 
                    className="btn-eliminar-jugador-fila" 
                    onClick={() => removerFilaJugador(index)}
                    title="Eliminar jugador"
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
            <button type="button" className="btn-cancelar-proto" onClick={() => navigate('/torneo-de-basquet/equipos')}>
              Cancelar
            </button>
            <button type="submit" className="btn-submit-alta-proto">
              Crear equipo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CrearEquipo;