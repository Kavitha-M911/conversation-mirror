@echo off
echo Starting Conversation Mirror...

REM Start backend in a new window
start "Conversation Mirror - Backend" cmd /k "cd backend && call venv\Scripts\activate.bat && set PATH=C:\Users\Kavitha\Downloads\ffmpeg-8.1.2-essentials_build\ffmpeg-8.1.2-essentials_build\bin;%PATH% && uvicorn main:app --reload --port 8000"

REM Wait a few seconds for backend to start
timeout /t 5 /nobreak

REM Start frontend in a new window
start "Conversation Mirror - Frontend" cmd /k "cd frontend && npm run dev"

REM Wait for frontend to be ready, then open browser
timeout /t 5 /nobreak
start http://localhost:5174

echo Both servers starting in separate windows. Browser will open shortly.