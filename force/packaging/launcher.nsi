Target amd64-unicode
Name "1942 Force"
OutFile "..\build\Force.exe"
RequestExecutionLevel user
SilentInstall silent
Icon "force.ico"
Section
  IfFileExists "$EXEDIR\index.html" found
  MessageBox MB_ICONSTOP "Falta el archivo del juego. Vuelve a instalar 1942 Force."
  SetErrorLevel 1
  Quit
found:
  StrCpy $0 "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$0" launch
  StrCpy $0 "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$0" launch
  StrCpy $0 "$LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$0" launch fallback
launch:
  StrCpy $1 "$EXEDIR\index.html"
  System::Call 'shlwapi::UrlCreateFromPathW(w r1, w .r2, *i 1024, i 0) i .r3'
  StrCmp $3 0 0 fallback
  ClearErrors
  Exec '"$0" "--app=$2" --start-maximized'
  IfErrors fallback done
fallback:
  ClearErrors
  ExecShell "open" "$EXEDIR\index.html"
  IfErrors 0 done
  MessageBox MB_ICONSTOP "No se pudo abrir el juego. Comprueba que tienes instalado Microsoft Edge."
  SetErrorLevel 1
done:
SectionEnd
