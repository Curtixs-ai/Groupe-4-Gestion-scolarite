<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une notification envoyée à un parent (table notifications_parents).
 *
 * Nommée NotificationParent et non Notification pour ne pas se confondre
 * avec le système de notifications intégré à Laravel.
 */
class NotificationParent extends Model
{
    // Sans cette ligne, Laravel chercherait la table "notification_parents".
    protected $table = 'notifications_parents';

    // Colonnes qu'on a le droit de remplir avec create([...]) ou fill([...]).
    protected $fillable = [
        'tuteur_id',
        'type',
        'titre',
        'message',
        'inscription_id',
        'tranche_id',
        'paiement_id',
        'remboursement_id',
        'rappel_id',
        'canal',
        'statut_envoi',
        'envoye_le',
        'lu_le',
    ];

    protected $attributes = [
        'canal' => 'application',
        'statut_envoi' => 'en_attente',
    ];

    // Conversion automatique : ces colonnes deviennent des objets date (Carbon).
    protected $casts = [
        'envoye_le' => 'datetime',
        'lu_le' => 'datetime',
    ];

    // ---- Relations (les modèles Tuteur, Inscription... viennent des autres parties)

    public function tuteur(): BelongsTo
    {
        return $this->belongsTo(Tuteur::class);
    }

    public function inscription(): BelongsTo
    {
        return $this->belongsTo(Inscription::class);
    }

    public function tranche(): BelongsTo
    {
        return $this->belongsTo(Tranche::class);
    }

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class);
    }

    public function remboursement(): BelongsTo
    {
        return $this->belongsTo(Remboursement::class);
    }

    public function rappel(): BelongsTo
    {
        return $this->belongsTo(Rappel::class);
    }

    // ---- Filtres réutilisables : NotificationParent::nonLues()->get()

    public function scopeNonLues(Builder $query): Builder
    {
        return $query->whereNull('lu_le');
    }

    public function scopeDuTuteur(Builder $query, int $tuteurId): Builder
    {
        return $query->where('tuteur_id', $tuteurId);
    }

    // ---- Méthodes métier

    public function estLue(): bool
    {
        return $this->lu_le !== null;
    }

    public function marquerCommeLue(): void
    {
        if (! $this->estLue()) {
            $this->update(['lu_le' => now()]);
        }
    }

    /** Forme envoyée au front, telle que décrite dans frontend/API.md. */
    public function pourApi(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'titre' => $this->titre,
            'message' => $this->message,
            'date' => $this->created_at?->toIso8601String(),
            'lu' => $this->estLue(),
        ];
    }
}
