#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build releases
makensis -V2 packaging/launcher.nsi
makensis -V2 packaging/installer.nsi
python3 -m zipfile -c releases/1942-Force-Portable.zip web
