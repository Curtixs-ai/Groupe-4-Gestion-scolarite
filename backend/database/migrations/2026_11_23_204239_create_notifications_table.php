<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('notifications_parents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tuteur_id')->constrained('tuteurs')->cascadeOnDelete();
            $table->enum('type', [
                'rappel',
                'paiement_valide',
                'paiement_echoue',
                'remboursement_valide',
                'remboursement_refuse',
                'inscription_confirmee',
            ]);
            $table->string('titre');
            $table->text('message');

            // Éléments liés (tous facultatifs) pour ouvrir la bonne page depuis la notification
            $table->foreignId('inscription_id')->nullable()->constrained('inscriptions')->nullOnDelete();
            $table->foreignId('tranche_id')->nullable()->constrained('tranches')->nullOnDelete();
            $table->foreignId('paiement_id')->nullable()->constrained('paiements')->nullOnDelete();
            $table->foreignId('remboursement_id')->nullable()->constrained('remboursements')->nullOnDelete();
            $table->foreignId('rappel_id')->nullable()->constrained('rappels')->nullOnDelete();

            $table->enum('canal', ['application', 'sms'])->default('application');
            $table->enum('statut_envoi', ['en_attente', 'envoye', 'echoue'])->default('en_attente');
            $table->dateTime('envoye_le')->nullable();
            $table->dateTime('lu_le')->nullable();
            $table->timestamps();
            // Un même rappel n'est envoyé qu'une fois par tranche et par inscription
            $table->unique(['rappel_id', 'tranche_id', 'inscription_id'], 'notifications_rappel_unique');
            $table->index(['tuteur_id', 'lu_le']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications_parents');
    }
};
