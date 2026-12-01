# API attendue par le front-end

Base : http://localhost:8000/api
Format : JSON. Après connexion, le front envoie le header
Authorization: Bearer <token> à chaque appel.
Rôles : parent, comptable, administrateur.

Les noms suivent la base de données (paiements, remboursements, frais,
statuts en_attente / valide / echoue / refuse).

## Partie 2 — Parents, enfants et inscriptions

Les routes parent sont intégrées à la base `/api` :
- `POST /register` : `nom`, `prenom`, `telephone`, `email` facultatif. Crée le compte et retourne un code de confirmation pour la démonstration.
- `POST /verify-phone` : `telephone`, `code_confirmation` (6 chiffres). Confirme le téléphone et ouvre la session.
- `POST /login/code` : `telephone`. Génère un code de connexion valable 5 minutes.
- `POST /login` : `telephone`, `code_confirmation`. Vérifie le code et retourne `{ token, user }`.
- `POST /logout` : révoque le jeton parent courant.
- `GET /classes` : classes et cycles disponibles (parent connecté).
- `GET /enfants` : enfants du parent connecté.
- `POST /enfants` : `nom`, `prenom`, `date_naissance`, `classe_id` (ou `classe`), `statut` (`nouveau` ou `ancien`), `sexe` facultatif. Le matricule est généré par le serveur et l'inscription est créée pour l'année courante.
- `GET /enfants/{id}` : détail d'un enfant appartenant au parent connecté.
- `POST /enfants/{id}/reinscription` : `classe_id` (ou `classe`), crée l'inscription de l'année courante avec le statut `ancien`. Une double inscription sur la même année est refusée.

Le code de confirmation est simulé : l'API le retourne dans `code_confirmation` pour la démonstration. Ce mécanisme doit être remplacé par un fournisseur SMS/e-mail avant toute mise en production. Il expire après 5 minutes.

## Authentification
POST /register          (public) nom, prenom, telephone, email facultatif
                        -> code_confirmation (simulation)
POST /verify-phone      (public) telephone, code_confirmation
                        -> { token, user }
POST /login/code        (public) telephone -> code_confirmation (simulation)
POST /login             (public) telephone, code_confirmation
                        -> { token, user }
POST /login-personnel   (public) email, mot_de_passe (partie 1)
                        -> { token, user }
POST /logout            (connecté)
user = { id, nom, prenom, telephone, email, role }
(telephone pour un parent, email pour le personnel)

Sécurité parent : code à 6 chiffres à usage unique, durée de validité de 5
minutes et limitation des demandes/tentatives. Le code est retourné dans la
réponse JSON uniquement parce que le canal de confirmation est simulé dans
ce projet ; le remplacer par SMS/e-mail avant toute mise en production.
Un compte désactivé (`actif = false`) ne peut pas se connecter.

## Profil (connecté)
GET  /profil
PUT  /profil            nom, prenom, telephone, mot_de_passe (facultatif)

## Enfants
GET  /enfants           (parent : les siens / comptable, administrateur : tous)
POST /enfants           (parent) nom, prenom, date_naissance,
                        classe (libellé, ex. "6ème"), statut (nouveau|ancien),
                        sexe (garcon|fille, facultatif)
GET  /enfants/{id}      (parent propriétaire, comptable, administrateur)
POST /enfants/{id}/reinscription   (parent) classe
                        -> crée l'inscription de l'année courante
enfant = { id, matricule, nom, prenom, classe, statut,
           inscrit_le, paye, reste, echeance, etat }
etat = paye | partiel | impaye
Le matricule est généré par le serveur.

## Cycles et classes
GET  /cycles            (connecté)
GET  /classes           (connecté)
cycle  = { id, libelle }
classe = { id, cycle_id, libelle }
3 cycles, 13 classes (données du CycleSeeder) :
- Primaire : CI, CP, CE1, CE2, CM1, CM2
- Secondaire général - 1er cycle : 6ème, 5ème, 4ème, 3ème
- Secondaire général - 2nd cycle : 2nde, 1ère, Terminale
(Maternelle et enseignement technique : pas gérés pour l'instant.)

## Frais (par cycle)
GET  /frais            (connecté)
PUT  /frais            (administrateur SEULEMENT) liste de frais
frais = { cycle, inscription, reinscription, scolarite, tranches }
cycle = libellé du cycle (ex. "Primaire").
Correspondance avec la table frais : inscription = type inscription,
statut_eleve nouveau ; reinscription = type inscription, statut_eleve
ancien ; scolarite = type scolarite. Ils s'appliquent à l'année courante.
Montant par tranche = scolarite / tranches (calculé).
Le comptable ne peut que lire.

## Tranches
GET  /tranches          (parent : les siennes / comptable, administrateur)
tranche = { id, enfant_id, libelle, montant, echeance, statut }
statut = a_payer | payee

## Paiements Mobile Money
GET  /paiements            (parent : les siens / comptable)
POST /paiements            (parent) enfant_id, type, montant,
                           operateur (MTN|Moov|Celtiis), numero_momo
POST /paiements/{id}/valider  (comptable)
POST /paiements/{id}/rejeter  (comptable)
paiement = { id, date, reference, enfant_id, type, montant, statut }
type   = inscription | scolarite | general
statut = en_attente | valide | echoue
(reference = reference_transaction en base. Le front affiche les
libellés "Inscription", "Scolarité", "Frais généraux".)

## Remboursements
GET  /remboursements          (parent : les siens / comptable)
POST /remboursements          (parent) paiement_id, motif, montant
POST /remboursements/{id}/valider  (comptable)
POST /remboursements/{id}/refuser  (comptable) motif_refus obligatoire
remboursement = { id, reference, date, paiement_id, motif, montant,
                  statut, motif_refus }
statut = en_attente | valide | refuse
(Le front affiche "Remboursé" pour valide.)

## Notifications (dans l'application)
GET  /notifications           (connecté : les siennes)
POST /notifications/{id}/lue  (connecté)
POST /notifications/lues      (connecté) tout marquer comme lu
notification = { id, type, titre, message, date, lu }
type = rappel | paiement_valide | paiement_echoue |
       remboursement_valide | remboursement_refuse
Le canal "sms" des rappels est enregistré mais aucun SMS n'est envoyé
réellement (hors périmètre).

## Rappels (règles automatiques du comptable)
GET    /rappels        (comptable)
POST   /rappels        (comptable) libelle, jours_decalage, canal, message, actif
PUT    /rappels/{id}   (comptable)
DELETE /rappels/{id}   (comptable)
rappel = { id, libelle, jours_decalage, canal, message, actif }
canal  = application | sms
jours_decalage est relatif à la date limite de la tranche :
-7 = 7 jours avant, 0 = le jour même, 3 = 3 jours après.
Le message accepte les variables {enfant}, {montant} et {date_limite}.
Le serveur applique les règles actives et crée une notification pour
chaque parent concerné (un même rappel n'est envoyé qu'une fois par
tranche et par inscription).

## Statistiques (comptable, administrateur)
GET  /statistiques?classe=6ème&type=scolarite   (filtres facultatifs)
-> { eleves, attendu, encaisse, reste, taux,
     par_statut: { valide, en_attente, echoue },      (nombres de paiements)
     par_mois:   [{ mois: "2026-11", encaisse, nb }], (24 derniers mois)
     par_type:   [{ type, somme, part }],             (paiements valides)
     par_cycle:  [{ cycle, attendu, encaisse, taux }],
     par_classe: [{ classe, effectif, attendu, encaisse, reste, taux }] }
taux = encaisse / attendu, en pourcentage.
Les filtres classe et type s'appliquent aux totaux, à par_statut,
par_mois et par_type. par_cycle et par_classe ne dépendent que de type.

## Années scolaires (administrateur)
GET    /annees
POST   /annees              libelle, debut, fin
PUT    /annees/{id}         libelle, debut, fin
DELETE /annees/{id}         (refusé pour l'année courante)
POST   /annees/{id}/courante   (une seule année courante à la fois)
annee = { id, libelle, debut, fin, courante }
(debut/fin = date_debut/date_fin en base, courante = est_courante)

## Utilisateurs (administrateur)
GET   /utilisateurs                 liste (personnel et parents)
POST  /utilisateurs                 créer un compte comptable :
                                    nom, email, mot_de_passe
PATCH /utilisateurs/{id}            actif (true|false) : activer ou désactiver
utilisateur = { id, nom, identifiant, role, actif }
identifiant = email (personnel) ou téléphone (parent)
Règles :
- Le bouton "Ajouter un comptable" crée un compte du personnel avec le
  rôle comptable. Les parents s'inscrivent eux-mêmes (POST /register).
- Un compte désactivé ne peut plus se connecter.
- Un administrateur ne peut pas désactiver son propre compte.
- Pas de suppression : on désactive, pour garder l'historique (paiements
  validés, remboursements traités).
- Base de données : colonne `actif` (booléen, vrai par défaut) à ajouter
  aux tables users et tuteurs.

## Notes pour le back-end
- Authentification par jetons (Sanctum), CORS ouvert pour
  http://localhost:5173.
- Après `git pull` : php artisan migrate:fresh --seed.
- La table des notifications s'appelle `notifications_parents` dans la
  base actuelle (à vérifier avec la migration).