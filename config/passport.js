const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');

module.exports = function(passport) {
  passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const usuario = await Usuario.findOne({ email: email.toLowerCase() });
      if (!usuario) return done(null, false, { message: 'Email não encontrado' });
      if (!usuario.ativo) return done(null, false, { message: 'Conta desativada. Contate o administrador.' });

      const isMatch = await bcrypt.compare(password, usuario.senha);
      if (!isMatch) return done(null, false, { message: 'Senha incorreta' });

      return done(null, usuario);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await Usuario.findById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};
