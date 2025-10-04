import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { compileSource } from './tiny/driver.js';
import { VM } from './tiny/vm.js';
import snippetsRouter from './snippets.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Optional Mongo connection
const MONGO_URL = process.env.MONGO_URL;
if (MONGO_URL) {
  mongoose.connect(MONGO_URL).then(() => console.log('Mongo connected')).catch(e => console.warn('Mongo connect failed:', e.message));
}

app.get('/', (req,res)=> res.json({ ok: true, service: 'TinyLang MERN Compiler API' }));

app.post('/api/compile', (req,res)=>{
  const source = String(req.body?.source ?? '');
  try {
    const result = compileSource(source);
    res.json(result);
  } catch (e) {
    res.json({ tokens: [], ast: {}, bytecode: [], errors: [String(e.message||e)] });
  }
});

app.post('/api/run', (req,res)=>{
  try {
    const bc = req.body?.bytecode || [];
    const vm = new VM(bc);
    const { output, trace } = vm.run(true);
    res.json({ output, trace });
  } catch (e) {
    res.json({ output: [], trace: [], error: String(e.message||e) });
  }
});

app.use('/api/snippets', snippetsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`TinyLang server listening on http://localhost:${PORT}`));


