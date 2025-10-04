# TinyLang MERN Full‑Stack Playground

A full‑stack TinyLang compiler + bytecode VM implemented in **Node.js (Express)** with an **interactive React (Vite) frontend**. Optional **MongoDB** for saving/loading code snippets.

## Stack
- **Backend:** Node.js, Express, (optional) MongoDB + Mongoose
- **Compiler:** Pure JS (lexer → parser → AST → semantic analysis → codegen → bytecode)
- **VM:** Stack‑based bytecode interpreter in JS with execution trace
- **Frontend:** React + Vite (panels for Tokens, AST, Bytecode, Output, Trace)

## Quick Start

### 1) Backend
```bash
cd server
npm install
npm run dev
```
Server runs on http://localhost:4000

> Optional: set `MONGO_URL` env var to enable save/load snippets.

### 2) Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs on the Vite URL (usually http://localhost:5173).

Open the frontend, choose an example, click **Compile** then **Run**.

## Folder Structure
```
server/   # Express API + compiler + VM (+ optional Mongo)
client/   # React + Vite UI
```

---

## API
- `POST /api/compile`  → `{ source }` → `{ tokens, ast, bytecode, errors }`
- `POST /api/run`      → `{ bytecode }` → `{ output, trace }`

## License
MIT
