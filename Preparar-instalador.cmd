@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "Duelo-Escritorio-x64.exe" goto verificar
copy /b "Duelo.parte1"+"Duelo.parte2" "Duelo-Escritorio-x64.exe" >nul
if errorlevel 1 goto fallo
:verificar
powershell.exe -NoProfile -NonInteractive -Command "if ((Get-FileHash -LiteralPath 'Duelo-Escritorio-x64.exe' -Algorithm SHA256).Hash -ne '9dd6fab792a0a73a2a57e20d703ed212ca1984feecafa48d3f37f368d2ad8023') {exit 1}"
if errorlevel 1 goto fallo
echo El instalador esta listo. Abre Duelo-Escritorio-x64.exe en esta carpeta.
goto fin
:fallo
echo No se pudo preparar o verificar el instalador. Extrae todo el ZIP en una carpeta nueva y vuelve a intentarlo.
:fin
popd
pause
