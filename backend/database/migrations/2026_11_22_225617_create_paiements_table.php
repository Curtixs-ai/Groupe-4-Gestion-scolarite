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
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inscription_id')->constrained('inscriptions');
            $table->foreignId('frais_id')->constrained('frais');
            $table->foreignId('tranche_id')->nullable()->constrained('tranches');
            $table->unsignedInteger('montant');
            $table->string('mode')->default('momo');
            $table->string('numero_momo')->nullable();
            $table->string('reference_transaction')->nullable()->unique();
            $table->enum('statut', ['en_attente', 'valide', 'echoue'])->default('en_attente');
            $table->timestamp('date_paiement')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
