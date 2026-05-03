//Clasificación
function cargarEquipos() {
    fetch('/equipos')
        .then(response => response.json())
        .then(equipos => {
            const contenedor = document.getElementById('contenedor-equipos');
            contenedor.innerHTML = '';
            if (equipos.length === 0) {
                contenedor.innerHTML = '<p>Aún no se registro ningún equipo.</p>';
                return;
            }

            equipos.forEach(equipo => {
                const tarjeta = document.createElement('div');
                tarjeta.className = 'equipo-card';
                tarjeta.innerHTML = `
                    <h3>${equipo.equipo_nombre}</h3>
                `;
                
                contenedor.appendChild(tarjeta);
            });
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('contenedor-equipos').innerHTML = 'Error al cargar los datos.';
        });
}

// Ejecutamos la función apenas carga la página
document.addEventListener('DOMContentLoaded', cargarEquipos);