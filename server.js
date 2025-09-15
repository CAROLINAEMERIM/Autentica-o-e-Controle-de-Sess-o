const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));

// Configuração da sessão
app.use(session({
  secret: 'segredo_super_seguro',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 10*60*1000 } // 10 minutos
}));

// Base de dados fake
const users = [{ username: 'aluno', password: bcrypt.hashSync('12345', 10) }];

// Servir ficheiros da pasta "public"
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  if (req.session.user) {
    // Redireciona para home.html passando o username na query string
    res.redirect(`/home.html?user=${req.session.user}`);
  } else {
    res.sendFile(path.join(__dirname, 'login.html'));
  }
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);

  if (user && bcrypt.compareSync(password, user.password)) {
    req.session.user = username;
    return res.redirect('/');
  }
  res.send('Utilizador ou senha incorretos!');
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.listen(3000, () => console.log('Servidor a correr em http://localhost:3000'));
