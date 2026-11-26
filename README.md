# Groupe 4 : Gestion de la scolarité

**Projet 2 : Module de gestion de la scolarité** de la plateforme **EduGestion**.

Application web permettant aux parents de payer par Mobile Money les frais d'inscription et de scolarité de leurs enfants par tranches, et au personnel (comptable, administrateur) de suivre les paiements, les remboursements et les statistiques.

## Infos sur le groupe

**Nom du groupe :** Groupe 4

### Membres du groupe

- IDRISSOU Hachmir
- KOTODJA Princilia Staliste Mahoussi
- EGBO Mahounan Hermann
- CAKPO Curtis
- FADONOUGBO God Win Akouegnon Real
- AMOUSSOUGA Ruben Monge
- SOSSOU Théodote M.K
- METOHIN Martus Iréné Sènilon
- TCHANVOEDOU Guigo Igor
- da-MATHA SANT'ANNA Gaël Ignacio

### Examinateurs

| Matière | Examinateur |
| --- | --- |
| React | AZIGUITA Augustin |
| PHP | KOUELO ALLADASSI Lénoumi Bel-Mira |
| Laravel | LOKOSSOU John Elie |
| API | ABDOULAYE Nydal |

## Démo

▶️ [Voir la vidéo de démonstration](COLLER-LE-LIEN-ICI)

## Technologies

- React (Vite)
- PHP (Laravel)
- API REST
- SQLite

## Lancer le projet

**Front-end**

```bash
cd frontend
npm install
npm run dev
```

**Back-end**

```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

**Comptes de test :** `admin@edugestion.bj` / `admin123` et `comptable@edugestion.bj` / `comptable123`. Un parent s'inscrit depuis la page « Créer un compte ».

Le contrat entre le front-end et le back-end est décrit dans [`frontend/API.md`](frontend/API.md).
