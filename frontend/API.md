# API attendue par le front-end
 
- **Base** : `http://localhost:8000/api`
- **Format** : JSON. Après connexion, le front envoie le header `Authorization: Bearer <token>` à chaque appel.
- **Rôles** : `parent`, `comptable`, `administrateur`.
Les noms suivent la base de données (paiements, remboursements, frais). Statuts : `en_attente`, `valide`, `echoue`, `refuse`.
 
## Authentification
 
```
POST /register         (public)  nom, prenom, telephone, password, email (facultatif) -> { token, user }
POST /login            (public)  telephone, password                                  -> { token, user }
POST /login-personnel  (public)  email, mot_de_passe                                  -> { token, user }
POST /logout           (connecté) révoque le jeton courant
```
 
```
user = { id, nom, prenom, telephone, email, role }
```
 
`telephone` pour un parent, `email` pour le personnel.
 
**Règles (parent)**
- Pas de SMS ni de code de confirmation : le parent choisit son mot de passe à l'inscription et se connecte avec son téléphone + ce mot de passe. Il est connecté directement après l'inscription.
- `telephone` : 8 à 10 chiffres, unique.
- `password` : 6 caractères minimum (lettres et/ou chiffres), stocké haché.
- `prenom` est obligatoire, `email` est facultatif.
- Limite de 5 tentatives de connexion par minute pour un même numéro.
- Un compte désactivé (`actif = false`) ne peut pas se connecter : 403 « Ce compte parent est désactivé. ».
- Les routes de l'ancien système par code (`/verify-phone`, envoi de code de connexion) existent encore côté back-end mais ne sont plus utilisées par le front.
Le personnel (comptable, administrateur) se connecte avec `email` + `mot_de_passe` via `/login-personnel`.
 
## Profil (connecté)
 
```
GET  /profil
PUT  /profil           nom, prenom, telephone, mot_de_passe (facultatif)
```
 
## Enfants
 
```
GET  /enfants          (parent : les siens / comptable, administrateur : tous)
POST /enfants          (parent) nom, prenom, date_naissance,
                       classe_id (ou classe = libellé, ex. "6ème"),
                       statut (nouveau|ancien), sexe (garcon|fille, facultatif)
GET  /enfants/{id}     (parent propriétaire, comptable, administrateur)
POST /enfants/{id}/reinscription   (parent) classe_id (ou classe)
                       -> crée l'inscription de l'année courante, statut « ancien »
```
 
```
enfant = { id, matricule, nom, prenom, date_naissance, classe, statut,
           inscrit_le, paye, reste, echeance, etat }
etat   = paye | partiel | impaye
```
 
- Le matricule est généré par le serveur.
- `POST /enfants` crée l'enfant et son inscription pour l'année courante.
- La réinscription est refusée (409) si l'enfant a déjà une inscription pour l'année courante, et (422) s'il n'a aucune inscription antérieure.
- `paye`, `reste`, `echeance`, `etat` viennent des parties frais et paiements ; ils valent `null` tant qu'elles ne sont pas branchées.
## Cycles et classes
 
```
GET  /cycles           (connecté)
GET  /classes          (connecté)
```
 
```
cycle  = { id, libelle }
classe = { id, cycle_id, libelle, cycle }
```
 
3 cycles, 13 classes (données du `CycleSeeder`) :
 
- **Primaire** : CI, CP, CE1, CE2, CM1, CM2
- **Secondaire général - 1er cycle** : 6ème, 5ème, 4ème, 3ème
- **Secondaire général - 2nd cycle** : 2nde, 1ère, Terminale
Maternelle et enseignement technique : pas gérés pour l'instant.
 
## Frais (par cycle)
 
```
GET  /frais            (connecté)
PUT  /frais            (administrateur SEULEMENT) liste de frais
```
 
```
frais = { cycle, inscription, reinscription, scolarite, tranches }
```
 
- `cycle` = libellé du cycle (ex. « Primaire »).
- Correspondance avec la table `frais` : `inscription` = type inscription, `statut_eleve` nouveau ; `reinscription` = type inscription, `statut_eleve` ancien ; `scolarite` = type scolarite. Ils s'appliquent à l'année courante.
- Montant par tranche = `scolarite / tranches` (calculé).
- Le comptable ne peut que lire.
## Tranches
 
```
GET  /tranches         (parent : les siennes / comptable, administrateur)
```
 
```
tranche = { id, enfant_id, libelle, montant, echeance, statut }
statut  = a_payer | payee
```
 
## Paiements Mobile Money
 
```
GET  /paiements                 (parent : les siens / comptable)
POST /paiements                 (parent) enfant_id, type, montant,
                                operateur (MTN|Moov|Celtiis), numero_momo
POST /paiements/{id}/valider    (comptable)
POST /paiements/{id}/rejeter    (comptable)
```
 
```
paiement = { id, date, reference, enfant_id, type, montant, statut }
type     = inscription | scolarite | general
statut   = en_attente | valide | echoue
```
 
`reference` = `reference_transaction` en base. Le front affiche les libellés « Inscription », « Scolarité », « Frais généraux ».
 
## Remboursements
 
```
GET  /remboursements                 (parent : les siens / comptable)
POST /remboursements                 (parent) paiement_id, motif, montant
POST /remboursements/{id}/valider    (comptable)
POST /remboursements/{id}/refuser    (comptable) motif_refus obligatoire
```
 
```
remboursement = { id, reference, date, paiement_id, motif, montant,
                  statut, motif_refus }
statut        = en_attente | valide | refuse
```
 
Le front affiche « Remboursé » pour `valide`.
 
## Notifications (dans l'application)
 
```
GET  /notifications            (parent connecté : les siennes, plus récentes d'abord, 100 max)
GET  /notifications/non-lues   (parent connecté) -> { non_lues } pour la pastille de la cloche
POST /notifications/{id}/lue   (parent connecté) -> la notification mise à jour
POST /notifications/lues       (parent connecté) tout marquer comme lu -> { marquees }
```
 
```
notification = { id, type, titre, message, date, lu }
date = format ISO 8601 (ex. "2026-12-01T20:48:16+00:00"), lu = true | false
type = rappel | paiement_valide | paiement_echoue |
       remboursement_valide | remboursement_refuse | inscription_confirmee
```
 
- Un compte du personnel reçoit 403 ; la notification d'un autre parent, 404.
- Le canal `sms` des rappels est enregistré, mais aucun SMS n'est envoyé réellement (hors périmètre).
## Rappels (règles automatiques du comptable)
 
```
GET    /rappels          (comptable) -> [rappel], du plus tôt au plus tard
POST   /rappels          (comptable) libelle, jours_decalage, canal, message, actif -> 201 + rappel
PUT    /rappels/{id}     (comptable) champs à modifier seulement (ex. { actif: false }) -> rappel
DELETE /rappels/{id}     (comptable) -> 204
POST   /rappels/envoyer  (comptable) lance les rappels du jour tout de suite -> { envoyes, deja_envoyes }
```
 
```
rappel = { id, libelle, jours_decalage, description, canal, message, actif, envois }
canal  = application | sms
description = texte lisible, ex. "7 jour(s) avant la date limite"
envois = nombre de rappels déjà envoyés par cette règle
```
 
- `jours_decalage` est relatif à la date limite de la tranche : `-7` = 7 jours avant, `0` = le jour même, `3` = 3 jours après.
- Le message accepte les variables `{enfant}`, `{montant}` et `{date_limite}`.
- Le serveur applique les règles actives et crée une notification pour chaque parent concerné (un même rappel n'est envoyé qu'une fois par tranche et par inscription).
- `jours_decalage` : entre -60 et 60. Un parent ou un administrateur reçoit 403.
- Supprimer une règle ne supprime pas les rappels déjà reçus par les parents.
## Statistiques (comptable, administrateur)
 
```
GET  /statistiques?classe=6ème&type=scolarite    (filtres facultatifs)
```
 
```
{ eleves, attendu, encaisse, reste, taux,
  par_statut: { valide, en_attente, echoue },       (nombres de paiements)
  par_mois:   [{ mois: "2026-11", encaisse, nb }],  (24 derniers mois)
  par_type:   [{ type, somme, part }],              (paiements valides)
  par_cycle:  [{ cycle, attendu, encaisse, taux }],
  par_classe: [{ classe, effectif, attendu, encaisse, reste, taux }] }
```
 
- `taux` = `encaisse / attendu`, en pourcentage.
- Les filtres `classe` et `type` s'appliquent aux totaux, à `par_statut`, `par_mois` et `par_type`.
- `par_cycle` et `par_classe` ne dépendent que de `type`.
## Années scolaires (administrateur)
 
```
GET    /annees
POST   /annees                  libelle, debut, fin
PUT    /annees/{id}             libelle, debut, fin
DELETE /annees/{id}             (refusé pour l'année courante)
POST   /annees/{id}/courante    (une seule année courante à la fois)
```
 
```
annee = { id, libelle, debut, fin, courante }
```
 
`debut` / `fin` = `date_debut` / `date_fin` en base, `courante` = `est_courante`.
 
L'année courante est créée par `AnneeScolaireSeeder` (2026-2027) : sans elle, aucune inscription d'enfant n'est possible.
 
## Utilisateurs (administrateur)
 
```
GET   /utilisateurs          liste (personnel et parents)
POST  /utilisateurs          créer un compte comptable : nom, email, mot_de_passe
PATCH /utilisateurs/{id}     actif (true|false) : activer ou désactiver
```
 
```
utilisateur = { id, nom, identifiant, role, actif }
```
 
`identifiant` = email (personnel) ou téléphone (parent).
 
**Règles**
- Le bouton « Ajouter un comptable » crée un compte du personnel avec le rôle `comptable`. Les parents s'inscrivent eux-mêmes (`POST /register`).
- Un compte désactivé ne peut plus se connecter.
- Un administrateur ne peut pas désactiver son propre compte.
- Pas de suppression : on désactive, pour garder l'historique (paiements validés, remboursements traités).
- Base de données : colonne `actif` (booléen, vrai par défaut) à ajouter aux tables `users` et `tuteurs`.
## Notes pour le back-end
 
- Authentification par jetons (Sanctum), CORS ouvert pour `http://localhost:5173`.
- Après `git pull` : `php artisan migrate:fresh --seed`.
- La table des notifications s'appelle `notifications_parents` dans la base actuelle (confirmé).
 