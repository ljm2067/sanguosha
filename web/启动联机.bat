@echo off
chcp 65001 >nul
title 三国杀 - 本地联机服务
cd /d "%~dp0"

echo.
echo ==========================================
echo   三国杀 网页版 + 手机联机
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 没有找到 Node.js
  echo.
  echo 请先安装：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

node serve.js
pause
