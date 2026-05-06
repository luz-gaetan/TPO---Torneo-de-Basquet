import { useEffect, useState, useRef } from 'react';

const Calendario = () => {
  const [equipos, setEquipos] = useState([]);
  const API_URL = "http://localhost:3000"; 
  const scrollRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/equipos`)
      .then(res => res.json())
      .then(data => setEquipos(data))
      .catch(err => console.error("Error al cargar próximas fechas:", err));
  }, []);

  return (
    <div className='calendario'>
      <span className='titulo'>Calendario</span>

    </div>
  );
};

export default Calendario;