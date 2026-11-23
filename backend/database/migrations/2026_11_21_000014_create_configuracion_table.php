<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('configuracion', function (Blueprint $table) {
            $table->id('configuracion_id');
            $table->unsignedInteger('usuario_ci')->unique();
            $table->string('tema', 20)->default('jovenes');
            $table->string('modo', 10)->default('claro');
            $table->unsignedSmallInteger('tamano_fuente')->default(100);
            $table->string('contraste', 10)->default('normal');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->foreign('usuario_ci')->references('ci')->on('usuario')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('configuracion');
    }
};
