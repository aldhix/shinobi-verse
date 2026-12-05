<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shinobis', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->foreignId('village_id')->constrained()->restrictOnDelete();
            $table->foreignId('clan_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('rank_id')->constrained()->restrictOnDelete();
            $table->string('signature_jutsu', 150)->nullable();
            $table->text('bio')->nullable();
            $table->string('photo_path')->nullable();
            $table->timestamps();
        });

        Schema::create('element_shinobi', function (Blueprint $table) {
            $table->foreignId('shinobi_id')->constrained()->cascadeOnDelete();
            $table->foreignId('element_id')->constrained()->restrictOnDelete();
            $table->primary(['shinobi_id', 'element_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('element_shinobi');
        Schema::dropIfExists('shinobis');
    }
};
