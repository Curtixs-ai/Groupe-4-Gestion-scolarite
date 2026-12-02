<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotificationParent;
use App\Models\Tuteur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Page « Mes notifications » du parent (partie 7).
 *
 * Toutes ces routes passent par auth:sanctum : $request->user() est le compte
 * qui a envoyé le jeton. On vérifie en plus que c'est bien un parent (Tuteur),
 * et chaque requête est limitée à SES notifications.
 */
class NotificationController extends Controller
{
    /** GET /api/notifications : les notifications du parent, les plus récentes d'abord. */
    public function index(Request $request): JsonResponse
    {
        $tuteur = $this->parentConnecte($request);

        $notifications = NotificationParent::duTuteur($tuteur->id)
            ->latest()       // ORDER BY created_at DESC
            ->limit(100)
            ->get()
            ->map(fn (NotificationParent $n) => $n->pourApi());

        return response()->json($notifications);
    }

    /** GET /api/notifications/non-lues : le chiffre de la pastille sur la cloche. */
    public function compteurNonLues(Request $request): JsonResponse
    {
        $tuteur = $this->parentConnecte($request);

        return response()->json([
            'non_lues' => NotificationParent::duTuteur($tuteur->id)->nonLues()->count(),
        ]);
    }

    /** POST /api/notifications/{id}/lue : marque une notification comme lue. */
    public function marquerLue(Request $request, int $id): JsonResponse
    {
        $tuteur = $this->parentConnecte($request);

        // Chercher parmi SES notifications : un parent ne peut pas toucher celles d'un autre (404).
        $notification = NotificationParent::duTuteur($tuteur->id)->findOrFail($id);
        $notification->marquerCommeLue();

        return response()->json($notification->pourApi());
    }

    /** POST /api/notifications/lues : marque toutes ses notifications comme lues. */
    public function toutMarquerLues(Request $request): JsonResponse
    {
        $tuteur = $this->parentConnecte($request);

        // Une seule requête UPDATE, au lieu d'une par notification.
        $nombre = NotificationParent::duTuteur($tuteur->id)
            ->nonLues()
            ->update(['lu_le' => now()]);

        return response()->json(['marquees' => $nombre]);
    }

    /** Le compte connecté, s'il s'agit d'un parent. Sinon : 403. */
    private function parentConnecte(Request $request): Tuteur
    {
        $utilisateur = $request->user();

        abort_unless($utilisateur instanceof Tuteur, 403, 'Cette page est réservée aux parents.');

        return $utilisateur;
    }
}
