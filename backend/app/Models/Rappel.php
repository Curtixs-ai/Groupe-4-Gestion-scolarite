<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Une règle de rappel définie par le comptable.
 *
 * jours_decalage est compté par rapport à la date limite d'une tranche :
 * -7 = 7 jours avant, 0 = le jour même, 3 = 3 jours après.
 */
class Rappel extends Model
{
    // Le nom de table "rappels" est deviné tout seul par Laravel : rien à préciser.

    protected $fillable = [
        'libelle',
        'jours_decalage',
        'canal',
        'message',
        'actif',
    ];

    // Valeurs par défaut côté PHP. La base a les mêmes défauts, mais sans ceci
    // l'objet tout juste créé aurait actif = null tant qu'on ne le recharge pas.
    protected $attributes = [
        'actif' => true,
        'canal' => 'sms',
    ];

    protected $casts = [
        'jours_decalage' => 'integer',
        'actif' => 'boolean',
    ];

    // Toutes les notifications déjà envoyées par cette règle.
    public function notifications(): HasMany
    {
        return $this->hasMany(NotificationParent::class);
    }

    // Rappel::actifs()->get() : seulement les règles activées.
    public function scopeActifs(Builder $query): Builder
    {
        return $query->where('actif', true);
    }

    /**
     * Remplace les variables du modèle de message.
     * Exemple : ['enfant' => 'Koffi', 'montant' => '25 000 FCFA']
     * transforme "{enfant} doit {montant}" en "Koffi doit 25 000 FCFA".
     */
    public function remplirMessage(array $valeurs): string
    {
        $message = $this->message;

        foreach ($valeurs as $cle => $valeur) {
            $message = str_replace('{' . $cle . '}', (string) $valeur, $message);
        }

        return $message;
    }

    // Texte lisible du décalage, pratique pour l'affichage côté comptable.
    public function descriptionDecalage(): string
    {
        $jours = abs($this->jours_decalage);

        return match (true) {
            $this->jours_decalage < 0 => "{$jours} jour(s) avant la date limite",
            $this->jours_decalage > 0 => "{$jours} jour(s) après la date limite",
            default => 'le jour de la date limite',
        };
    }
}
