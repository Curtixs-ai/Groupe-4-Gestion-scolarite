<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rappel;
use App\Services\RappelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/**
 * Partie 7 : les règles de rappel du comptable (page « Gestion des rappels »).
 * Toutes les routes sont réservées au comptable.
 */
class RappelController extends Controller
{
    // GET /api/rappels : toutes les règles, les plus proches de la date limite d'abord.
    public function index(Request $request): JsonResponse
    {
        $this->comptableConnecte($request);

        $rappels = Rappel::withCount('notifications')->orderBy('jours_decalage')->get();

        return response()->json($rappels->map(fn (Rappel $r) => $this->pourApi($r)));
    }

    // POST /api/rappels : nouvelle règle.
    public function store(Request $request): JsonResponse
    {
        $this->comptableConnecte($request);

        $rappel = Rappel::create($this->valider($request));

        return response()->json($this->pourApi($rappel), 201);
    }

    // PUT /api/rappels/{id} : modifier une règle (ou seulement l'activer / la désactiver).
    public function update(Request $request, int $id): JsonResponse
    {
        $this->comptableConnecte($request);

        $rappel = Rappel::findOrFail($id);
        $rappel->update($this->valider($request, modification: true));

        return response()->json($this->pourApi($rappel->loadCount('notifications')));
    }

    // DELETE /api/rappels/{id} : les notifications déjà envoyées restent chez les parents.
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->comptableConnecte($request);

        Rappel::findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    // POST /api/rappels/envoyer : lancer tout de suite les rappels du jour,
    // sans attendre la tâche de 8 h. Sans risque : pas de doublon.
    public function envoyerMaintenant(Request $request, RappelService $rappels): JsonResponse
    {
        $this->comptableConnecte($request);

        return response()->json($rappels->envoyerPour(Carbon::today()));
    }

    // ------------------------------------------------------------------

    private function valider(Request $request, bool $modification = false): array
    {
        // En modification, chaque champ est facultatif : on peut n'envoyer que { actif: false }.
        $requis = $modification ? 'sometimes' : 'required';

        return $request->validate([
            'libelle' => [$requis, 'string', 'max:100'],
            'jours_decalage' => [$requis, 'integer', 'between:-60,60'],
            'canal' => ['sometimes', 'in:application,sms'],
            'message' => [$requis, 'string', 'max:500'],
            'actif' => ['sometimes', 'boolean'],
        ], [
            'jours_decalage.between' => 'Le décalage doit être compris entre 60 jours avant et 60 jours après la date limite.',
        ]);
    }

    private function pourApi(Rappel $rappel): array
    {
        return [
            'id' => $rappel->id,
            'libelle' => $rappel->libelle,
            'jours_decalage' => $rappel->jours_decalage,
            'description' => $rappel->descriptionDecalage(),
            'canal' => $rappel->canal,
            'message' => $rappel->message,
            'actif' => $rappel->actif,
            'envois' => $rappel->notifications_count ?? 0,
        ];
    }

    /** Même contrôle que les parties 4 et 6 : un compte du personnel avec le rôle comptable. */
    private function comptableConnecte(Request $request): void
    {
        $utilisateur = $request->user();

        abort_unless(
            $utilisateur->getTable() === 'users' && $utilisateur->role === 'comptable',
            403,
            'Cette page est réservée au comptable.'
        );
    }
}
