#!/bin/bash
# Doble clic: abre el juego en este ordenador. No publica nada
cd "$(dirname "$0")/.." || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
clear 2>/dev/null
echo "REVISANDO LA CARPETA..."
node comprobar.mjs || echo "Se abre igualmente: lo que falla se verá con el original."
[ -d node_modules ] || npm ci
echo
echo "ABRIENDO EL JUEGO. Al guardar un cambio, la página se actualiza sola."
echo "Para terminar, cierra esta ventana."
echo
npx vite --port 5180 --open
