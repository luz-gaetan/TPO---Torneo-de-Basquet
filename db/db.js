const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'basket'
});

db.connect(err => {
  if (err) {
    console.error('Error DB:', err);
  } else {
    console.log('Conectado a MySQL');
  }
});

module.exports = db;