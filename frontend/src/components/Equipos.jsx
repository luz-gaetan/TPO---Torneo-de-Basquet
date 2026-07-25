import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Equipos = ({ isLoggedIn }) => {
    const [equipos, setEquipos] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:3001/equipos')
            .then(res => res.json())
            .then(data => setEquipos(data))
            .catch(err => console.error("Error al cargar equipos:", err));
    }, []);

    const handleAgregarEquipo = () => {
        navigate('/torneo-de-basquet/equipos/crear');
    };

    return (
        <div className="equipos-container">
            <div className="equipos-header">
                <span className="title">Equipos</span>
                {isLoggedIn && (
                    <span className="btn-text" onClick={handleAgregarEquipo}>
                        <span className="material-symbols-outlined">add</span>
                        <span>Agregar Equipo</span>
                    </span>
                )}
            </div>

            <div className="equipos-grid">
                {equipos.length > 0 ? (
                    equipos.map((equipo) => (
                        <div 
                            key={equipo.id} 
                            className="equipo-card"
                            onClick={() => navigate(`/torneo-de-basquet/equipos/${equipo.id}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="logo-container">
                                {equipo.imagen ? (
                                    <img
                                        src={`http://localhost:3001/img/${equipo.imagen}`}
                                        alt={equipo.equipo_nombre || equipo.nombre}
                                        className="equipo-logo"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                ) : null}
                            </div>
                            
                            <div className="equipo-info">
                                <h3>{equipo.equipo_nombre || equipo.nombre}</h3>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-data">Cargando equipos...</p>
                )}
            </div>
        </div>
    );
};

export default Equipos;