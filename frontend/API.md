## Rappels (règles automatiques du comptable)

```
GET    /rappels         (comptable)
POST   /rappels         (comptable)  libelle, jours_decalage, canal, message, actif
PUT    /rappels/{id}    (comptable)
DELETE /rappels/{id}    (comptable)

rappel = { id, libelle, jours_decalage, canal, message, actif }
canal  = application | sms
```

`jours_decalage` est relatif à la date limite de la tranche : `-7` = 7 jours avant, `0` = le jour même, `3` = 3 jours après.
Le message accepte les variables `{enfant}`, `{montant}` et `{date_limite}`.
Le serveur applique les règles actives et crée une notification pour chaque parent concerné (un même rappel n'est envoyé qu'une fois par tranche et par inscription).