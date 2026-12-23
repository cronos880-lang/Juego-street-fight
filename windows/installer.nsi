Target amd64-unicode
!include "MUI2.nsh"
Name "Duelo al ocaso"
OutFile "..\Duelo-al-Ocaso-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Duelo al Ocaso"
RequestExecutionLevel user
ManifestDPIAware true
SetCompressor /SOLID lzma
VIProductVersion "6.0.0.0"
VIAddVersionKey "ProductName" "Duelo al ocaso"
VIAddVersionKey "FileDescription" "Instalador de Duelo al ocaso"
VIAddVersionKey "FileVersion" "6.0.0"
VIAddVersionKey "LegalCopyright" "© Duelo al ocaso"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\DueloAlOcaso"
!define MUI_ICON "duelo.ico"
!define MUI_UNICON "duelo.ico"
!define MUI_WELCOMEPAGE_TEXT "Instala el juego para tu cuenta de Windows. Se crearán accesos directos en el escritorio y en el menú Inicio.$\r$\n$\r$\nPodrás jugar sin conexión. El juego usará Microsoft Edge o tu navegador predeterminado."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Duelo.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "..\build\Duelo.exe"
  File "..\build\Duelo-jugable.html"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Duelo al ocaso.lnk" "$INSTDIR\Duelo.exe"
  CreateShortcut "$DESKTOP\Duelo al ocaso.lnk" "$INSTDIR\Duelo.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Duelo al ocaso"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "6.0.0"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Duelo.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$SMPROGRAMS\Duelo al ocaso.lnk"
  Delete "$DESKTOP\Duelo al ocaso.lnk"
  Delete "$INSTDIR\Duelo.exe"
  Delete "$INSTDIR\Duelo-jugable.html"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
