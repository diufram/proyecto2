<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vista', function (Blueprint $table) {
            $table->id('vista_id');
            $table->string('pagina');
            $table->unsignedInteger('usuario_ci')->nullable();
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->foreign('usuario_ci')->references('ci')->on('usuario')->nullOnDelete();
            $table->index(['pagina', 'fecha_creacion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vista');
    }
};
