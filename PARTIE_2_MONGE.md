# Partie 2 — Parents, enfants et inscriptions (Monge)

## Fonctionnalités livrées

- Création d’un compte parent avec nom, prénom, téléphone et e-mail facultatif.
- Confirmation du téléphone par code à 6 chiffres simulé, valable 5 minutes. L’API retourne le code dans la réponse JSON pour la démonstration.
- Connexion parent par téléphone et code de confirmation, avec limitation des demandes et vérification du compte actif.
- Déconnexion avec révocation du jeton Sanctum.
- Consultation des classes/cycles, ajout et consultation des enfants du parent connecté.
- Génération serveur d’un matricule unique `EDU-AAAA-XXXXXX`.
- Création automatique de l’inscription de l’année scolaire courante à l’ajout d’un enfant.
- Réinscription d’un ancien élève dans l’année courante, avec prévention des doublons.
- Appel du service de notification de la partie 7 après inscription/réinscription lorsqu’il est disponible.
- Connexion des pages React parent à l’API : inscription, connexion, tableau de bord, liste, ajout, détail et réinscription.

## Routes

Toutes les routes sont préfixées automatiquement par `/api` par Laravel :

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/register` | Créer le compte parent et générer le code de vérification |
| POST | `/verify-phone` | Vérifier le téléphone et ouvrir la session |
| POST | `/login/code` | Générer un code de connexion |
| POST | `/login` | Vérifier le code et ouvrir la session |
| POST | `/logout` | Révoquer le jeton courant |
| GET | `/classes` | Lister les classes et leurs cycles |
| GET/POST | `/enfants` | Lister/ajouter les enfants du parent |
| GET | `/enfants/{id}` | Consulter un enfant appartenant au parent |
| POST | `/enfants/{id}/reinscription` | Réinscrire un enfant pour l’année courante |

## Fichiers concernés

- `backend/app/Http/Controllers/Api/ParentController.php`
- `backend/app/Models/Tuteur.php`, `Enfant.php`, `Inscription.php`
- `backend/app/Models/Classe.php`, `Cycle.php`, `AnneeScolaire.php` (modèles minimaux de relation pour ce snapshot)
- `backend/routes/partie2.php`, `backend/routes/api.php`, `backend/bootstrap/app.php`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/services/api.js`, `frontend/src/services/parents.js`
- `frontend/src/pages/Inscription.jsx`, `Connexion.jsx`, `ParentDashboard.jsx`, `MesEnfants.jsx`, `AjouterEnfant.jsx`, `DetailsEnfant.jsx`, `Reinscription.jsx`

## Dépendances et intégration

- `laravel/sanctum` est déclaré dans `backend/composer.json` pour les jetons API. Le fichier `composer.lock` du dépôt source ne contenait pas cette dépendance ; après réception de cette livraison, exécuter une fois `composer update laravel/sanctum` dans `backend/`, puis conserver le `composer.lock` généré dans le dépôt partagé.
- Les migrations existantes fournissent `tuteurs.telephone_verifie_le`, `tuteurs.password`, `tuteurs.actif`, `enfants.tuteur_id`, `enfants.sexe`, `enfants.matricule` et les inscriptions. Aucune migration commune existante n’a été modifiée.
- Une année scolaire doit être marquée `est_courante = true` et les classes/cycles doivent être initialisés avant l’ajout ou la réinscription d’un enfant.
- Les montants et statuts financiers restent à `null` dans la réponse enfant : ils appartiennent aux parties frais et paiements.
- Le code OTP est simulé. Il est renvoyé dans la réponse JSON : ce mécanisme est strictement simulé pour la démonstration. Il faut brancher un vrai fournisseur avant une mise en production réelle.
- Le login du personnel reste volontairement dans le périmètre du responsable de la partie 1 ; sa simulation frontend n’a pas été remplacée ici.

## Configuration locale

Dans `frontend/.env`, définir `VITE_API_URL=http://localhost:8000/api`. Dans `backend/.env`, utiliser `APP_ENV=local`, `APP_DEBUG=true` et un cache fonctionnel. Puis, dans `backend/` :

```bash
composer update laravel/sanctum
php artisan migrate --seed
php artisan serve
```

Le fichier `routes/api.php` fourni inclut déjà `partie2.php` ; lors de la fusion, ajouter les autres routes de l’équipe sans supprimer cette inclusion. Ne jamais exécuter `migrate:fresh` sur une base partagée contenant des données à garder.

Dans `frontend/` :

```bash
npm install
npm run dev
```

