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
        Schema::create('rappels', function (Blueprint $table) {
                $table->id();
                $table->string('libelle');
                // Décalage par rapport à tranches.date_limite :
                // négatif = avant l'échéance (-7 = 7 jours avant), 0 = le jour même, positif = après l'échéance
                $table->integer('jours_decalage');
                $table->enum('canal', ['application', 'sms'])->default('sms');
                // Modèle de message. Variables possibles : {enfant}, {montant}, {date_limite}
                $table->text('message');
                $table->boolean('actif')->default(true);
                $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rappels');
    }
};
