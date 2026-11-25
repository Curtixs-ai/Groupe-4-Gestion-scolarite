# API attendue par le front-end

Base : http://localhost:8000/api
Format : JSON. Après connexion, le front envoie le header
Authorization: Bearer <token> à chaque appel.
Rôles : parent, comptable, admin.

## Authentification
POST /register          (public) nom, prenom, telephone, code
                        -> { token, user }
POST /login             (public) telephone, code
                        -> { token, user }
POST /login-personnel   (public) email, mot_de_passe
                        -> { token, user }
POST /logout            (connecté)
user = { id, nom, prenom, telephone, role }

Sécurité : le code du parent doit être stocké haché, avec une
limite de tentatives de connexion.

## Élèves
GET  /enfants           (parent : les siens / comptable, admin : tous)
POST /enfants           (parent) nom, prenom, date_naissance,
                        sexe, classe, statut (nouveau|ancien)
GET  /enfants/{id}      (parent propriétaire, comptable, admin)
enfant = { id, matricule, nom, prenom, classe, statut,
           inscrit_le, paye, reste, echeance, etat }
etat = partiel | solde | impaye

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

## Tarifs (par classe)
GET  /frais            (connecté)
PUT  /frais            (admin SEULEMENT) liste de tarifs
frais = { classe, inscription, reinscription, scolarite, tranches }
Montant par tranche = scolarite / tranches (calculé).
Le comptable ne peut pas modifier.

## Tranches
GET  /tranches          (parent : les siennes / comptable, admin)
tranche = { id, enfant_id, libelle, montant, echeance, statut }
statut = a_payer | payee

## Paiements Mobile Money
GET  /paiements            (parent : les siens / comptable)
POST /paiements            (parent) enfant_id, type, montant,
                              operateur (MTN|Moov|Celtiis), telephone
POST /paiements/{id}/valider  (comptable)
POST /paiements/{id}/rejeter  (comptable)
paiements = { id, date, reference, enfant_id, type, montant,
                statut }
type = Inscription | Scolarité | Frais généraux
statut = valide | en_attente | echoue

## Remboursements
GET  /remboursements          (parent : les siens / comptable)
POST /remboursements          (parent) transaction_id, motif, montant
POST /remboursements/{id}/accepter  (comptable)
POST /remboursements/{id}/refuser   (comptable) raison obligatoire
demande = { id, reference, date, transaction_id, motif, montant,
            statut }
statut = en_attente | rembourse | refuse

## Notifications (dans l'application, pas de SMS)
GET  /notifications           (connecté : les siennes)
POST /notifications/{id}/lue  (connecté)
POST /notifications/lues      (connecté) tout marquer comme lu
notification = { id, type, titre, message, date, lu }

## Rappels (règles automatiques du comptable)

GET    /rappels        (comptable)
POST   /rappels        (comptable) libelle, jours_decalage, canal, message, actif
PUT    /rappels/{id}   (comptable)
DELETE /rappels/{id}   (comptable)

rappel = { id, libelle, jours_decalage, canal, message, actif }
canal  = application | sms

jours_decalage est relatif à la date limite de la tranche : -7 = 7 jours avant, 0 = le jour même, 3 = 3 jours après.
Le message accepte les variables {enfant}, {montant} et {date_limite}.
Le serveur applique les règles actives et crée une notification pour chaque parent concerné (un même rappel n'est envoyé qu'une fois par tranche et par inscription).

## Statistiques (comptable, admin)
GET  /statistiques
-> { attendu, encaisse, reste, taux,
     par_classe: [{ classe, effectif, attendu, encaisse, reste, taux }],
     par_type: [{ type, somme, part }],
     par_statut: { valide, en_attente, echoue } }

## À définir plus tard (admin)
Utilisateurs, paramètres (années scolaires).