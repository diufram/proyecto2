<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('preferencia_usuario', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->unique()->constrained('usuario')->cascadeOnDelete();
            $table->string('tema', 20)->default('jovenes');
            $table->string('modo', 10)->default('auto');
            $table->unsignedSmallInteger('tamano_fuente')->default(100);
            $table->string('contraste', 10)->default('normal');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preferencia_usuario');
    }
};
