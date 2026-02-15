# Gestion Équipe Hockey

Application web pour gérer une équipe de hockey : pratiques, matchs, disponibilité des joueurs et résultats.

## Fonctionnalités

- **Coach (admin)** : Créer des pratiques et matchs, gérer les joueurs, voir les présences, éditer les résultats, marquer sa présence
- **Parents** : Indiquer la présence de leurs enfants (présent/absent/incertain), voir les présences des autres joueurs, consulter les résultats

## Prérequis

- Node.js 18+
- Compte [Supabase](https://supabase.com)
- Compte [Vercel](https://vercel.com) (pour le déploiement)

## Installation

1. **Cloner et installer les dépendances**

```bash
npm install
```

2. **Configurer Supabase**

- Créez un projet sur [Supabase](https://supabase.com)
- Dans le SQL Editor, exécutez le contenu de `supabase/migrations/00001_initial_schema.sql`
- Dans Authentication > URL Configuration, ajoutez :
  - Site URL : `http://localhost:3000` (dev) ou votre URL Vercel (prod)
  - Redirect URLs : `http://localhost:3000/auth/callback`, `https://votre-app.vercel.app/auth/callback`

3. **Variables d'environnement**

Créez un fichier `.env.local` à la racine :

```
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
```

Les clés se trouvent dans **Project Settings > API** du dashboard Supabase.

4. **Lancer en développement**

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Déploiement sur Vercel

Voir **[DEPLOY.md](./DEPLOY.md)** pour un guide détaillé.

Résumé :

1. Appliquez les migrations Supabase (voir `supabase/migrations/`)
2. Pushez le code sur GitHub
3. Connectez le dépôt à [Vercel](https://vercel.com) et ajoutez les variables d'environnement
4. Configurez les Redirect URLs dans Supabase (Authentication > URL Configuration)

L'application sera accessible sur ordinateur et mobile.

## Flux d'utilisation

1. **Coach** : S'inscrit, crée son équipe (renommer "Mon équipe" si besoin)
2. **Parents** : S'inscrivent avec le même email qu'ils partagent au coach
3. **Coach** : Ajoute les joueurs en sélectionnant le parent par email
4. **Coach** : Crée les pratiques et matchs
5. **Parents** : Indiquent la présence de leurs enfants pour chaque événement
6. **Coach** : Renseigne les résultats des matchs passés
