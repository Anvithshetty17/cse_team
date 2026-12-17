@echo off
title Team CSE and ZTP site - port 8080
cd /d "%~dp0"
echo.
echo  Serving this folder on port 8080. Keep this window open.
echo  On this PC:        http://localhost:8080
echo  On other PCs, use one of these addresses on the same network:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo        http:%%a:8080
echo.
echo  Press Ctrl+C to stop.
echo.
python -m http.server 8080 --bind 0.0.0.0
pause
