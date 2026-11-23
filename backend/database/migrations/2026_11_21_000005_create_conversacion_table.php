<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversacion', function (Blueprint $table) {
            $table->id('conversacion_id');
            $table->string('token_hash', 64)->unique();
            $table->foreignId('faq_id')->nullable()->constrained('faq', 'faq_id')->restrictOnDelete();
            $table->string('estado', 20)->default('abierta');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversacion');
    }
};
