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
        Schema::create('frais', function (Blueprint $table) {
            $table->id();
            $table->foreignId('annee_scolaire_id')->constrained('annees_scolaires');
            $table->foreignId('cycle_id')->constrained('cycles');
            $table->enum('type', ['inscription', 'scolarite', 'general']);
            $table->string('libelle');
            $table->enum('statut_eleve', ['nouveau', 'ancien', 'tous'])->default('tous');
            $table->unsignedInteger('montant');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('frais');
    }
};
