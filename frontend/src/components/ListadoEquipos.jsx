import { useEffect, useState, useRef } from 'react';

const ListadoEquipos = () => {
  const [equipos, setEquipos] = useState([]);
  const API_URL = "http://localhost:3000"; 
  const scrollRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/equipos`)
      .then(res => res.json())
      .then(data => setEquipos(data))
      .catch(err => console.error("Error al cargar equipos:", err));
  }, []);

  const mover = (direccion) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollLeft += direccion === 'derecha' ? scrollAmount : -scrollAmount;
    }
  };

  return (
    <div className='equipos'>
        <div className='header'>
            <span className='titulo'>Equipos</span>
            <div className='flechas'>
                <span onClick={() => mover('izquierda')} class="material-symbols-outlined">arrow_left_alt</span>
                <span onClick={() => mover('derecha')} class="material-symbols-outlined">arrow_right_alt</span>
            </div>
        </div>

        <div ref={scrollRef} className='carrousel'>
        {equipos.map((equipo) => (
          <div key={equipo.id} className='item-equipo'>
            <img 
              src={`${API_URL}/img/${equipo.imagen}`} 
              alt={equipo.equipo_nombre} 
              onError={(e) => e.target.src = 'https://via.placeholder.com/100?text=No+Img'}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListadoEquipos;