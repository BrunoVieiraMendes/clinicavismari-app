const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const { forwardAuthenticated, ensureAuthenticated } = require('../middleware/auth');
const Paciente = require('../models/Paciente');
const Sessao = require('../models/Sessao');

// Home → redirect
router.get('/', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.redirect('/login');
});

// Login
router.get('/login', forwardAuthenticated, (req, res) => {
  res.render('login', { layout: 'partials/layout-auth', title: 'Login' });
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
});

// Dashboard
router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    let stats = {};
    if (req.user.perfil === 'admin') {
      stats.totalTerapeutas = await Usuario.countDocuments({ perfil: 'terapeuta', ativo: true });
      stats.totalPacientes = await Paciente.countDocuments();
      stats.totalSessoes = await Sessao.countDocuments({ status: 'realizada' });
      const hoje = new Date(); hoje.setHours(0,0,0,0);
      const amanha = new Date(hoje); amanha.setDate(amanha.getDate() + 1);
      stats.sessoesHoje = await Sessao.countDocuments({ data: { $gte: hoje, $lt: amanha } });
      stats.terapeutasRecentes = await Usuario.find({ perfil: 'terapeuta' }).sort({ createdAt: -1 }).limit(5);
      stats.sessoesRecentes = await Sessao.find().populate('paciente terapeuta').sort({ data: -1 }).limit(5);
    } else {
      stats.meusPacientes = await Paciente.countDocuments({ terapeuta: req.user._id, status: 'ativo' });
      stats.totalSessoes = await Sessao.countDocuments({ terapeuta: req.user._id, status: 'realizada' });
      const hoje = new Date(); hoje.setHours(0,0,0,0);
      const amanha = new Date(hoje); amanha.setDate(amanha.getDate() + 1);
      stats.sessoesHoje = await Sessao.countDocuments({ terapeuta: req.user._id, data: { $gte: hoje, $lt: amanha } });
      stats.sessoesRecentes = await Sessao.find({ terapeuta: req.user._id }).populate('paciente').sort({ data: -1 }).limit(5);
      stats.pacientesAtivos = await Paciente.find({ terapeuta: req.user._id, status: 'ativo' }).sort({ nome: 1 }).limit(5);
    }
    res.render('dashboard', { title: 'Dashboard', stats });
  } catch (err) {
    console.error(err);
    res.render('dashboard', { title: 'Dashboard', stats: {} });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.logout(() => {
    req.flash('success_msg', 'Você saiu com sucesso.');
    res.redirect('/login');
  });
});

// Perfil
router.get('/perfil', ensureAuthenticated, (req, res) => {
  res.render('perfil', { title: 'Meu Perfil' });
});

router.post('/perfil', ensureAuthenticated, async (req, res) => {
  try {
    const { nome, telefone, especialidade, crp, senhaAtual, novaSenha } = req.body;
    const usuario = await Usuario.findById(req.user._id);
    usuario.nome = nome;
    usuario.telefone = telefone;
    if (especialidade) usuario.especialidade = especialidade;
    if (crp) usuario.crp = crp;

    if (senhaAtual && novaSenha) {
      const ok = await bcrypt.compare(senhaAtual, usuario.senha);
      if (!ok) { req.flash('error_msg', 'Senha atual incorreta.'); return res.redirect('/perfil'); }
      usuario.senha = novaSenha;
    }
    await usuario.save();
    req.flash('success_msg', 'Perfil atualizado com sucesso!');
    res.redirect('/perfil');
  } catch (err) {
    req.flash('error_msg', 'Erro ao atualizar perfil.');
    res.redirect('/perfil');
  }
});

module.exports = router;
