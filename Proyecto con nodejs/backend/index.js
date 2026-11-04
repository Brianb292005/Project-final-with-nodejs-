const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Los datos de conexión se leen del archivo .env (ver .env.example)
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'inventario_db'
});

db.connect(err => {
  if (err) {
    console.error('Error de conexión:', err);
  } else {
    console.log('Conectado a MySQL');
  }
});

app.get('/api/articulos', (req, res) => {
  db.query('SELECT * FROM articulos', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

app.post('/api/articulos', (req, res) => {
  const { codigo, nombre, descripcion, cantidad, precio } = req.body;
  db.query(
    'INSERT INTO articulos (codigo, nombre, descripcion, cantidad, precio) VALUES (?, ?, ?, ?, ?)',
    [codigo, nombre, descripcion, cantidad, precio],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ id: result.insertId });
    }
  );
});

app.put('/api/articulos/:id', (req, res) => {
  const { id } = req.params;
  const { codigo, nombre, descripcion, cantidad, precio } = req.body;
  db.query(
    'UPDATE articulos SET codigo=?, nombre=?, descripcion=?, cantidad=?, precio=? WHERE id=?',
    [codigo, nombre, descripcion, cantidad, precio, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ updated: result.affectedRows });
    }
  );
});

app.delete('/api/articulos/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM articulos WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ deleted: result.affectedRows });
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('API corriendo en puerto', PORT);
});