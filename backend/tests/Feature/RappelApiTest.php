<?php

namespace Tests\Feature;

use App\Models\NotificationParent;
use App\Models\Rappel;
use App\Models\Tuteur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Partie 7 : API des règles de rappel du comptable. */
class RappelApiTest extends TestCase
{
    use RefreshDatabase;

    private function connecter(string $role): User
    {
        $user = User::forceCreate([
            'name' => ucfirst($role), 'email' => "$role@test.bj", 'password' => 'secret123', 'role' => $role,
        ]);
        Sanctum::actingAs($user);

        return $user;
    }

    private function regle(array $valeurs = []): Rappel
    {
        return Rappel::create([
            'libelle' => 'Rappel J-7',
            'jours_decalage' => -7,
            'message' => 'Il reste {montant} pour {enfant}.',
            ...$valeurs,
        ]);
    }

    public function test_sans_connexion_401(): void
    {
        $this->getJson('/api/rappels')->assertUnauthorized();
    }

    public function test_un_parent_ou_l_administrateur_recoit_403(): void
    {
        Sanctum::actingAs(Tuteur::create(['nom' => 'Houngbo', 'prenom' => 'Marc', 'telephone' => '0197111111']));
        $this->getJson('/api/rappels')->assertForbidden();

        $this->connecter('administrateur');
        $this->getJson('/api/rappels')->assertForbidden();
    }

    public function test_le_comptable_voit_ses_regles_avec_la_description(): void
    {
        $this->connecter('comptable');
        $this->regle(['libelle' => 'Retard', 'jours_decalage' => 3]);
        $this->regle();

        $this->getJson('/api/rappels')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.libelle', 'Rappel J-7') // -7 avant 3
            ->assertJsonPath('0.description', '7 jour(s) avant la date limite')
            ->assertJsonPath('1.description', '3 jour(s) après la date limite')
            ->assertJsonStructure([['id', 'libelle', 'jours_decalage', 'description', 'canal', 'message', 'actif', 'envois']]);
    }

    public function test_creer_une_regle(): void
    {
        $this->connecter('comptable');

        $this->postJson('/api/rappels', [
            'libelle' => 'Le jour J',
            'jours_decalage' => 0,
            'canal' => 'application',
            'message' => 'Dernier jour pour payer {montant}.',
        ])
            ->assertCreated()
            ->assertJsonPath('canal', 'application')
            ->assertJsonPath('actif', true)
            ->assertJsonPath('description', 'le jour de la date limite');

        $this->assertDatabaseHas('rappels', ['libelle' => 'Le jour J', 'jours_decalage' => 0]);
    }

    public function test_creation_refusee_si_champs_invalides(): void
    {
        $this->connecter('comptable');

        $this->postJson('/api/rappels', ['jours_decalage' => 365, 'canal' => 'whatsapp'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['libelle', 'message', 'jours_decalage', 'canal']);
    }

    public function test_modifier_et_desactiver_une_regle(): void
    {
        $this->connecter('comptable');
        $regle = $this->regle();

        $this->putJson("/api/rappels/{$regle->id}", ['libelle' => 'Rappel une semaine avant'])
            ->assertOk()
            ->assertJsonPath('libelle', 'Rappel une semaine avant')
            ->assertJsonPath('jours_decalage', -7);

        $this->putJson("/api/rappels/{$regle->id}", ['actif' => false])
            ->assertOk()
            ->assertJsonPath('actif', false);
    }

    public function test_supprimer_une_regle_garde_les_notifications_deja_envoyees(): void
    {
        $this->connecter('comptable');
        $regle = $this->regle();
        $tuteur = Tuteur::create(['nom' => 'Houngbo', 'prenom' => 'Marc', 'telephone' => '0197111111']);
        NotificationParent::create([
            'tuteur_id' => $tuteur->id, 'type' => 'rappel', 'titre' => 'Rappel J-7', 'message' => 'Test', 'rappel_id' => $regle->id,
        ]);

        $this->deleteJson("/api/rappels/{$regle->id}")->assertNoContent();

        $this->assertDatabaseMissing('rappels', ['id' => $regle->id]);
        $this->assertSame(1, NotificationParent::count());
        $this->assertNull(NotificationParent::first()->rappel_id);
    }

    public function test_regle_inconnue_404(): void
    {
        $this->connecter('comptable');

        $this->putJson('/api/rappels/999', ['actif' => false])->assertNotFound();
        $this->deleteJson('/api/rappels/999')->assertNotFound();
    }

    public function test_envoyer_maintenant_renvoie_le_bilan(): void
    {
        $this->connecter('comptable');

        $this->postJson('/api/rappels/envoyer')
            ->assertOk()
            ->assertExactJson(['envoyes' => 0, 'deja_envoyes' => 0]);
    }
}
