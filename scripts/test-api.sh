#!/bin/bash

# Testing script para Sabadell Fin-Quest APIs
# Uso: bash scripts/test-api.sh

echo "🧪 Testing Sabadell Fin-Quest APIs"
echo "===================================="
echo ""

# Cambiar esto a tu URL deployada
BASE_URL="${1:-http://localhost:8787}"

echo "📡 Base URL: $BASE_URL"
echo ""

# Test 1: Health Check
echo "✓ Test 1: Health Check"
curl -s "$BASE_URL/health" | jq '.'
echo ""

# Test 2: Get Question (Spanish)
echo "✓ Test 2: Get Random Question (ES, Level 1)"
curl -s "$BASE_URL/api/question?lang=es&level=1" | jq '.'
echo ""

# Test 3: Get Question (English)
echo "✓ Test 3: Get Random Question (EN, Level 2)"
curl -s "$BASE_URL/api/question?lang=en&level=2" | jq '.'
echo ""

# Test 4: Get Question (Catalan)
echo "✓ Test 4: Get Random Question (CA, Level 1)"
curl -s "$BASE_URL/api/question?lang=ca&level=1" | jq '.'
echo ""

# Test 5: Ask AI (Spanish)
echo "✓ Test 5: Ask AI Bot (ES)"
curl -s -X POST "$BASE_URL/api/ask-ai" \
  -H "Content-Type: application/json" \
  -d '{"question":"¿Qué es una hipoteca?","lang":"es"}' | jq '.'
echo ""

# Test 6: Ask AI (English)
echo "✓ Test 6: Ask AI Bot (EN)"
curl -s -X POST "$BASE_URL/api/ask-ai" \
  -H "Content-Type: application/json" \
  -d '{"question":"What is compound interest?","lang":"en"}' | jq '.'
echo ""

# Test 7: Initialize Knowledge Base
echo "✓ Test 7: Initialize Knowledge Base (ES)"
curl -s -X POST "$BASE_URL/api/init-knowledge?lang=es" | jq '.'
echo ""

# Test 8: Home Page
echo "✓ Test 8: Home Page (HTML)"
curl -s "$BASE_URL/" | head -20
echo "..."
echo ""

# Test 9: Game Page
echo "✓ Test 9: Game Page (HTML)"
curl -s "$BASE_URL/game?lang=es" | head -20
echo "..."
echo ""

# Test 10: 404 Page
echo "✓ Test 10: 404 Not Found"
curl -s "$BASE_URL/this-does-not-exist" | head -5
echo ""

echo "✅ Testing Complete!"
echo ""
echo "Para más detalles, abre:"
echo "- HOME: $BASE_URL/"
echo "- GAME: $BASE_URL/game"
echo "- ARCHITECTURE: $BASE_URL/architecture"
echo "- INSTRUCTIONS: $BASE_URL/instructions"
