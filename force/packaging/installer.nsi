Target amd64-unicode
!include "MUI2.nsh"
Name "1942 Force"
OutFile "..\releases\1942-Force-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\1942 Force"
RequestExecutionLevel user
ManifestDPIAware true
SetCompressor /SOLID lzma
VIProductVersion "7.6.0.0"
VIAddVersionKey "ProductName" "1942 Force"
VIAddVersionKey "FileDescription" "Instalador de 1942 Force"
VIAddVersionKey "FileVersion" "7.6.0"
VIAddVersionKey "LegalCopyright" "© 1942 Force"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Force1942"
!define MUI_ICON "force.ico"
!define MUI_UNICON "force.ico"
!define MUI_WELCOMEPAGE_TEXT "Instala el juego para tu cuenta de Windows. Se crearán accesos directos en el escritorio y en el menú Inicio.$\r$\n$\r$\nPodrás jugar sin conexión. El juego usará Microsoft Edge o tu navegador predeterminado."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Force.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "..\build\Force.exe"
  File "..\web\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\1942 Force.lnk" "$INSTDIR\Force.exe"
  CreateShortcut "$DESKTOP\1942 Force.lnk" "$INSTDIR\Force.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "1942 Force"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "7.6.0"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Force.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$SMPROGRAMS\1942 Force.lnk"
  Delete "$DESKTOP\1942 Force.lnk"
  Delete "$INSTDIR\Force.exe"
  Delete "$INSTDIR\BarlowCondensed-BlackItalic.ttf"
  Delete "$INSTDIR\BarlowCondensed-Bold.ttf"
  Delete "$INSTDIR\OFL.txt"
  Delete "$INSTDIR\base.png"
  Delete "$INSTDIR\game.css"
  Delete "$INSTDIR\game.js"
  Delete "$INSTDIR\hero.png"
  Delete "$INSTDIR\icon.png"
  Delete "$INSTDIR\index.html"
  Delete "$INSTDIR\manual.html"
  Delete "$INSTDIR\manifest.webmanifest"
  Delete "$INSTDIR\planes.png"
  Delete "$INSTDIR\routecarrier.png"
  Delete "$INSTDIR\routes.js"
  Delete "$INSTDIR\bosses.js"
  Delete "$INSTDIR\fleet.png"
  Delete "$INSTDIR\cannon.js"
  Delete "$INSTDIR\bosses.png"
  Delete "$INSTDIR\music.js"
  Delete "$INSTDIR\tracks.js"
  Delete "$INSTDIR\pads.js"
  Delete "$INSTDIR\route0.png"
  Delete "$INSTDIR\route1.png"
  Delete "$INSTDIR\route2.png"
  Delete "$INSTDIR\route3.png"
  Delete "$INSTDIR\route4.png"
  Delete "$INSTDIR\sea.png"
  Delete "$INSTDIR\fort.png"
  Delete "$INSTDIR\targets.png"
  Delete "$INSTDIR\sw.js"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
