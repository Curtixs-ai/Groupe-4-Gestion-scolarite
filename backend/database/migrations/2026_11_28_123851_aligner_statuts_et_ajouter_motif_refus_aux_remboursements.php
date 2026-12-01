<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
       Schema::table('remboursements', function (Blueprint $table) {
             $table->enum('statut', ['demande', 'en_attente', 'valide', 'refuse'])
            ->default('demande')
            ->change();
        });

        DB::table('remboursements')
        ->where('statut', 'demande')
        ->update(['statut' => 'en_attente']);

        Schema::table('remboursements', function (Blueprint $table) {
            $table->enum('statut', ['en_attente', 'valide', 'refuse'])
            ->default('en_attente')
            ->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
       Schema::table('remboursements', function (Blueprint $table) {
        $table->enum('statut', ['demande', 'en_attente', 'valide', 'refuse'])
            ->default('en_attente')
            ->change();
        });

        DB::table('remboursements')
        ->where('statut', 'en_attente')
        ->update(['statut' => 'demande']);

        Schema::table('remboursements', function (Blueprint $table) {
            $table->enum('statut', ['demande', 'valide', 'refuse'])
            ->default('demande')
            ->change();
        });

    }
};
