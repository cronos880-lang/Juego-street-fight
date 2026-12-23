"""Generate the standalone installer with the verified Windows Electron distribution."""
from pathlib import Path
import hashlib, json, shutil, subprocess, urllib.request, zipfile
base=Path(__file__).resolve().parents[1]
build=base/'build'
archive=build/'electron-42.0.0.zip'
if not archive.exists():
 urllib.request.urlretrieve('https://github.com/electron/electron/releases/download/v42.0.0/electron-v42.0.0-win32-x64.zip',archive)
if hashlib.sha256(archive.read_bytes()).hexdigest()!='2707fbf25e0e18211a00f90b97e0fb2a00cf10a17ef0fa9d873e177e1d3286bc':
 raise ValueError('Distribución de Electron incorrecta')
out=build/'desktop'
with zipfile.ZipFile(archive) as z:
 for name in z.namelist():
  if name.startswith('locales/') and name not in ('locales/es.pak','locales/en-US.pak','locales/es-419.pak'):continue
  if name!='resources/default_app.asar':z.extract(name,out)
(out/'electron.exe').replace(out/'Duelo.exe')
app=out/'resources/app'
app.mkdir(parents=True,exist_ok=True)
for file in [base/'windows/main.cjs',base/'windows/duelo.ico',build/'Duelo-jugable.html']:shutil.copyfile(file,app/file.name)
(app/'package.json').write_text(json.dumps(dict(name='duelo-al-ocaso',productName='Duelo al ocaso',version='8.0.0',main='main.cjs')))
def win(p):return str(p.relative_to(out)).replace('/','\\')
files=sorted(out.rglob('*'),reverse=True)
deletes='\n'.join(('RMDir' if p.is_dir() else 'Delete')+' "$INSTDIR\\'+win(p)+'"' for p in files)
source=(base/'windows/installer.nsi').read_text().replace('Duelo-al-Ocaso-Setup.exe','Duelo-Escritorio-x64.exe').replace('SetCompressor /SOLID lzma','SetCompressor zlib')
source=source.replace('El juego usará Microsoft Edge o tu navegador predeterminado.','Incluye el motor de escritorio de 64 bits.').replace('  File "..\\build\\Duelo.exe"\n  File "..\\build\\Duelo-jugable.html"','  File /r "desktop\\*.*"')
source=source.replace('  Delete "$INSTDIR\\Duelo.exe"',deletes).replace('"duelo.ico"','"..\\windows\\duelo.ico"')
source=source.replace('Duelo al Ocaso"','Duelo al Ocaso PC"').replace('Duelo al ocaso','Duelo al ocaso PC').replace('DueloAlOcaso','DueloAlOcasoPC')
(build/'desktop.nsi').write_text(source)
subprocess.run(['makensis','-V2','desktop.nsi'],cwd=build,check=True)
