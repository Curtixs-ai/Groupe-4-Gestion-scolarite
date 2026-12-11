# Frontend – Gestion de la scolarité (Groupe 4)

Interface web en **React** avec **Vite**. Elle communique avec l'API Laravel du dossier `../backend`.

## Prérequis

- Node.js 20.19 ou plus
- Le backend lancé sur `http://localhost:8000` (voir `../backend/README.md`)

## Installation et lancement

Depuis le dossier `frontend` :

```bash
npm install
npm run dev
```

L'application s'ouvre sur l'adresse affichée dans le terminal (`http://localhost:5173`, ou `5174` si le premier port est occupé).

Sous Windows PowerShell, si `npm` est bloqué, utiliser `npm.cmd run dev`.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Version de production |
| `npm run lint` | Vérification du code |

## Structure

```
src/
  components/   composants réutilisables (ex. Banniere, ChampCode)
  context/      AuthContext : session utilisateur
  data/         exemples.js : données d'exemple et fonction montant()
  pages/        une page par écran (Inscription, Connexion, tableaux de bord…)
  services/     appels à l'API (api.js, parents.js…)
```

## Connexion à l'API

L'adresse de l'API est définie dans `src/services/api.js` (`http://localhost:8000/api` par défaut, ou la variable `VITE_API_URL` si elle existe dans un fichier `.env`).
Le jeton de connexion est gardé dans `localStorage` et ajouté automatiquement à chaque appel.

## Connexion

- **Parent** : s'inscrire avec nom, prénom, téléphone et mot de passe, puis se connecter avec téléphone + mot de passe.
- **Personnel** : accès par `/connexion-personnel`.
  - Comptable : `comptable@edugestion.bj` / `comptable123`
  - Administrateur : `admin@edugestion.bj` / `admin123`

## Pages branchées sur l'API

| Page | Appels |
|---|---|
| `PaiementMomo.jsx` | `GET /paiements/a-payer`, `POST /paiements`, `POST /paiements/{id}/confirmer` |
| `HistoriqueTransactions.jsx` | `GET /paiements` |

Le paiement est simulé : un numéro Mobile Money qui se termine par `0` fait échouer le paiement, tous les autres le valident.
Chaque paiement crée une notification pour le parent.

`data/exemples.js` ne sert plus que pour le formatage des montants (`montant()`) et pour les pages pas encore branchées. Ne pas y ajouter de nouvelles données de test pour une page qui existe déjà côté API.

## Documentation de l'API

Les routes, les paramètres et les réponses sont décrits dans `API.md`.
Quand tu ajoutes ou modifies un appel à l'API, mets ce fichier à jour.

## Règles d'équipe

1. Une branche par partie : `prenom-sa-partie`.
2. Les appels à l'API vont dans `src/services`, pas directement dans les pages.
3. Lancer `npm run lint` avant chaque push.
