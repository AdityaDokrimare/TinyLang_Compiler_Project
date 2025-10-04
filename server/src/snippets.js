import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

let Snippet;
try {
  const schema = new mongoose.Schema({ title: String, source: String }, { timestamps: true });
  Snippet = mongoose.model('Snippet', schema);
} catch {
  // no mongo
}

router.post('/', async (req,res)=>{
  if (!Snippet) return res.status(501).json({ error: 'Mongo not configured' });
  const { title, source } = req.body || {};
  const doc = await Snippet.create({ title, source });
  res.json({ id: doc._id.toString() });
});

router.get('/:id', async (req,res)=>{
  if (!Snippet) return res.status(501).json({ error: 'Mongo not configured' });
  const doc = await Snippet.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json({ title: doc.title, source: doc.source, createdAt: doc.createdAt });
});

export default router;


