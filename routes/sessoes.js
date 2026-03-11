const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Sessao = require('../models/Sessao');
const Paciente = require('../models/Paciente');
const { ensureTerapeuta } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../public/uploads/sessoes');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Nova sessão (pré-preenchendo paciente)
router.get('/nova', ensureTerapeuta, async (req, res) => {
  try {
    const query = req.user.perfil === 'admin' ? {} : { terapeuta: req.user._id, status: 'ativo' };
    const pacientes = await Paciente.find(query).sort({ nome: 1 });
    const pacienteSelecionado = req.query.paciente || null;
    res.render('sessao/form', { title: 'Nova Sessão', sessao: null, pacientes, pacienteSelecionado });
  } catch (err) {
    res.redirect('/pacientes');
  }
});

router.post('/', ensureTerapeuta, upload.array('arquivos', 5), async (req, res) => {
  try {
    const dados = req.body;
    dados.terapeuta = req.user._id;
    dados.tecnicasUtilizadas = dados.tecnicasUtilizadas ? dados.tecnicasUtilizadas.split(',').map(t => t.trim()).filter(Boolean) : [];
    dados.temasAbordados = dados.temasAbordados ? dados.temasAbordados.split(',').map(t => t.trim()).filter(Boolean) : [];

    // Número da sessão
    const totalSessoes = await Sessao.countDocuments({ paciente: dados.paciente, terapeuta: req.user._id });
    dados.numero = totalSessoes + 1;

    const sessao = await Sessao.create(dados);

    if (req.files && req.files.length) {
      sessao.documentos = req.files.map(f => ({ nome: f.originalname, arquivo: f.filename, tipo: f.mimetype }));
      await sessao.save();
    }

    req.flash('success_msg', `Sessão #${dados.numero} registrada com sucesso!`);
    res.redirect(`/pacientes/${dados.paciente}`);
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erro ao registrar sessão.');
    res.redirect('/sessoes/nova');
  }
});

// Ver sessão
router.get('/:id', ensureTerapeuta, async (req, res) => {
  try {
    const sessao = await Sessao.findById(req.params.id).populate('paciente').populate('terapeuta', 'nome especialidade crp');
    if (!sessao) { req.flash('error_msg', 'Sessão não encontrada.'); return res.redirect('/pacientes'); }
    // Buscar sessão anterior e próxima
    const anterior = await Sessao.findOne({ paciente: sessao.paciente._id, data: { $lt: sessao.data } }).sort({ data: -1 });
    const proxima = await Sessao.findOne({ paciente: sessao.paciente._id, data: { $gt: sessao.data } }).sort({ data: 1 });
    res.render('sessao/detalhe', { title: `Sessão #${sessao.numero}`, sessao, anterior, proxima });
  } catch (err) {
    req.flash('error_msg', 'Erro ao carregar sessão.');
    res.redirect('/pacientes');
  }
});

// Editar sessão
router.get('/:id/editar', ensureTerapeuta, async (req, res) => {
  try {
    const sessao = await Sessao.findById(req.params.id).populate('paciente');
    const query = req.user.perfil === 'admin' ? {} : { terapeuta: req.user._id };
    const pacientes = await Paciente.find(query).sort({ nome: 1 });
    res.render('sessao/form', { title: 'Editar Sessão', sessao, pacientes, pacienteSelecionado: sessao.paciente._id.toString() });
  } catch (err) {
    res.redirect('/pacientes');
  }
});

router.put('/:id', ensureTerapeuta, async (req, res) => {
  try {
    const dados = req.body;
    dados.tecnicasUtilizadas = dados.tecnicasUtilizadas ? dados.tecnicasUtilizadas.split(',').map(t => t.trim()).filter(Boolean) : [];
    dados.temasAbordados = dados.temasAbordados ? dados.temasAbordados.split(',').map(t => t.trim()).filter(Boolean) : [];
    const sessao = await Sessao.findByIdAndUpdate(req.params.id, dados, { new: true });
    req.flash('success_msg', 'Sessão atualizada!');
    res.redirect(`/sessoes/${req.params.id}`);
  } catch (err) {
    req.flash('error_msg', 'Erro ao atualizar.');
    res.redirect(`/sessoes/${req.params.id}/editar`);
  }
});

// Excluir sessão
router.delete('/:id', ensureTerapeuta, async (req, res) => {
  try {
    const sessao = await Sessao.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Sessão removida.');
    res.redirect(`/pacientes/${sessao.paciente}`);
  } catch (err) {
    req.flash('error_msg', 'Erro ao remover.');
    res.redirect('/pacientes');
  }
});

module.exports = router;
