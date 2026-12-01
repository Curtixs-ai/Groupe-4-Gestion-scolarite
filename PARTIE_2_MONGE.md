# Partie 2 — Parents, enfants et inscriptions (Monge)

## Fonctionnalités livrées

- Création d’un compte parent avec nom, prénom, téléphone et e-mail facultatif.
- Confirmation du téléphone par code à 6 chiffres simulé, valable 5 minutes.
- Connexion parent par téléphone et code de confirmation, avec limitation des demandes et vérification du compte actif.
- Déconnexion avec révocation du jeton Sanctum.
- Consultation des classes/cycles, ajout et consultation des enfants du parent connecté.
- Génération serveur d’un matricule unique `EDU-AAAA-XXXXXX`.
- Création automatique de l’inscription de l’année scolaire courante à l’ajout d’un enfant.
- Réinscription d’un ancien élève dans l’année courante, avec prévention des doublons.
- Appel de `NotificationService::inscriptionConfirmee()` après inscription/réinscription lorsque le service de la partie notifications est présent.
- Connexion des pages React parent à l’API.

## Routes

Laravel ajoute automatiquement le préfixe `/api`. `backend/routes/api.php` charge `backend/routes/partie2.php`.

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/register` | Créer le compte parent et générer le code de vérification |
| POST | `/api/verify-phone` | Vérifier le téléphone et ouvrir la session |
| POST | `/api/login/code` | Générer un code de connexion |
| POST | `/api/login` | Vérifier le code et ouvrir la session |
| POST | `/api/logout` | Révoquer le jeton courant |
| GET | `/api/classes` | Lister les classes et leurs cycles |
| GET/POST | `/api/enfants` | Lister/ajouter les enfants du parent |
| GET | `/api/enfants/{id}` | Consulter un enfant appartenant au parent |
| POST | `/api/enfants/{id}/reinscription` | Réinscrire un enfant pour l’année courante |

## Fichiers de cette partie

- `backend/app/Http/Controllers/Api/ParentController.php`
- `backend/app/Models/Tuteur.php`, `Enfant.php`, `Inscription.php`
- `backend/app/Models/Classe.php`, `Cycle.php`, `AnneeScolaire.php` : relations nécessaires à l'affichage des inscriptions et des classes
- `backend/routes/api.php`, `backend/routes/partie2.php`
- Les pages et services React dédiés à l'espace parent.

## Intégration avec les autres parties

- `routes/api.php` est un point d'entrée partagé : Curtis devra conserver l'inclusion de `partie2.php` lorsqu'il ajoutera les routes des autres parties.
- Les modèles `Classe`, `Cycle` et `AnneeScolaire` sont présents dans ce paquet. Il faudra coordonner leur conservation avec la personne responsable des modèles communs pour éviter les doublons à la fusion.
- `laravel/sanctum` est déclaré dans `backend/composer.json`. Le `composer.lock` fourni ne contient pas encore cette dépendance : le responsable de l'intégration devra mettre à jour le verrouillage Composer et committer le fichier généré.
- Les migrations existantes fournissent les colonnes utilisées par les modèles et le contrôleur. Une année scolaire doit être marquée `est_courante = true` et les classes/cycles doivent être initialisés avant l'ajout ou la réinscription d'un enfant.
- Le code OTP est simulé et renvoyé dans la réponse JSON pour la démonstration. Un fournisseur réel devra être branché avant une mise en production.
- Les montants et statuts financiers restent hors de cette partie.

## Configuration locale

Dans `frontend/.env`, définir `VITE_API_URL=http://localhost:8000/api`. Dans `backend/.env`, configurer l'environnement et la base de données. Puis, dans `backend/` :

```bash
composer install
php artisan migrate --seed
php artisan serve
```

Ne jamais exécuter `migrate:fresh` sur une base partagée contenant des données à conserver.

Dans `frontend/` :

```bash
npm install
npm run dev
```
