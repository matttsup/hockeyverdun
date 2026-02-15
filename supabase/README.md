# Configuration Supabase

## Création du projet

1. Créez un projet sur [Supabase](https://supabase.com)
2. Dans le Dashboard, allez dans **SQL Editor**
3. Exécutez le contenu du fichier `migrations/00001_initial_schema.sql`

## Variables d'environnement

Copiez `.env.local.example` vers `.env.local` et remplissez :

```
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
```

Les clés se trouvent dans **Project Settings > API** du dashboard Supabase.
