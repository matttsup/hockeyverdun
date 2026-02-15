# Guide de déploiement – Gestion Équipe Hockey

## Prérequis

- Compte [GitHub](https://github.com)
- Compte [Vercel](https://vercel.com) (gratuit)
- Projet [Supabase](https://supabase.com) configuré

---

## Étape 1 : Préparer Supabase

### 1.1 Appliquer les migrations

Dans le **SQL Editor** de votre projet Supabase, exécutez les migrations dans l’ordre :

1. `supabase/migrations/00001_initial_schema.sql`
2. `supabase/migrations/00002_auth_trigger.sql`
3. `supabase/migrations/00003_fix_teams_rls_recursion.sql`
4. `supabase/migrations/00004_reset_data.sql` (optionnel – efface les données)
5. `supabase/migrations/00005_parents_invited.sql`
6. `supabase/migrations/00006_two_parents_per_player.sql`
7. `supabase/migrations/00007_teams_category_and_more.sql`
8. `supabase/migrations/00008_fix_teams_insert_rls.sql`
9. `supabase/migrations/00009_ensure_teams_insert_policy.sql`

Ou utilisez la CLI Supabase :

```bash
npx supabase db push
```

### 1.2 Configurer l’authentification

Dans **Authentication > URL Configuration** :

- **Site URL** : `https://votre-app.vercel.app` (à mettre à jour après déploiement)
- **Redirect URLs** : ajoutez :
  - `https://votre-app.vercel.app/auth/callback`
  - `https://votre-app.vercel.app/**`
  - `http://localhost:3000/auth/callback` (pour le dev local)

---

## Étape 2 : Pousser le code sur GitHub

1. Créez un dépôt sur [GitHub](https://github.com/new)
2. Dans le terminal :

```bash
cd c:\Users\Client\Desktop\Mat\cursor
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/VOTRE-USERNAME/VOTRE-REPO.git
git push -u origin main
```

---

## Étape 3 : Déployer sur Vercel

1. Allez sur [vercel.com](https://vercel.com) et connectez-vous avec GitHub
2. Cliquez sur **Add New Project**
3. Importez votre dépôt GitHub
4. Configurez les variables d’environnement :

| Variable | Valeur |
|---------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de votre projet (ex: `https://xxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anon (Project Settings > API) |

5. Cliquez sur **Deploy**
6. Une fois le déploiement terminé, notez l’URL (ex: `https://hockey-team-manager-xxx.vercel.app`)

---

## Étape 4 : Mettre à jour Supabase

1. Retournez dans **Authentication > URL Configuration**
2. **Site URL** : `https://votre-url.vercel.app`
3. **Redirect URLs** : ajoutez `https://votre-url.vercel.app/auth/callback`

---

## Vérifications post-déploiement

- [ ] Connexion / inscription
- [ ] Création d’équipe (coach)
- [ ] Ajout de joueurs
- [ ] Indication de présence (parent)
- [ ] Résultats des matchs

---

## Mises à jour futures

À chaque push sur `main`, Vercel redéploie automatiquement l’application.
