<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bitacora', function (Blueprint $table) {
            $table->id('bitacora_id');
            $table->unsignedInteger('usuario_ci');
            $table->string('accion', 20);
            $table->string('ip', 45)->nullable();
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->foreign('usuario_ci')->references('ci')->on('usuario')->cascadeOnDelete();
            $table->index(['usuario_ci', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bitacora');
    }
};
