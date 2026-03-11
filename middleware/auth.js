module.exports = {
  ensureAuthenticated: (req, res, next) => {
    if (req.isAuthenticated()) return next();
    req.flash('error_msg', 'Por favor, faça login para acessar esta página.');
    res.redirect('/login');
  },

  ensureAdmin: (req, res, next) => {
    if (req.isAuthenticated() && req.user.perfil === 'admin') return next();
    req.flash('error_msg', 'Acesso restrito a administradores.');
    res.redirect('/dashboard');
  },

  ensureTerapeuta: (req, res, next) => {
    if (req.isAuthenticated() && (req.user.perfil === 'terapeuta' || req.user.perfil === 'admin')) return next();
    req.flash('error_msg', 'Acesso não autorizado.');
    res.redirect('/login');
  },

  forwardAuthenticated: (req, res, next) => {
    if (!req.isAuthenticated()) return next();
    res.redirect('/dashboard');
  }
};
