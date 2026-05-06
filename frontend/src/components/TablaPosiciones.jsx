import { useEffect, useState, useRef } from 'react';

const TablaPosiciones = () => {
  const [equipos, setEquipos] = useState([]);
  const API_URL = "http://localhost:3000";
  const scrollRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/clasificacion`)
      .then(res => res.json())
      .then(data => setEquipos(data))
      .catch(err => console.error("Error al cargar tabla de posiciones:", err));
  }, []);

  return (
    <div className='tablaPosicion'>
      <span className='titulo'>Tabla de posiciones</span>

      <table>
        <thead className='cabecera'>
          <tr>
            <th className='equipo'>Club</th>
            <th>PJ</th>
            <th>PG</th>
            <th>PP</th>
            <th>PE</th>
            <th>TF</th>
            <th>TC</th>
            <th>DT</th>
            <th>PTS</th>
          </tr>
        </thead>
        <tbody className='cuerpo'>
          {equipos.map((equipo, index) => (
            <tr key={index}>
              <td>
                <span>{index + 1}</span> 
                <img src={`${API_URL}/img/${equipo.imagen}`} 
                     alt={equipo.equipo_nombre} 
                     onError={(e) => e.target.src = 'https://via.placeholder.com/100?text=No+Img'}/> 
                <span>{equipo.equipo}</span>
              </td>
              <td>{equipo.PJ}</td>
              <td>{equipo.PG}</td>
              <td>{equipo.PP}</td>
              <td>{equipo.PE}</td>
              <td>{equipo.TF}</td>
              <td>{equipo.TC}</td>
              <td>{equipo.Diff}</td>
              <td>{equipo.Puntos}</td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
};

export default TablaPosiciones;
