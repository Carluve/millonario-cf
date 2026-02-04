#!/bin/bash

# Quick Start Script para Sabadell Fin-Quest

echo "
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║         🎮 SABADELL FIN-QUEST - Quick Start Guide 🎮          ║
║                                                                ║
║    Juego Educativo Tipo Concurso de TV (Estilo Tron)         ║
║    Built on Cloudflare Workers + D1 + KV + Workers AI        ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
"

echo ""
echo "📋 OPCIONAS:"
echo ""
echo "  1) 🏗️  VER ARCHIVOS CREADOS"
echo "  2) 📦 INSTALAR DEPENDENCIAS"
echo "  3) 🔧 CONFIGURAR (Wrangler Login)"
echo "  4) 🗄️  CREAR D1 DATABASE"
echo "  5) 🔑 CREAR KV NAMESPACE"
echo "  6) 🧪 DEV LOCAL (npm run dev)"
echo "  7) 🚀 DEPLOY A PRODUCCIÓN"
echo "  8) 📊 VER DOCUMENTACIÓN"
echo ""
echo "O ejecuta directamente: bash scripts/quick-setup.sh <numero>"
echo ""

if [ -z "$1" ]; then
    read -p "Selecciona opción (1-8): " choice
else
    choice=$1
fi

case $choice in
    1)
        echo "📁 Estructura del Proyecto:"
        echo ""
        tree -L 2 -I 'node_modules|dist' || find . -maxdepth 2 -type f | grep -v ".git" | head -30
        ;;
    2)
        echo "📦 Instalando dependencias..."
        npm install
        echo "✅ Dependencias instaladas"
        ;;
    3)
        echo "🔧 Configurando Wrangler..."
        wrangler login
        echo "✅ Login completado"
        ;;
    4)
        echo "🗄️  Creando D1 Database..."
        wrangler d1 create sabadell-quiz
        echo ""
        echo "⚠️  Copia el database_id y actualiza wrangler.toml"
        echo ""
        wrangler d1 list
        ;;
    5)
        echo "🔑 Creando KV Namespace..."
        wrangler kv:namespace create "KNOWLEDGE"
        echo ""
        echo "⚠️  Copia el namespace ID y actualiza wrangler.toml"
        echo ""
        wrangler kv:namespace list
        ;;
    6)
        echo "🧪 Iniciando servidor local..."
        echo ""
        echo "Abre en navegador: http://localhost:8787"
        echo ""
        npm run dev
        ;;
    7)
        echo "🚀 Compilando y deployando..."
        npm run build
        npm run deploy
        echo ""
        echo "✅ Deploy completado!"
        echo "   Abre: https://sabadell-finance-demo.cloudflare.app/"
        ;;
    8)
        echo "📚 DOCUMENTACIÓN DISPONIBLE:"
        echo ""
        echo "  • README.md - Descripción general y features"
        echo "  • DEPLOYMENT.md - Guía paso a paso para desplegar"
        echo "  • ARCHITECTURE.md - Documentación técnica detallada"
        echo ""
        echo "Abre una de estas con: cat <archivo>.md"
        ;;
    *)
        echo "❌ Opción no válida"
        exit 1
        ;;
esac

echo ""
echo "======================================================"
echo "✅ Listo!"
echo ""
echo "Próximos pasos:"
echo "  1. Sigue la guía DEPLOYMENT.md"
echo "  2. Ejecuta: npm run dev"
echo "  3. Abre: http://localhost:8787"
echo ""
echo "======================================================"
