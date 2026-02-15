# Mettre le code sur GitHub – instructions

## 1. Installer Git (si pas déjà fait)

- Téléchargez : **https://git-scm.com/download/win**
- Installez en gardant les options par défaut
- Fermez et rouvrez le terminal (ou Cursor) après l’installation

## 2. Créer un dépôt sur GitHub

1. Allez sur **https://github.com** et connectez-vous
2. Cliquez sur le **+** en haut à droite → **New repository**
3. **Repository name** : par ex. `hockey-team-manager`
4. Laissez **Public**
5. **Ne cochez pas** "Add a README file"
6. Cliquez sur **Create repository**
7. Notez l’URL affichée, par ex. : `https://github.com/VotreUsername/hockey-team-manager`

## 3. Lancer le script

1. Ouvrez le fichier **`deploy-to-github.ps1`** dans le projet
2. Modifiez les deux premières lignes :
   - `VOTRE-USERNAME` → votre nom d’utilisateur GitHub
   - `VOTRE-REPO` → le nom du dépôt (ex. `hockey-team-manager`)
3. Dans PowerShell, à la racine du projet :
   ```powershell
   cd c:\Users\Client\Desktop\Mat\cursor
   .\deploy-to-github.ps1
   ```
4. Si une fenêtre de connexion GitHub s’ouvre, connectez-vous

Une fois le script terminé, votre code sera sur GitHub. Vous pourrez ensuite le connecter à Vercel (voir **DEPLOY.md**).
