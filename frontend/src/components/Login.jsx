import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/Logo.svg';

function Login({ alLoguearse }) {
    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const manejarSubmit = (e) => {
        e.preventDefault();
        setError('');

        fetch('http://localhost:3001/usuarios/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, password })
        })
            .then(async res => {
                const esJson = res.headers.get('content-type')?.includes('application/json');
                const data = esJson ? await res.json() : null;

                if (!res.ok) {
                    throw new Error(data?.error || 'Usuario o contraseña incorrectos.');
                }
                return data;
            })
            .then(data => {
                console.log("Datos recibidos del backend:", data);

                if (data.token) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('nombreUsuario', data.user.nombre);
                    
                    alLoguearse();
                    navigate('/torneo-de-basquet/');
                } else {
                    setError("El servidor no envió un token válido.");
                }
            })
            .catch(err => {
                setError(err.message);
            });
    };

    return (
        <div className="login-page-body">
            <div className="login-card">
                <div className="login-header">
                    <div className="header-logo">
                        <div onClick={() => navigate('/torneo-de-basquet')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <img src={logo} alt="Logo Liga de Básquet" />
                            <span className="nameliga">La liga nacional</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={manejarSubmit}>
                    <div className="input-group">
                        <label>Nombre de usuario <span className="required">*</span></label>
                        <input
                            type="text"
                            placeholder="jperez"
                            value={usuario}
                            onChange={(e) => setUsuario(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Contraseña <span className="required">*</span></label>
                        <input
                            type="password"
                            placeholder="********"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <div className="login-error">{error}</div>}

                    <div className="login-actions">
                        <button type="button" className="btn-secundario" onClick={() => navigate('/torneo-de-basquet')}>
                            Volver
                        </button>
                        <button type="submit" className="btn-principal">Ingresar</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;