require('dotenv').config();
const mongoose = require('mongoose');
const Usuario = require('./models/Usuario');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/terapia_db');
  console.log('Conectado ao MongoDB');

  // Criar admin
  const adminExiste = await Usuario.findOne({ email: 'admin@clinica.com' });
  if (!adminExiste) {
    await Usuario.create({
      nome: 'Administrador',
      email: 'admin@clinica.com',
      senha: 'admin123',
      perfil: 'admin'
    });
    console.log('✅ Admin criado: admin@clinica.com / admin123');
  } else {
    console.log('ℹ️  Admin já existe');
  }

  // Criar terapeuta de exemplo
  const terapeutaExiste = await Usuario.findOne({ email: 'terapeuta@clinica.com' });
  if (!terapeutaExiste) {
    await Usuario.create({
      nome: 'Dra. Ana Silva',
      email: 'terapeuta@clinica.com',
      senha: 'terapeuta123',
      perfil: 'terapeuta',
      especialidade: 'Psicologia Clínica',
      crp: '06/12345',
      telefone: '(11) 99999-9999'
    });
    console.log('✅ Terapeuta criado: terapeuta@clinica.com / terapeuta123');
  } else {
    console.log('ℹ️  Terapeuta já existe');
  }

  await mongoose.disconnect();
  console.log('\n🚀 Pronto! Inicie o servidor com: npm start');
}

seed().catch(console.error);
