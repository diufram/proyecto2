<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket', function (Blueprint $table) {
            $table->id('ticket_id');
            $table->foreignId('conversacion_id')->unique()->constrained('conversacion', 'conversacion_id')->restrictOnDelete();
            $table->unsignedInteger('solicitante_ci');
            $table->unsignedInteger('tecnico_ci')->nullable();
            $table->foreignId('categoria_id')->constrained('categoria', 'categoria_id')->restrictOnDelete();
            $table->string('titulo', 150);
            $table->text('descripcion');
            $table->string('estado', 20)->default('nuevo');
            $table->timestamp('fecha_asignacion')->nullable();
            $table->timestamp('fecha_resuelto')->nullable();
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->foreign('solicitante_ci')->references('ci')->on('usuario')->restrictOnDelete();
            $table->foreign('tecnico_ci')->references('ci')->on('usuario')->nullOnDelete();
            $table->index(['estado', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket');
    }
};
