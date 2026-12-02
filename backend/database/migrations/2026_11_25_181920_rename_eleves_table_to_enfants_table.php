<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('eleves', 'enfants');

        Schema::table('inscriptions', function (Blueprint $table) {
            $table->renameColumn('eleve_id', 'enfant_id');
        });
    }

    public function down(): void
    {
        Schema::table('inscriptions', function (Blueprint $table) {
            $table->renameColumn('enfant_id', 'eleve_id');
        });

        Schema::rename('enfants', 'eleves');
    }
};