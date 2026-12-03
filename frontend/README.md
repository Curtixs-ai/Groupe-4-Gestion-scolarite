# Frontend – Gestion de la scolarité (Groupe 4)

Interface web en **React** avec **Vite**. Elle communique avec l'API Laravel du dossier `../backend`.

## Prérequis

- Node.js 18 ou plus
- Le backend lancé sur `http://localhost:8000`

## Installation et lancement

Depuis le dossier `frontend` :

```bash
npm install
npm run dev
```

L'application s'ouvre sur l'adresse affichée dans le terminal (en général `http://localhost:5173`).

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Version de production |
| `npm run lint` | Vérification du code |

## Structure

```
src/
  components/   composants réutilisables (ex. ChampCode)
  context/      AuthContext : session utilisateur
  pages/        une page par écran (Inscription, Connexion, tableaux de bord…)
  services/     appels à l'API (api.js, parents.js…)
```

L'adresse de l'API est définie dans `src/services/api.js`.

## Connexion

- **Parent** : s'inscrire avec nom, prénom, téléphone et mot de passe, puis se connecter avec téléphone + mot de passe.
- **Personnel** : accès par `/connexion-personnel`. Ces comptes sont **simulés** côté frontend dans `AuthContext.jsx` (comptable, administrateur) en attendant la partie 1.

## Documentation de l'API

Les routes, les paramètres et les réponses sont décrits dans `API.md`.
Quand tu ajoutes ou modifies un appel à l'API, mets ce fichier à jour.

## Règles d'équipe

1. Une branche par partie : `prenom-sa-partie`.
2. Les appels à l'API vont dans `src/services`, pas directement dans les pages.
3. Lancer `npm run lint` avant chaque push.
