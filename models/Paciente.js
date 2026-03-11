const mongoose = require('mongoose');

const PacienteSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  dataNascimento: { type: Date },
  cpf: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  telefone: { type: String, trim: true },
  endereco: {
    rua: String,
    numero: String,
    bairro: String,
    cidade: String,
    estado: String,
    cep: String
  },
  contatoEmergencia: {
    nome: String,
    telefone: String,
    relacao: String
  },
  terapeuta: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  motivoConsulta: { type: String, trim: true },
  historicoMedico: { type: String, trim: true },
  medicamentos: { type: String, trim: true },
  observacoes: { type: String, trim: true },
  status: { type: String, enum: ['ativo', 'inativo', 'alta', 'encaminhado'], default: 'ativo' },
  fotoPerfil: { type: String, default: null },
  documentos: [{
    nome: String,
    arquivo: String,
    tipo: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Paciente', PacienteSchema);
