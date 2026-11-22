<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asignacion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->constrained('usuario')->restrictOnDelete();
            $table->foreignId('ticket_id')->constrained('ticket')->restrictOnDelete();
            $table->string('estado', 20)->default('activa');
            $table->timestamp('fecha_creacion')->nullable();
            $table->timestamp('fecha_actualizacion')->nullable();

            $table->index(['usuario_id', 'estado']);
        });

        // Un solo técnico activo por ticket. SQLite y PostgreSQL soportan
        // índices únicos parciales; en otros motores se valida en transacción.
        if (in_array(DB::connection()->getDriverName(), ['sqlite', 'pgsql'], true)) {
            DB::statement(
                "CREATE UNIQUE INDEX asignacion_ticket_activa_unique
                 ON asignacion (ticket_id)
                 WHERE estado = 'activa'"
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('asignacion');
    }
};
