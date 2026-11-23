<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('adjunto', function (Blueprint $table) {
            $table->id('adjunto_id');
            $table->foreignId('mensaje_id')->unique()->constrained('mensaje', 'mensaje_id')->cascadeOnDelete();
            $table->string('nombre_original');
            $table->string('ruta');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('adjunto');
    }
};
