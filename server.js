const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// SIMPLE BASE DE DATOS JSON
const dbPath = path.join(__dirname, 'data', 'db.json');

function readDB() {
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

// Rutas de API
app.get('/api/rutas', (req, res) => {
  const db = readDB();
  res.json(db.rutas);
});

app.get('/api/horarios/:rutaId', (req, res) => {
  const db = readDB();
  const horarios = db.horarios.filter(h => h.rutaId === req.params.rutaId);
  res.json(horarios);
});

app.get('/api/disponibilidad/:horarioId', (req, res) => {
  const db = readDB();
  const disp = db.disponibilidad.find(d => d.horarioId === req.params.horarioId);
  res.json(disp || {});
});

// Cotizar
app.post('/api/cotizar', (req, res) => {
  const { rutaId, pasajeros } = req.body;
  const db = readDB();
  const ruta = db.rutas.find(r => r.id === rutaId);

  if (!ruta) return res.json({ error: 'Ruta no encontrada' });

  const precio = ruta.precio;
  const total = precio * pasajeros;
  res.json({ ruta, pasajeros, total });
});

// Comprar (simulada)
app.post('/api/comprar', (req, res) => {
  const { horarioId, pasajeros, nombre } = req.body;
  const db = readDB();
  const venta = {
    id: nanoid(8),
    horarioId,
    pasajeros,
    nombre,
    fecha: new Date().toISOString()
  };

  db.ventas.push(venta);
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

  res.json({ ok: true, venta });
});

// Servidor corriendo
app.listen(PORT, () => {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});
