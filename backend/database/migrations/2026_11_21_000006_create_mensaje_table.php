<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mensaje', function (Blueprint $table) {
            $table->id('mensaje_id');
            $table->foreignId('conversacion_id')->constrained('conversacion', 'conversacion_id')->restrictOnDelete();
            $table->string('emisor', 20);
            $table->text('contenido');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->index(['conversacion_id', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mensaje');
    }
};
