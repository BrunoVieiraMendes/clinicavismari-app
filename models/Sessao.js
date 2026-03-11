const mongoose = require('mongoose');

const SessaoSchema = new mongoose.Schema({
  paciente: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente', required: true },
  terapeuta: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  data: { type: Date, required: true },
  duracao: { type: Number, default: 50 }, // minutos
  numero: { type: Number }, // número sequencial da sessão

  // Andamento / Evolução
  queixaPrincipal: { type: String, trim: true },
  conteudoSessao: { type: String, trim: true, required: true },
  tecnicasUtilizadas: [{ type: String }],
  temasAbordados: [{ type: String }],

  // Estado do paciente
  humorInicio: { type: Number, min: 1, max: 10 },
  humorFim: { type: Number, min: 1, max: 10 },
  nivelAnsiedade: { type: Number, min: 1, max: 10 },
  nivelEngajamento: { type: Number, min: 1, max: 10 },

  // Evolução e plano
  evolucaoObservada: { type: String, trim: true },
  tarefasPassadas: { type: String, trim: true },
  tarefasCumpridas: { type: String, enum: ['sim', 'nao', 'parcial', 'na'], default: 'na' },
  planejamentoProxima: { type: String, trim: true },
  objetivos: { type: String, trim: true },

  // Documentos da sessão
  documentos: [{
    nome: String,
    arquivo: String,
    tipo: String,
    uploadedAt: { type: Date, default: Date.now }
  }],

  // Meta
  tipo: { type: String, enum: ['presencial', 'online', 'domiciliar'], default: 'presencial' },
  status: { type: String, enum: ['realizada', 'falta', 'cancelada', 'remarcada'], default: 'realizada' },
  observacoesPrivadas: { type: String, trim: true }, // notas internas do terapeuta
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

SessaoSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Sessao', SessaoSchema);
