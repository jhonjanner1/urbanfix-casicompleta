const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos desde sus ubicaciones actuales
app.use('/css', express.static(path.join(__dirname, 'src', 'css')));
app.use('/js', express.static(path.join(__dirname, 'src', 'js')));
app.use('/images', express.static(path.join(__dirname, 'src', 'public', 'images')));

// Servir HTML desde public
app.use(express.static(path.join(__dirname, 'src', 'public')));

// Rutas HTML (igual que antes)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'public', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'public', 'register.html'));
});

// ... resto del código igual

// POST login de ejemplo
app.post('/login', (req, res) => {
  const { correo, password } = req.body;

  if (correo === 'test@example.com' && password === '1234') {
    return res.json({ message: 'Login exitoso', user: { correo } });
  } else {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});