const express = require('express');
const router = express.Router();
const { ensureTerapeuta } = require('../middleware/auth');
const Sessao = require('../models/Sessao');
const Paciente = require('../models/Paciente');

// Agenda / Histórico de sessões do terapeuta
router.get('/sessoes', ensureTerapeuta, async (req, res) => {
  try {
    const query = req.user.perfil === 'admin' ? {} : { terapeuta: req.user._id };
    if (req.query.paciente) query.paciente = req.query.paciente;
    if (req.query.status) query.status = req.query.status;
    const sessoes = await Sessao.find(query).populate('paciente', 'nome').sort({ data: -1 }).limit(100);
    const pacientes = await Paciente.find(req.user.perfil === 'admin' ? {} : { terapeuta: req.user._id }).sort({ nome: 1 });
    res.render('terapeuta/sessoes', { title: 'Minhas Sessões', sessoes, pacientes, filtros: req.query });
  } catch (err) {
    res.redirect('/dashboard');
  }
});

module.exports = router;
