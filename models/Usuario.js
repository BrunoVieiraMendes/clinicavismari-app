const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsuarioSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  senha: { type: String, required: true },
  perfil: { type: String, enum: ['admin', 'terapeuta'], default: 'terapeuta' },
  especialidade: { type: String, trim: true },
  crp: { type: String, trim: true },
  telefone: { type: String, trim: true },
  ativo: { type: Boolean, default: true },
  avatar: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

UsuarioSchema.pre('save', async function(next) {
  if (!this.isModified('senha')) return next();
  this.senha = await bcrypt.hash(this.senha, 12);
  next();
});

module.exports = mongoose.model('Usuario', UsuarioSchema);
