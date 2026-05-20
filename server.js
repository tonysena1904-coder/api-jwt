const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());

const JWT_SECRET = "minha_chave_secreta_super_segura_2025";
const PORT = 3000;

let usuarios = [
  { id: 1, nome: "Admin", email: "admin@email.com", senha: bcrypt.hashSync("admin123", 10) },
];
let proximoId = 2;

function autenticar(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ erro: "Token não fornecido." });
  const partes = authHeader.split(" ");
  if (partes.length !== 2 || partes[0] !== "Bearer")
    return res.status(401).json({ erro: "Formato de token inválido. Use: Bearer <token>" });
  try {
    const decoded = jwt.verify(partes[1], JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError")
      return res.status(401).json({ erro: "Token expirado. Faça login novamente." });
    return res.status(401).json({ erro: "Token inválido." });
  }
}

app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ erro: "Email e senha são obrigatórios." });
  const usuario = usuarios.find((u) => u.email === email);
  if (!usuario) return res.status(401).json({ erro: "Email ou senha incorretos." });
  const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
  if (!senhaCorreta) return res.status(401).json({ erro: "Email ou senha incorretos." });
  const token = jwt.sign({ id: usuario.id, email: usuario.email, nome: usuario.nome }, JWT_SECRET, { expiresIn: "1h" });
  return res.status(200).json({ mensagem: "Login realizado com sucesso!", token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } });
});

app.get("/usuarios", autenticar, (req, res) => {
  const lista = usuarios.map(({ senha, ...resto }) => resto);
  return res.status(200).json(lista);
});

app.post("/usuarios", autenticar, async (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha) return res.status(400).json({ erro: "nome, email e senha são obrigatórios." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ erro: "Formato de email inválido." });
  if (senha.length < 6) return res.status(400).json({ erro: "A senha deve ter pelo menos 6 caracteres." });
  if (usuarios.find((u) => u.email === email)) return res.status(409).json({ erro: "Este email já está cadastrado." });
  const senhaCriptografada = await bcrypt.hash(senha, 10);
  const novoUsuario = { id: proximoId++, nome, email, senha: senhaCriptografada };
  usuarios.push(novoUsuario);
  return res.status(201).json({ mensagem: "Usuário criado com sucesso!", usuario: { id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email } });
});

app.delete("/usuarios/:id", autenticar, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: "ID inválido." });
  const indice = usuarios.findIndex((u) => u.id === id);
  if (indice === -1) return res.status(404).json({ erro: `Usuário com id ${id} não encontrado.` });
  if (id === req.usuario.id) return res.status(403).json({ erro: "Você não pode deletar sua própria conta." });
  const removido = usuarios.splice(indice, 1)[0];
  return res.status(200).json({ mensagem: "Usuário removido com sucesso!", usuario: { id: removido.id, nome: removido.nome, email: removido.email } });
});

app.use((req, res) => res.status(404).json({ erro: `Rota ${req.method} ${req.path} não encontrada.` }));

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`\n  POST   /login`);
  console.log(`  GET    /usuarios  (requer JWT)`);
  console.log(`  POST   /usuarios  (requer JWT)`);
  console.log(`  DELETE /usuarios/:id  (requer JWT)`);
  console.log(`\n  Login de teste: admin@email.com / admin123\n`);
});
