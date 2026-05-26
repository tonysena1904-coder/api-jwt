# API REST com Autenticação JWT

Este projeto é uma API REST simples desenvolvida com Node.js e Express, com fluxo de autenticação utilizando JWT (JSON Web Token).

A API permite realizar login, criar usuários, listar usuários cadastrados e remover usuários, utilizando proteção por token em rotas específicas.

---

## Objetivo do Projeto

O objetivo desta API é demonstrar o funcionamento básico de um sistema de autenticação com JWT, incluindo:

- Cadastro de usuários
- Login com email e senha
- Geração de token JWT
- Proteção de rotas
- Hash de senha com bcrypt
- Validação de dados
- Tratamento de erros

---

## Tecnologias Utilizadas

- Node.js
- Express
- JSON Web Token
- bcryptjs

---

## Estrutura do Projeto

```txt
api-jwt/
│
├── node_modules/
├── package.json
├── package-lock.json
├── server.js
└── .gitignore
```

---

## Instalação

Clone o repositório:

```bash
git clone <url-do-repositorio>
```

Entre na pasta do projeto:

```bash
cd api-jwt
```

Instale as dependências:

```bash
npm install
```

---

## Como Executar

Execute o servidor com:

```bash
node server.js
```

O servidor será iniciado em:

```txt
http://localhost:3000
```

---

## Usuário de Teste

A API já possui um usuário administrador cadastrado para testes:

```json
{
  "email": "admin@email.com",
  "senha": "admin123"
}
```

---

## Endpoints da API

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| POST | `/login` | Pública | Realiza login e retorna um token JWT |
| POST | `/usuarios` | Pública | Cria um novo usuário |
| GET | `/usuarios` | Protegida | Lista os usuários cadastrados |
| DELETE | `/usuarios/:id` | Protegida | Remove um usuário pelo ID |

> Observação: se no seu código o `POST /usuarios` ainda estiver com o middleware `autenticar`, então essa rota está protegida. Para ficar de acordo com o enunciado da atividade, o ideal é deixar essa rota pública.

---

## Login

```http
POST /login
```

Responsável por autenticar o usuário e gerar um token JWT.

### Corpo da requisição

```json
{
  "email": "admin@email.com",
  "senha": "admin123"
}
```

### Resposta esperada

```json
{
  "mensagem": "Login realizado com sucesso!",
  "token": "token_jwt_aqui",
  "usuario": {
    "id": 1,
    "nome": "Admin",
    "email": "admin@email.com"
  }
}
```

---

## Criar usuário

```http
POST /usuarios
```

Responsável por criar um novo usuário no sistema.

### Corpo da requisição

```json
{
  "nome": "Victor",
  "email": "victor@email.com",
  "senha": "123456"
}
```

### Resposta esperada

```json
{
  "mensagem": "Usuário criado com sucesso!",
  "usuario": {
    "id": 2,
    "nome": "Victor",
    "email": "victor@email.com"
  }
}
```

---

## Listar usuários

```http
GET /usuarios
```

Rota protegida.  
É necessário enviar um token JWT válido no cabeçalho da requisição.

### Cabeçalho

```http
Authorization: Bearer token_jwt_aqui
```

### Resposta esperada

```json
[
  {
    "id": 1,
    "nome": "Admin",
    "email": "admin@email.com"
  },
  {
    "id": 2,
    "nome": "Victor",
    "email": "victor@email.com"
  }
]
```

> A senha dos usuários não é retornada na listagem.

---

## Deletar usuário

```http
DELETE /usuarios/:id
```

Rota protegida.  
Remove um usuário pelo ID informado na URL.

### Exemplo

```http
DELETE /usuarios/2
```

### Cabeçalho

```http
Authorization: Bearer token_jwt_aqui
```

### Resposta esperada

```json
{
  "mensagem": "Usuário removido com sucesso!",
  "usuario": {
    "id": 2,
    "nome": "Victor",
    "email": "victor@email.com"
  }
}
```

---

## Autenticação com JWT

JWT significa JSON Web Token.

Na API, o JWT é utilizado para autenticar o usuário após o login.

Fluxo básico:

```txt
1. O usuário envia email e senha para POST /login
2. A API verifica se os dados estão corretos
3. Se estiverem corretos, a API gera um token JWT
4. O cliente usa esse token para acessar rotas protegidas
```

Exemplo de envio do token:

```http
Authorization: Bearer token_jwt_aqui
```

O token gerado possui tempo de expiração de 1 hora.

---

## Segurança das Senhas

A API utiliza `bcryptjs` para proteger as senhas dos usuários.

Em vez de salvar a senha em texto puro, a senha é transformada em hash antes de ser armazenada.

Exemplo:

```txt
Senha original: 123456
Senha armazenada: hash gerado pelo bcrypt
```

Durante o login, o bcrypt compara a senha enviada com o hash salvo.

Importante:

```txt
O bcrypt não descriptografa a senha.
Ele compara a senha digitada com o hash armazenado.
```

---

## Middleware de Autenticação

A função de autenticação atua como um filtro antes das rotas protegidas.

Fluxo do middleware:

```txt
1. Verifica se o cabeçalho Authorization foi enviado
2. Confere se o formato é Bearer token
3. Valida o token com a chave secreta
4. Libera a rota se o token for válido
5. Retorna erro se o token estiver ausente, inválido ou expirado
```

Na prática, o middleware funciona como um segurança antes da rota.

```txt
Requisição chega
↓
Middleware verifica o token
↓
Token válido?
↓
Sim: libera o acesso
Não: retorna erro
```

---

## Validações Implementadas

A API possui validações para:

- Email e senha obrigatórios no login
- Nome, email e senha obrigatórios no cadastro
- Formato de email válido
- Senha com no mínimo 6 caracteres
- Email já cadastrado
- Usuário não encontrado
- ID inválido
- Token não fornecido
- Token inválido
- Token expirado

---

## Códigos de Status Utilizados

| Código | Significado | Uso na API |
|---|---|---|
| 200 | OK | Login realizado, listagem feita ou usuário removido |
| 201 | Created | Usuário criado com sucesso |
| 400 | Bad Request | Dados inválidos ou incompletos |
| 401 | Unauthorized | Falha na autenticação ou token inválido |
| 403 | Forbidden | Ação não permitida |
| 404 | Not Found | Usuário ou rota não encontrada |
| 409 | Conflict | Email já cadastrado |

---

## Como Testar no Insomnia ou Postman

### 1. Fazer login

```http
POST http://localhost:3000/login
```

Body:

```json
{
  "email": "admin@email.com",
  "senha": "admin123"
}
```

Copie o token retornado.

---

### 2. Criar usuário

```http
POST http://localhost:3000/usuarios
```

Body:

```json
{
  "nome": "Victor",
  "email": "victor@email.com",
  "senha": "123456"
}
```

---

### 3. Listar usuários

```http
GET http://localhost:3000/usuarios
```

Header:

```http
Authorization: Bearer token_jwt_aqui
```

---

### 4. Deletar usuário

```http
DELETE http://localhost:3000/usuarios/2
```

Header:

```http
Authorization: Bearer token_jwt_aqui
```

---

## Engenharia de Prompt

Durante o desenvolvimento, a Inteligência Artificial foi utilizada como ferramenta de apoio para gerar, organizar e revisar o código.

Os prompts foram direcionados por etapas, como:

```txt
Criar uma API REST com Express.
Adicionar autenticação com JWT.
Criar middleware para proteger rotas.
Adicionar hash de senha com bcrypt.
Implementar validações de entrada.
Adicionar tratamento de erros.
Organizar os endpoints conforme o enunciado.
```

O uso da IA foi feito de forma orientada, com revisão dos resultados e ajustes conforme os requisitos da atividade.

---

## Observação sobre Armazenamento

Nesta versão, os usuários são armazenados em memória, utilizando um array dentro do próprio código.

Isso significa que, ao reiniciar o servidor, os usuários criados durante a execução serão perdidos.

Em uma aplicação real, o ideal seria utilizar um banco de dados, como:

- MySQL
- PostgreSQL
- MongoDB
- SQLite

---

## Conclusão

Este projeto demonstra uma implementação básica de autenticação em APIs REST utilizando JWT.

A aplicação possui rotas públicas e protegidas, geração de token, validação de credenciais, proteção de senhas com hash e tratamento de erros comuns.

Embora seja uma versão simples, ela representa a base de funcionamento de sistemas reais que utilizam autenticação para controlar o acesso de usuários.
