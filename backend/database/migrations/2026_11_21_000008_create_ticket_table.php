<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversacion_id')->unique()->constrained('conversacion')->restrictOnDelete();
            $table->foreignId('solicitante_id')->constrained('usuario')->restrictOnDelete();
            $table->foreignId('categoria_id')->constrained('categoria')->restrictOnDelete();
            $table->string('asunto', 150);
            $table->text('descripcion');
            $table->string('estado', 20)->default('nuevo');
            $table->timestamp('fecha_resuelto')->nullable();
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->index(['estado', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket');
    }
};
