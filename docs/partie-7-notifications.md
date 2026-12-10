# Partie 7 : notifications et rappels

Ce document explique ce que la partie 7 fournit aux autres parties, et ce dont elle a besoin de leur part.

## Ce qui est prêt

| Fichier | Rôle |
|---|---|
| `backend/app/Models/NotificationParent.php` | Une notification envoyée à un parent (table `notifications_parents`) |
| `backend/app/Models/Rappel.php` | Une règle de rappel définie par le comptable (table `rappels`) |
| `backend/app/Services/NotificationService.php` | Le service à appeler pour notifier un parent |
| `backend/app/Http/Controllers/Api/NotificationController.php` | API de la page « Mes notifications » du parent |
| `backend/routes/partie7.php` | Les routes `/api/notifications…` (voir ci-dessous) |
| `backend/tests/Feature/NotificationApiTest.php` | Tests de l'API |
| `backend/app/Services/RappelService.php` | Trouve les tranches à échéance et les élèves qui doivent encore payer |
| `backend/app/Console/Commands/EnvoyerRappels.php` | La commande `rappels:envoyer`, planifiée chaque matin dans `routes/console.php` |
| `backend/tests/Feature/RappelsEnvoyerTest.php` | Tests des rappels automatiques |
| `backend/app/Http/Controllers/Api/RappelController.php` | API des règles de rappel du comptable (`/api/rappels`) |
| `backend/tests/Feature/RappelApiTest.php` | Tests de l'API du comptable |
| `frontend/src/pages/ComptableRappels.jsx` | Page « Gestion des rappels » du comptable |
| `backend/database/seeders/RappelSeeder.php` | Trois règles de rappel par défaut (`php artisan db:seed --class=RappelSeeder`) |
| `backend/database/seeders/RappelDemoSeeder.php` | Prépare la démo : les règles + une tranche qui expire dans 7 jours (voir `docs/demo-partie-7.md`) |

**@Curtis** : si tu veux que les règles par défaut soient créées à chaque `migrate:fresh --seed`, ajoute `RappelSeeder::class` dans `DatabaseSeeder` (je n'y ai pas touché pour ne pas créer de conflit avec tes changements).

**Page du comptable** : elle appelle la vraie API, qui vérifie le rôle `comptable` comme les parties 4 et 6. Tant que la connexion du personnel est simulée dans le front (jeton `simulation-personnel`), la page affiche « le serveur ne reconnaît pas votre session ». Elle marchera dès que la connexion du personnel renverra un vrai jeton Sanctum.

## Routes du parent

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/notifications` | Liste `[{ id, type, titre, message, date, lu }]` |
| GET | `/api/notifications/non-lues` | `{ non_lues }` pour la pastille de la cloche |
| POST | `/api/notifications/{id}/lue` | La notification, avec `lu: true` |
| POST | `/api/notifications/lues` | `{ marquees }` |

**@Curtis, à la fusion** : comme pour `partie2.php`, il faut inclure le fichier des routes à la fin de `routes/api.php` :

```php
require __DIR__.'/partie7.php';
```

Le modèle s'appelle `NotificationParent` et non `Notification`, pour ne pas se confondre avec le système de notifications intégré à Laravel.

## Comment notifier un parent depuis votre partie

Une seule ligne, **juste après** avoir enregistré votre action en base :

```php
use App\Services\NotificationService;

app(NotificationService::class)->paiementValide($paiement);
```

Le service retrouve tout seul le parent (`… → inscription → enfant → tuteur`), écrit le message, l'enregistre et simule le SMS.

| Partie | Quand appeler | Méthode |
|---|---|---|
| 2 | Après la création ou la réinscription d'une inscription | `inscriptionConfirmee($inscription)` |
| 4 et 5 | Quand un paiement passe à `valide` | `paiementValide($paiement)` |
| 4 et 5 | Quand un paiement passe à `echoue` | `paiementEchoue($paiement)` |
| 6 | Après validation **ou** refus par le comptable | `remboursementTraite($remboursement)` |

Pour `remboursementTraite`, enregistrez d'abord le statut (`valide` ou `refuse`) et, si c'est un refus, `motif_refus` : le service choisit le bon message selon le statut. Il refuse un remboursement qui n'est pas encore traité (`en_attente`).

Les rappels (`rappel(...)`) sont envoyés par la partie 7 elle-même, avec une commande quotidienne : rien à faire de votre côté.

### Rappels automatiques de paiement

Chaque matin à 8 h, la commande `rappels:envoyer` applique les règles de rappel actives :

1. pour une règle « 7 jours avant » (`jours_decalage = -7`), elle cherche les tranches dont la date limite tombe dans 7 jours ;
2. elle retrouve les élèves concernés par ces frais (même année, même cycle, bon statut nouveau/ancien, comme `SoldeService`) ; seuls les frais d'inscription et de scolarité comptent ;
3. si l'élève doit encore de l'argent sur la tranche (montant − paiements `valide`), le parent reçoit le rappel avec le reste à payer.

Un même rappel n'est jamais envoyé deux fois pour une tranche et un élève : on peut relancer la commande sans risque.

```bash
php artisan rappels:envoyer                    # rappels d'aujourd'hui
php artisan rappels:envoyer --date=2026-12-24  # tester un autre jour, ou rattraper un jour manqué
php artisan schedule:work                      # en local : fait tourner la planification de 8 h
```

### Exemple de message produit

> Votre paiement de 25 000 FCFA pour Awa Houngbo a été validé. Référence : MOMO-TEST-123.

### Le SMS est simulé

Aucun opérateur n'est appelé. Le SMS est écrit dans `backend/storage/logs/laravel.log` :

```
local.INFO: [SMS simulé] à 0197000000 : Votre paiement de 25 000 FCFA pour Awa Houngbo a été validé. …
```

## Ce dont la partie 7 a besoin

Le service s'appuie sur des modèles qui n'existent pas encore dans le dépôt. Il est écrit et testé avec des versions provisoires, mais il ne marchera dans l'application qu'une fois ces modèles poussés. **Merci de garder ces noms de classes et de relations**, ou de me prévenir si vous les changez.

| Modèle | Table | Relations utilisées par la partie 7 | Partie |
|---|---|---|---|
| `Tuteur` | `tuteurs` | (colonne `telephone`) | 2 |
| `Enfant` | `enfants` | `tuteur()` : belongsTo Tuteur | 2 |
| `Inscription` | `inscriptions` | `enfant()`, `classe()`, `anneeScolaire()` : belongsTo | 2 |
| `Classe`, `AnneeScolaire` | `classes`, `annees_scolaires` | (colonne `libelle`) | 1 |
| `Tranche` | `tranches` | (colonnes `montant`, `date_limite`) | 3 |
| `Paiement` | `paiements` | `inscription()` : belongsTo Inscription | 4 |
| `Remboursement` | `remboursements` | `paiement()` : belongsTo Paiement | 6 |

Attention : Laravel devine le nom de table de tous ces modèles, sauf `AnneeScolaire` (il chercherait `annee_scolaires`) :

```php
class AnneeScolaire extends Model { protected $table = 'annees_scolaires'; }
```

Pour la suite (routes `/api/notifications` et `/api/rappels`), la partie 7 aura aussi besoin de :

- **Partie 1** : Sanctum installé (`php artisan install:api`) et le fichier `routes/api.php`.
- **Partie 2** : un `Tuteur` qui peut se connecter et recevoir un jeton (`HasApiTokens`), pour savoir quel parent appelle `GET /api/notifications`.

## Remarques pour le groupe

1. **Bug dans `frontend/src/services/api.js`, ligne 11** : `'Bearer ${token}'` est entre apostrophes, donc le jeton n'est jamais inséré. Il faut des accents graves : `` `Bearer ${token}` ``. Toutes les requêtes connectées en dépendent.
2. **Fuseau horaire** : `backend/config/app.php` est en `UTC`, soit une heure de moins qu'au Bénin. Proposition : `'timezone' => 'Africa/Porto-Novo'`, pour que les dates des paiements et des rappels soient justes.
3. **`frontend/API.md`** : la liste des types de notification ne contient pas `inscription_confirmee`, qui existe pourtant dans la base.
