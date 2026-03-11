const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Paciente = require('../models/Paciente');
const Sessao = require('../models/Sessao');
const { ensureAdmin } = require('../middleware/auth');

// Listar terapeutas
router.get('/terapeutas', ensureAdmin, async (req, res) => {
  try {
    const terapeutas = await Usuario.find({ perfil: 'terapeuta' }).sort({ nome: 1 });
    // Contar pacientes por terapeuta
    const stats = await Promise.all(terapeutas.map(async t => ({
      ...t.toObject(),
      totalPacientes: await Paciente.countDocuments({ terapeuta: t._id }),
      totalSessoes: await Sessao.countDocuments({ terapeuta: t._id, status: 'realizada' })
    })));
    res.render('admin/terapeutas', { title: 'Gerenciar Terapeutas', terapeutas: stats });
  } catch (err) {
    req.flash('error_msg', 'Erro ao carregar terapeutas.');
    res.redirect('/dashboard');
  }
});

// Novo terapeuta
router.get('/terapeutas/novo', ensureAdmin, (req, res) => {
  res.render('admin/terapeuta-form', { title: 'Novo Terapeuta', terapeuta: null });
});

router.post('/terapeutas', ensureAdmin, async (req, res) => {
  try {
    const { nome, email, senha, especialidade, crp, telefone } = req.body;
    const existe = await Usuario.findOne({ email });
    if (existe) { req.flash('error_msg', 'Email já cadastrado.'); return res.redirect('/admin/terapeutas/novo'); }
    await Usuario.create({ nome, email, senha, especialidade, crp, telefone, perfil: 'terapeuta' });
    req.flash('success_msg', 'Terapeuta cadastrado com sucesso!');
    res.redirect('/admin/terapeutas');
  } catch (err) {
    req.flash('error_msg', 'Erro ao cadastrar terapeuta.');
    res.redirect('/admin/terapeutas/novo');
  }
});

// Editar terapeuta
router.get('/terapeutas/:id/editar', ensureAdmin, async (req, res) => {
  try {
    const terapeuta = await Usuario.findById(req.params.id);
    if (!terapeuta) { req.flash('error_msg', 'Terapeuta não encontrado.'); return res.redirect('/admin/terapeutas'); }
    res.render('admin/terapeuta-form', { title: 'Editar Terapeuta', terapeuta });
  } catch (err) {
    res.redirect('/admin/terapeutas');
  }
});

router.put('/terapeutas/:id', ensureAdmin, async (req, res) => {
  try {
    const { nome, email, especialidade, crp, telefone, ativo, novaSenha } = req.body;
    const terapeuta = await Usuario.findById(req.params.id);
    if (!terapeuta) { req.flash('error_msg', 'Terapeuta não encontrado.'); return res.redirect('/admin/terapeutas'); }
    terapeuta.nome = nome;
    terapeuta.email = email;
    terapeuta.especialidade = especialidade;
    terapeuta.crp = crp;
    terapeuta.telefone = telefone;
    terapeuta.ativo = ativo === 'on';
    if (novaSenha && novaSenha.length >= 6) terapeuta.senha = novaSenha;
    await terapeuta.save();
    req.flash('success_msg', 'Terapeuta atualizado!');
    res.redirect('/admin/terapeutas');
  } catch (err) {
    req.flash('error_msg', 'Erro ao atualizar.');
    res.redirect('/admin/terapeutas');
  }
});

// Excluir terapeuta
router.delete('/terapeutas/:id', ensureAdmin, async (req, res) => {
  try {
    await Usuario.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Terapeuta removido.');
    res.redirect('/admin/terapeutas');
  } catch (err) {
    req.flash('error_msg', 'Erro ao remover.');
    res.redirect('/admin/terapeutas');
  }
});

// Relatório geral
router.get('/relatorios', ensureAdmin, async (req, res) => {
  try {
    const totalPacientes = await Paciente.countDocuments();
    const totalSessoes = await Sessao.countDocuments({ status: 'realizada' });
    const totalTerapeutas = await Usuario.countDocuments({ perfil: 'terapeuta', ativo: true });
    const pacientesAtivos = await Paciente.countDocuments({ status: 'ativo' });
    // Sessões por mês (últimos 6 meses)
    const seisAtras = new Date(); seisAtras.setMonth(seisAtras.getMonth() - 6);
    const sessoesPorMes = await Sessao.aggregate([
      { $match: { data: { $gte: seisAtras }, status: 'realizada' } },
      { $group: { _id: { ano: { $year: '$data' }, mes: { $month: '$data' } }, total: { $sum: 1 } } },
      { $sort: { '_id.ano': 1, '_id.mes': 1 } }
    ]);
    res.render('admin/relatorios', { title: 'Relatórios', totalPacientes, totalSessoes, totalTerapeutas, pacientesAtivos, sessoesPorMes });
  } catch (err) {
    req.flash('error_msg', 'Erro ao gerar relatório.');
    res.redirect('/dashboard');
  }
});

module.exports = router;
