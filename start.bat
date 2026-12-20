@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Instalacja zaleznosci...
  call npm install
)
echo CarFlow startuje: http://localhost:5173
call npm run dev
