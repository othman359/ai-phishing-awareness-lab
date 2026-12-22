$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$python = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $python)) {
    $launcher = Get-Command py.exe -ErrorAction SilentlyContinue
    if ($launcher) {
        & $launcher.Source -3 -m venv .venv
    } else {
        $installed = Get-Command python.exe -ErrorAction SilentlyContinue
        if (-not $installed -or $installed.Source -like '*\WindowsApps\*') {
            throw 'Python 3.11 ou ultérieur est requis. Installez Python avec le lanceur py, puis relancez ce script.'
        }
        & $installed.Source -m venv .venv
    }
    if ($LASTEXITCODE -ne 0) { throw 'Création de l’environnement Python impossible.' }
}
& $python -c 'import fastapi, uvicorn, sqlalchemy, jwt, pwdlib, dotenv; from google import genai'
if ($LASTEXITCODE -ne 0) {
    & $python -m pip install -r requirements.txt
    if ($LASTEXITCODE -ne 0) { throw 'Installation des dépendances impossible.' }
}
& $python setup_lab.py
if ($LASTEXITCODE -ne 0) { throw 'Initialisation impossible. Vérifiez la configuration .env.' }
Write-Host 'Ouvrez http://127.0.0.1:8000/ui/ dans votre navigateur.'
& $python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
