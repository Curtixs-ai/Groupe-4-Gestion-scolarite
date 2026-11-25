# Routes de l'API attendues par le front-end
```
POST /api/register
  Envoie : nom, telephone, code
  Répond : token, user

POST /api/login
  Envoie : telephone, code
  Répond : token, user

POST /api/logout
  Déconnecte l'utilisateur

user = { id, nom, telephone, role }
role = parent, comptable ou admin

```