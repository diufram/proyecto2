<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sesion', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->unsignedInteger('usuario_ci')->nullable();
            $table->longText('datos');
            $table->integer('ultima_actividad')->index();

            $table->foreign('usuario_ci')->references('ci')->on('usuario')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sesion');
    }
};
