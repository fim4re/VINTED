# Vinted Group Deal Manager

## Installation
1. Créez un projet sur supabase.com.
2. SQL Editor : exécutez `schema.sql` une seule fois.
3. Authentication : désactivez les inscriptions publiques ("Allow new users to sign up").
4. Authentication > Users > Add user : créez les 3 comptes (e-mail + mot de passe, "Auto confirm").
5. SQL Editor, avec les UID affichés :
   insert into profiles(id,name,avatar) values ('UID1','Nom 1','🦊'),('UID2','Nom 2','🐼'),('UID3','Nom 3','🦁');
6. Dans `config.js`, mettez l'URL du projet et la clé publique "anon" (jamais "service_role").
7. Déposez le dossier sur Netlify, Vercel ou Cloudflare Pages (site statique, sans build).
8. Envoyez l'adresse aux 3 membres ; sur téléphone : "Ajouter à l'écran d'accueil".
9. Ouvrez Budget et saisissez le taux EUR/MAD.

## À savoir
- Aucune extraction automatique de Vinted : saisie manuelle et photos.
- Les photos sont accessibles à qui possède leur adresse.
- Pas de modification d'annonce : supprimez-la et recréez-la (les votes sont perdus).
- "Dépensé" = acheté ou reçu ; "Réservé" = approuvé, pas encore acheté.

## Test après déploiement (3 appareils)
Ajouter un article avec photo, voter Valider avec chaque compte, vérifier la mise à jour en direct,
la liste d'achat, le budget, puis marquer "Acheté" (les votes se verrouillent).
