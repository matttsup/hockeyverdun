-- Réinitialisation complète des données
-- Exécuter dans Supabase SQL Editor pour repartir de zéro

-- 1. Vider toutes les tables applicatives
TRUNCATE TABLE attendances CASCADE;
TRUNCATE TABLE coach_attendances CASCADE;
TRUNCATE TABLE events CASCADE;
TRUNCATE TABLE players CASCADE;
TRUNCATE TABLE teams CASCADE;
TRUNCATE TABLE coaches CASCADE;
TRUNCATE TABLE parents CASCADE;
TRUNCATE TABLE profiles CASCADE;

-- 2. (Optionnel) Supprimer aussi les comptes utilisateurs pour repartir à 100% à zéro
-- Décommente la ligne ci-dessous si tu veux devoir te réinscrire
-- DELETE FROM auth.users;
