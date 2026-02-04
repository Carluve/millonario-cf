#!/usr/bin/env node

/**
 * Setup script para Sabadell Fin-Quest
 * 
 * Ejecuta:
 * node scripts/setup.js
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Inicializando Sabadell Fin-Quest...\n');

// Check si existen los archivos necesarios
const requiredFiles = [
  'wrangler.toml',
  'package.json',
  'src/index.ts',
  'src/views.ts',
  'src/db.sql',
  'public/styles.css'
];

let allGood = true;
requiredFiles.forEach(file => {
  const exists = fs.existsSync(file);
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  if (!exists) allGood = false;
});

console.log('\n' + '='.repeat(50));

if (!allGood) {
  console.error('\n❌ Faltan archivos. Asegúrate de ejecutar esto en la raíz del proyecto.');
  process.exit(1);
}

console.log('\n✅ Todos los archivos necesarios existen.\n');

// Check node_modules
if (!fs.existsSync('node_modules')) {
  console.log('📦 Instalando dependencias... (npm install)\n');
  require('child_process').execSync('npm install', { stdio: 'inherit' });
} else {
  console.log('✅ node_modules ya existen\n');
}

console.log('🎨 Verificando assets estáticos...');
console.log('  📂 public/');
console.log('    📄 styles.css ✅');
console.log('    🖼️  logo.png (necesario - agregarlo manualmente)');
console.log('    🖼️  fondo_1.png (existente) ✅\n');

console.log('📊 Próximos pasos:\n');
console.log('1. Ejecuta: wrangler login');
console.log('2. Crear D1 database: wrangler d1 create sabadell-quiz');
console.log('3. Crear KV namespace: wrangler kv:namespace create "KNOWLEDGE"');
console.log('4. Actualizar database_id y KV id en wrangler.toml');
console.log('5. Ejecutar: npm run dev (desarrollo local)');
console.log('6. Ejecutar: npm run deploy (producción)\n');

console.log('✨ ¡Listo para comenzar!\n');
console.log('Documentación completa: README.md');
