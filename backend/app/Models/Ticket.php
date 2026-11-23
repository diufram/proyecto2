<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'conversacion_id',
    'solicitante_ci',
    'tecnico_ci',
    'categoria_id',
    'titulo',
    'descripcion',
    'estado',
    'fecha_asignacion',
    'fecha_resuelto',
])]
class Ticket extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'ticket';

    protected $primaryKey = 'ticket_id';

    protected function casts(): array
    {
        return [
            'fecha_asignacion' => 'datetime',
            'fecha_resuelto' => 'datetime',
        ];
    }

    public function conversacion(): BelongsTo
    {
        return $this->belongsTo(Conversacion::class, 'conversacion_id');
    }

    public function solicitante(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'solicitante_ci', 'ci');
    }

    public function tecnico(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'tecnico_ci', 'ci');
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }
}
