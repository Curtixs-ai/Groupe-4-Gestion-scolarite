<?php

namespace Tests\Feature;

use App\Models\NotificationParent;
use App\Models\Tuteur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * API « Mes notifications » du parent (partie 7).
 * Lancer : php artisan test --filter=NotificationApiTest
 */
class NotificationApiTest extends TestCase
{
    // Chaque test part d'une base vide (migrations rejouées en mémoire).
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Tant que les parties 1 et 2 ne sont pas fusionnées, ces classes n'existent pas.
        if (! class_exists(Tuteur::class) || ! class_exists(Sanctum::class)) {
            $this->markTestSkipped('Nécessite le modèle Tuteur (partie 2) et Sanctum (partie 1).');
        }
    }

    private function creerParent(string $telephone): Tuteur
    {
        return Tuteur::create(['nom' => 'Test', 'prenom' => 'Parent', 'telephone' => $telephone]);
    }

    private function creerNotification(Tuteur $tuteur, array $attributs = []): NotificationParent
    {
        return NotificationParent::create([
            'tuteur_id' => $tuteur->id,
            'type' => 'paiement_valide',
            'titre' => 'Paiement validé',
            'message' => 'Votre paiement a été validé.',
            ...$attributs,
        ]);
    }

    public function test_sans_jeton_la_route_est_refusee(): void
    {
        $this->getJson('/api/notifications')->assertUnauthorized();
    }

    public function test_le_parent_voit_seulement_ses_notifications_au_bon_format(): void
    {
        $moi = $this->creerParent('0100000001');
        $autre = $this->creerParent('0100000002');
        $this->creerNotification($moi);
        $this->creerNotification($autre);

        Sanctum::actingAs($moi); // simule « connecté avec le jeton de ce parent »

        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonStructure([['id', 'type', 'titre', 'message', 'date', 'lu']])
            ->assertJsonPath('0.lu', false);
    }

    public function test_le_compteur_ne_compte_que_les_non_lues(): void
    {
        $moi = $this->creerParent('0100000001');
        $this->creerNotification($moi);
        $this->creerNotification($moi);
        $this->creerNotification($moi, ['lu_le' => now()]);

        Sanctum::actingAs($moi);

        $this->getJson('/api/notifications/non-lues')->assertOk()->assertExactJson(['non_lues' => 2]);
    }

    public function test_marquer_une_notification_comme_lue(): void
    {
        $moi = $this->creerParent('0100000001');
        $notification = $this->creerNotification($moi);

        Sanctum::actingAs($moi);

        $this->postJson("/api/notifications/{$notification->id}/lue")
            ->assertOk()
            ->assertJsonPath('lu', true);

        $this->assertNotNull($notification->fresh()->lu_le);
    }

    public function test_un_parent_ne_peut_pas_toucher_la_notification_d_un_autre(): void
    {
        $moi = $this->creerParent('0100000001');
        $autre = $this->creerParent('0100000002');
        $notificationDeLAutre = $this->creerNotification($autre);

        Sanctum::actingAs($moi);

        $this->postJson("/api/notifications/{$notificationDeLAutre->id}/lue")->assertNotFound();
        $this->assertNull($notificationDeLAutre->fresh()->lu_le);
    }

    public function test_tout_marquer_comme_lu(): void
    {
        $moi = $this->creerParent('0100000001');
        $autre = $this->creerParent('0100000002');
        $this->creerNotification($moi);
        $this->creerNotification($moi);
        $notificationDeLAutre = $this->creerNotification($autre);

        Sanctum::actingAs($moi);

        $this->postJson('/api/notifications/lues')->assertOk()->assertExactJson(['marquees' => 2]);
        $this->assertSame(0, NotificationParent::duTuteur($moi->id)->nonLues()->count());
        $this->assertNull($notificationDeLAutre->fresh()->lu_le); // celles des autres ne bougent pas
    }
}
