<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notificacion', function (Blueprint $table) {
            $table->id('notificacion_id');
            $table->foreignId('ticket_id')->constrained('ticket', 'ticket_id')->restrictOnDelete();
            $table->string('titulo', 150);
            $table->text('contenido');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notificacion');
    }
};
