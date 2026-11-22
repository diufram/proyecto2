<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bitacora', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->nullable()->constrained('usuario')->nullOnDelete();
            $table->string('correo')->nullable();
            $table->string('accion', 20);
            $table->string('recurso')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('resultado', 20);
            $table->text('detalle')->nullable();
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->index(['recurso', 'fecha_creacion']);
            $table->index(['usuario_id', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bitacora');
    }
};
