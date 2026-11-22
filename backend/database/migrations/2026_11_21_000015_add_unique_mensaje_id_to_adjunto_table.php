<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adjunto', function (Blueprint $table) {
            $table->unique('mensaje_id');
        });
    }

    public function down(): void
    {
        Schema::table('adjunto', function (Blueprint $table) {
            $table->dropUnique(['mensaje_id']);
        });
    }
};
