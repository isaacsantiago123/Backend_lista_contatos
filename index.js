const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// "Banco de dados" em memória.
// Na Vercel (serverless) esses dados voltam ao estado inicial de tempos em tempos.
// Para persistir de verdade, troque por MongoDB, Postgres, Supabase etc.
let contatos = [
  { id: 1, nome: "Ana Souza", email: "ana@email.com", telefone: "(85) 99999-1111" },
  { id: 2, nome: "Bruno Lima", email: "bruno@email.com", telefone: "(85) 98888-2222" },
  { id: 3, nome: "Carla Mendes", email: "carla@email.com", telefone: "(85) 97777-3333" },
];
let proximoId = 4;

const validar = ({ nome, email, telefone }) => {
  if (!nome || !nome.trim()) return "O nome é obrigatório.";
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return "E-mail inválido.";
  if (!telefone || !telefone.trim()) return "O telefone é obrigatório.";
  return null;
};

app.get("/", (req, res) => res.json({ status: "API de contatos no ar" }));

// READ - listar
app.get("/api/contatos", (req, res) => res.json(contatos));

// READ - um contato
app.get("/api/contatos/:id", (req, res) => {
  const contato = contatos.find((c) => c.id === Number(req.params.id));
  if (!contato) return res.status(404).json({ erro: "Contato não encontrado." });
  res.json(contato);
});

// CREATE
app.post("/api/contatos", (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const { nome, email = "", telefone } = req.body;
  const novo = { id: proximoId++, nome: nome.trim(), email: email.trim(), telefone: telefone.trim() };
  contatos.push(novo);
  res.status(201).json(novo);
});

// UPDATE
app.put("/api/contatos/:id", (req, res) => {
  const contato = contatos.find((c) => c.id === Number(req.params.id));
  if (!contato) return res.status(404).json({ erro: "Contato não encontrado." });
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const { nome, email = "", telefone } = req.body;
  Object.assign(contato, { nome: nome.trim(), email: email.trim(), telefone: telefone.trim() });
  res.json(contato);
});

// DELETE
app.delete("/api/contatos/:id", (req, res) => {
  const existe = contatos.some((c) => c.id === Number(req.params.id));
  if (!existe) return res.status(404).json({ erro: "Contato não encontrado." });
  contatos = contatos.filter((c) => c.id !== Number(req.params.id));
  res.status(204).end();
});

// Local: roda com `npm start`. Na Vercel: apenas exporta o app.
if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
}

module.exports = app;
