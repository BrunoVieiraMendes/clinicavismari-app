const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Paciente = require('../models/Paciente');
const Sessao = require('../models/Sessao');
const { ensureTerapeuta } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../public/uploads/docs');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Listar pacientes
router.get('/', ensureTerapeuta, async (req, res) => {
  try {
    const query = req.user.perfil === 'admin' ? {} : { terapeuta: req.user._id };
    if (req.query.busca) query.nome = { $regex: req.query.busca, $options: 'i' };
    if (req.query.status) query.status = req.query.status;
    const pacientes = await Paciente.find(query).populate('terapeuta', 'nome').sort({ nome: 1 });
    res.render('paciente/lista', { title: 'Pacientes', pacientes, busca: req.query.busca || '', filtroStatus: req.query.status || '' });
  } catch (err) {
    req.flash('error_msg', 'Erro ao carregar pacientes.');
    res.redirect('/dashboard');
  }
});

// Novo paciente
router.get('/novo', ensureTerapeuta, (req, res) => {
  res.render('paciente/form', { title: 'Novo Paciente', paciente: null });
});

router.post('/', ensureTerapeuta, async (req, res) => {
  try {
    const dados = req.body;
    dados.terapeuta = req.user._id;
    await Paciente.create(dados);
    req.flash('success_msg', 'Paciente cadastrado com sucesso!');
    res.redirect('/pacientes');
  } catch (err) {
    req.flash('error_msg', 'Erro ao cadastrar paciente.');
    res.redirect('/pacientes/novo');
  }
});

// Ver paciente
router.get('/:id', ensureTerapeuta, async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id).populate('terapeuta', 'nome especialidade');
    if (!paciente) { req.flash('error_msg', 'Paciente não encontrado.'); return res.redirect('/pacientes'); }
    if (req.user.perfil !== 'admin' && paciente.terapeuta._id.toString() !== req.user._id.toString()) {
      req.flash('error_msg', 'Acesso negado.'); return res.redirect('/pacientes');
    }
    const sessoes = await Sessao.find({ paciente: paciente._id }).sort({ data: -1 });
    const totalSessoes = sessoes.length;
    const mediaHumor = sessoes.filter(s => s.humorFim).length > 0
      ? (sessoes.reduce((acc, s) => acc + (s.humorFim || 0), 0) / sessoes.filter(s => s.humorFim).length).toFixed(1)
      : null;
    res.render('paciente/perfil', { title: paciente.nome, paciente, sessoes, totalSessoes, mediaHumor });
  } catch (err) {
    req.flash('error_msg', 'Erro ao carregar paciente.');
    res.redirect('/pacientes');
  }
});

// Editar paciente
router.get('/:id/editar', ensureTerapeuta, async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) { req.flash('error_msg', 'Paciente não encontrado.'); return res.redirect('/pacientes'); }
    res.render('paciente/form', { title: 'Editar Paciente', paciente });
  } catch (err) {
    res.redirect('/pacientes');
  }
});

router.put('/:id', ensureTerapeuta, async (req, res) => {
  try {
    await Paciente.findByIdAndUpdate(req.params.id, req.body);
    req.flash('success_msg', 'Paciente atualizado!');
    res.redirect(`/pacientes/${req.params.id}`);
  } catch (err) {
    req.flash('error_msg', 'Erro ao atualizar.');
    res.redirect(`/pacientes/${req.params.id}/editar`);
  }
});

// Upload documento
router.post('/:id/documentos', ensureTerapeuta, upload.single('arquivo'), async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id);
    paciente.documentos.push({ nome: req.body.nome || req.file.originalname, arquivo: req.file.filename, tipo: req.file.mimetype });
    await paciente.save();
    req.flash('success_msg', 'Documento enviado!');
    res.redirect(`/pacientes/${req.params.id}`);
  } catch (err) {
    req.flash('error_msg', 'Erro ao enviar documento.');
    res.redirect(`/pacientes/${req.params.id}`);
  }
});

// Excluir paciente
router.delete('/:id', ensureTerapeuta, async (req, res) => {
  try {
    await Paciente.findByIdAndDelete(req.params.id);
    await Sessao.deleteMany({ paciente: req.params.id });
    req.flash('success_msg', 'Paciente removido.');
    res.redirect('/pacientes');
  } catch (err) {
    req.flash('error_msg', 'Erro ao remover.');
    res.redirect('/pacientes');
  }
});

module.exports = router;
