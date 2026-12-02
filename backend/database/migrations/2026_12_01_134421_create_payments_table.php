<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void{
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tranche_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parent_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedInteger('montant');
            $table->string('operateur');
            $table->string('telephone');
            $table->string('reference')->unique()->nullable();
            $table->string('statut')->default('en_attente'); // en_attente, valide, echoue
            $table->timestamp('paye_le')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
