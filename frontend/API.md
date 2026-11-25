# API attendue par le front-end

- **Base :** `http://localhost:8000/api`
- **Format :** JSON
- **Après connexion**, le front envoie le header `Authorization: Bearer <token>` à chaque appel.
- **Rôles :** `parent`, `comptable`, `admin`

## Authentification

```
POST /register          (public)  nom, prenom, telephone, code
                        -> { token, user }
POST /login             (public)  telephone, code
                        -> { token, user }
POST /login-personnel   (public)  email, mot_de_passe
                        -> { token, user }
POST /logout            (connecté)

user = { id, nom, prenom, telephone, role }
```

**Sécurité :** le code du parent doit être stocké haché, avec une limite de tentatives de connexion.

## Élèves

```
GET  /enfants           (parent : les siens / comptable, admin : tous)
POST /enfants           (parent)  nom, prenom, date_naissance,
                        sexe, classe, statut (nouveau|ancien)
GET  /enfants/{id}      (parent propriétaire, comptable, admin)

enfant = { id, matricule, nom, prenom, classe, statut,
           inscrit_le, paye, reste, echeance, etat }
etat   = partiel | solde | impaye
```

## Classes

```
GET  /classes           (connecté) -> liste de noms de classes
```

## Tarifs (par classe)

```
GET  /tarifs            (connecté)
PUT  /tarifs            (admin SEULEMENT) liste de tarifs

tarif = { classe, inscription, reinscription, scolarite, tranches }
```

Montant par tranche = scolarite / tranches (calculé). Le comptable ne peut pas modifier.

## Tranches

```
GET  /tranches          (parent : les siennes / comptable, admin)

tranche = { id, enfant_id, libelle, montant, echeance, statut }
statut  = a_payer | payee
```

## Paiements Mobile Money

```
GET  /transactions                 (parent : les siens / comptable)
POST /transactions                 (parent)  enfant_id, type, montant,
                                   operateur (MTN|Moov|Celtiis), telephone
POST /transactions/{id}/valider    (comptable)
POST /transactions/{id}/rejeter    (comptable)

transaction = { id, date, reference, enfant_id, type, montant, statut }
type   = Inscription | Scolarité | Frais généraux
statut = valide | en_attente | echoue
```

## Remboursements

```
GET  /remboursements                 (parent : les siens / comptable)
POST /remboursements                 (parent)  transaction_id, motif, montant
POST /remboursements/{id}/accepter   (comptable)
POST /remboursements/{id}/refuser    (comptable)  raison obligatoire

demande = { id, reference, date, transaction_id, motif, montant, statut }
statut  = en_attente | rembourse | refuse
```

## Notifications (dans l'application, pas de SMS)

```
GET  /notifications             (connecté : les siennes)
POST /notifications/{id}/lue    (connecté)
POST /notifications/lues        (connecté)  tout marquer comme lu

notification = { id, type, titre, message, date, lu }
```

## Rappels

```
GET  /rappels           (comptable)
POST /rappels           (comptable)  type, classe, message
                        -> crée une notification pour chaque parent concerné

rappel = { id, date, type, classe, message, parents }
type   = Échéance de frais | Retard de paiement | Paiement à compléter
```

## Statistiques (comptable, admin)

```
GET  /statistiques
-> { attendu, encaisse, reste, taux,
     par_classe: [{ classe, effectif, attendu, encaisse, reste, taux }],
     par_type:   [{ type, somme, part }],
     par_statut: { valide, en_attente, echoue } }
```

## À définir plus tard (admin)

Utilisateurs, classes, paramètres (années scolaires).