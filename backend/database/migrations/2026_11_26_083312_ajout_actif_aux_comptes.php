<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Compte actif ou désactivé (personnel et parents)
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'actif')) {
                $table->boolean('actif')->default(true);
            }
        });

        Schema::table('tuteurs', function (Blueprint $table) {
            if (!Schema::hasColumn('tuteurs', 'password')) {
                $table->string('password')->nullable();
            }
            if (!Schema::hasColumn('tuteurs', 'actif')) {
                $table->boolean('actif')->default(true);
            }
        });

        Schema::table('enfants', function (Blueprint $table) {
            if (!Schema::hasColumn('enfants', 'sexe')) {
                $table->enum('sexe', ['garcon', 'fille'])->nullable();
            }
        });

        Schema::table('paiements', function (Blueprint $table) {
            if (!Schema::hasColumn('paiements', 'operateur')) {
                $table->string('operateur')->nullable();
            }
        });

        Schema::table('remboursements', function (Blueprint $table) {
            if (!Schema::hasColumn('remboursements', 'motif_refus')) {
                $table->text('motif_refus')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'actif')) $table->dropColumn('actif');
        });
        Schema::table('tuteurs', function (Blueprint $table) {
            if (Schema::hasColumn('tuteurs', 'password')) $table->dropColumn('password');
            if (Schema::hasColumn('tuteurs', 'actif')) $table->dropColumn('actif');
        });
        Schema::table('enfants', function (Blueprint $table) {
            if (Schema::hasColumn('enfants', 'sexe')) $table->dropColumn('sexe');
        });
        Schema::table('paiements', function (Blueprint $table) {
            if (Schema::hasColumn('paiements', 'operateur')) $table->dropColumn('operateur');
        });
        Schema::table('remboursements', function (Blueprint $table) {
            if (Schema::hasColumn('remboursements', 'motif_refus')) $table->dropColumn('motif_refus');
        });
    }
};