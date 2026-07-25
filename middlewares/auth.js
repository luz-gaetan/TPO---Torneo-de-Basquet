const jwt = require('jsonwebtoken');

const CLAVE_SECRETA = 'liga_nacional_2026';

const verificarToken = (req, res, next) => {
    const bearerHeader = req.headers['authorization'];

    if (!bearerHeader) {
        return res.status(401).json({ error: 'Acceso denegado. Token no suministrado.' });
    }

    try {
        const token = bearerHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ error: 'Formato de token inválido.' });
        }

        const verificado = jwt.verify(token, CLAVE_SECRETA);
        req.usuarioLogueado = verificado; 
        
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
};

module.exports = {
    verificarToken,
    CLAVE_SECRETA
};