# Démo de la partie 7 : notifications et rappels

Durée : 5 minutes environ. Objectif : montrer qu'un parent est prévenu automatiquement
à chaque étape (inscription, paiement, échéance), et que le comptable règle lui-même ses rappels.

## Avant la démo (10 minutes)

Dans `backend`, trois terminaux :

```bash
php artisan migrate:fresh --seed                     # base propre
php artisan db:seed --class=RappelDemoSeeder         # 3 règles de rappel + une tranche qui expire dans 7 jours
php artisan serve                                    # terminal 1 : l'API
```

```bash
npm run dev                                          # terminal 2, dans frontend : le site
```

```bash
# terminal 3, dans backend : pour montrer les SMS simulés en direct
# PowerShell : Get-Content storage\logs\laravel.log -Wait -Tail 0
# Git Bash   : tail -f storage/logs/laravel.log
```

`RappelDemoSeeder` crée une scolarité du **Primaire** dont la tranche 1 (50 000 FCFA) expire
dans 7 jours. Le jour de la démo, relancez-le : la date limite se recale toute seule.

## Le déroulé

### 1. Le parent s'inscrit et inscrit son enfant

1. Sur `/inscription`, créer le compte parent (ex. Marc Houngbo, 0197111111).
2. « Mes enfants » → ajouter un enfant **dans une classe du Primaire** (CP à CM2), sinon il ne sera pas concerné par la tranche de démo.
3. **À montrer** : la cloche affiche une pastille rouge **1**. Dans « Notifications » :
   « Inscription confirmée … Matricule : … ».
4. **À montrer** dans le terminal 3 : la ligne `[SMS simulé] à 0197111111 : L'inscription de …`.
5. Cliquer « Marquer comme lu » : la pastille disparaît.

> Ce qu'il faut dire : les autres parties n'écrivent jamais les notifications elles-mêmes, elles
> appellent une seule ligne, `app(NotificationService::class)->inscriptionConfirmee($inscription)`.
> Le service retrouve le parent, écrit le message, l'enregistre et simule le SMS.

### 2. Le comptable gère ses règles de rappel

1. Se connecter en comptable, aller dans **Rappels**.
2. **À montrer** : les trois règles déjà prêtes (7 jours avant, le jour même, 3 jours après).
3. Créer une règle ou en modifier une : l'**aperçu** montre le message tel que le parent le recevra,
   avec `{enfant}`, `{montant}` et `{date_limite}` remplacés.
4. Cliquer **« Envoyer ceux du jour »** → « 1 rappel(s) envoyé(s) aujourd'hui. »
5. Cliquer une deuxième fois → « Aucun nouveau rappel » : **jamais de doublon**.

> Si la connexion du personnel n'est pas encore branchée dans le front, faire l'étape 4 dans un
> terminal : `php artisan rappels:envoyer` (relancer pour montrer « 0 envoyé(s), 1 déjà envoyé(s) »).

### 3. Le parent reçoit le rappel

1. Revenir côté parent : la pastille indique **1**.
2. **À montrer** : « Rappel une semaine avant — Bonjour, il reste 50 000 FCFA à payer pour … avant le … ».
   Le montant affiché est le **reste à payer** : si le parent avait déjà payé une partie, il serait plus petit ;
   si la tranche était soldée, il n'y aurait pas de rappel.
3. **À montrer** : le SMS simulé correspondant dans le terminal 3.

### 4. Le parent paie (partie 4) et est prévenu

1. « Mes paiements » → payer la tranche par MoMo avec un numéro qui **ne finit pas par 0**
   (ex. 0197111111).
2. **À montrer** : la notification « Paiement validé », avec le montant et la référence.
3. Pour montrer l'échec : refaire un paiement avec un numéro qui **finit par 0** (ex. 0197111110)
   → notification « Paiement échoué ».

## Questions probables et réponses

| Question | Réponse |
|---|---|
| Comment les rappels partent-ils tout seuls ? | La commande `rappels:envoyer` est planifiée chaque matin à 8 h dans `routes/console.php`. En production, une tâche cron lance `php artisan schedule:run` chaque minute. |
| Comment éviter d'envoyer deux fois le même rappel ? | Vérification avant l'envoi, **et** une contrainte d'unicité en base sur (règle, tranche, inscription) : même deux exécutions en même temps ne peuvent pas créer de doublon. |
| Le SMS est-il vraiment envoyé ? | Non, il est simulé (hors périmètre) : il est écrit dans `storage/logs/laravel.log`. Brancher un vrai opérateur ne changerait qu'une méthode, `envoyerSms()`. |
| Qui reçoit les rappels ? | Les parents des élèves concernés par le frais (même année, même cycle, bon statut nouveau/ancien) qui doivent encore de l'argent sur la tranche. Seuls les frais d'inscription et de scolarité donnent lieu à un rappel. |
| Un parent peut-il voir les notifications d'un autre ? | Non : l'API ne renvoie que les siennes, et marquer celle d'un autre parent répond 404. C'est couvert par les tests. |
| Comment c'est testé ? | 26 tests automatiques (`php artisan test`) : API du parent, API du comptable, envoi des rappels (bon jour, pas de doublon, reste à payer, règle désactivée…). |
