# Backend – Gestion de la scolarité (Groupe 4)

API REST développée avec **Laravel** et **Laravel Sanctum** (authentification par jeton).
Elle est consommée par le frontend React (dossier `../frontend`).

## Prérequis

- PHP 8.3 ou plus
- Composer
- MySQL (par exemple via Laragon)

## Installation

Depuis le dossier `backend` :

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Ouvrir ensuite `.env` et renseigner la base de données (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).
La base doit exister avant la migration.

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

L'API est alors disponible sur `http://localhost:8000/api`.

`db:seed` crée les cycles, les années scolaires, les comptes du personnel, les tarifs de démonstration (frais, tranches, articles) et les rappels.

> Ne jamais envoyer le fichier `.env` sur GitHub : il contient des informations propres à chaque machine.

## Mettre à jour une base existante

```bash
git pull
php artisan migrate
php artisan db:seed --class=DemoSeeder
```

`DemoSeeder` peut être relancé sans créer de doublons.
Ne jamais lancer `migrate:fresh` sur une base qui contient des données à garder.

## Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Comptable | comptable@edugestion.bj | comptable123 |
| Administrateur | admin@edugestion.bj | admin123 |
| Parent | à créer depuis la page d'inscription du site | choisi à l'inscription |

Pour tester le paiement : se connecter en parent, ajouter un enfant sur l'année scolaire courante, puis ouvrir « Mes paiements ».

## Structure

| Élément | Emplacement |
|---|---|
| Contrôleurs | `app/Http/Controllers` |
| Modèles | `app/Models` |
| Services | `app/Services` |
| Migrations | `database/migrations` |
| Seeders | `database/seeders` |
| Routes | `routes/api.php`, qui charge `routes/partie2.php`, `routes/partie7.php`, etc. |

Chaque membre ajoute ses routes dans son propre fichier `routes/partieX.php`, chargé depuis `api.php`, afin d'éviter les conflits Git.

## Authentification

- **Parent** : numéro de téléphone + mot de passe (`POST /api/register`, `POST /api/login`). Le jeton Sanctum est ensuite envoyé dans l'en-tête `Authorization: Bearer <token>`.
- **Personnel** (comptable, administrateur) : connexion gérée par la partie 1.

Le détail des routes, des paramètres et des réponses se trouve dans `../frontend/API.md`.

## Paiement Mobile Money

| Route | Rôle |
|---|---|
| `GET /api/paiements/a-payer` | Tranches et articles restant à payer, par enfant (parent) |
| `POST /api/paiements` | Lance un paiement (statut `en_attente`) |
| `POST /api/paiements/{id}/confirmer` | Simule la réponse de l'opérateur (`valide` ou `echoue`) |
| `GET /api/paiements` | Historique (parent) ou liste complète (comptable) |
| `GET /api/paiements/{id}` | Détail d'un paiement (reçu) |

Opérateurs acceptés : `MTN`, `Moov Africa`, `Celtiis`.
Le paiement est simulé : aucun opérateur réel n'est appelé.

## Notifications

Chaque confirmation de paiement crée une notification pour le parent (`NotificationService`).
Le SMS est simulé : il est écrit dans `storage/logs/laravel.log`.

## Tables communes

`tuteurs`, `enfants`, `inscriptions` (clé `enfant_id`), `annees_scolaires`, `cycles`, `classes`.
Avant d'ajouter une migration qui touche une de ces tables, prévenir le groupe.

## Règles d'équipe

1. Une branche par partie : `prenom-sa-partie`.
2. Jamais de commit direct sur `main` : passer par une pull request.
3. Ne pas modifier les tables communes sans en parler.
4. Avant de pousser : `php artisan migrate:fresh --seed` doit fonctionner sans erreur, sur une base de test et jamais sur une base à conserver.
