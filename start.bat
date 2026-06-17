@echo off
title Tuition ERP

echo Starting Tuition ERP...

start "WhatsApp Service" cmd /k "cd /d C:\Users\ADMIN\OneDrive\Desktop\Tuition System\backend\whatsapp-service && node server.js"

timeout /t 2 /nobreak

start "Backend" cmd /k "cd /d C:\Users\ADMIN\OneDrive\Desktop\Tuition System\backend && python -m uvicorn app.main:app --reload"

timeout /t 5 /nobreak

start "Frontend" cmd /k "cd /d C:\Users\ADMIN\OneDrive\Desktop\Tuition System\frontend && npm run dev"

timeout /t 15 /nobreak

start http://localhost:5173