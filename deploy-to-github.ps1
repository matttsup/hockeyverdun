# Script pour pousser le code sur GitHub
# 1. Installez Git : https://git-scm.com/download/win
# 2. Créez un depot vide sur https://github.com/new (sans README)
# 3. Remplacez ci-dessous VOTRE-USERNAME et VOTRE-REPO par vos valeurs
# 4. Lancez ce script dans PowerShell : .\deploy-to-github.ps1

$GITHUB_USER = "matttsup"
$GITHUB_REPO = "hockeyverdun"

Set-Location $PSScriptRoot

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Erreur: Git n'est pas installe. Telechargez-le sur https://git-scm.com/download/win" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path .git)) {
    git init
    git add .
    git commit -m "Initial commit"
    git branch -M main
} else {
    git add .
    $status = git status --short
    if ($status) {
        git commit -m "Deploy: mise a jour du projet"
    }
}

$remote = "https://github.com/$GITHUB_USER/$GITHUB_REPO.git"
git remote remove origin 2>$null
git remote add origin $remote
git push -u origin main

Write-Host "`nTermine! Votre code est sur https://github.com/$GITHUB_USER/$GITHUB_REPO" -ForegroundColor Green
