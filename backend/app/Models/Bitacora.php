<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['usuario_id', 'correo', 'accion', 'recurso', 'ip', 'resultado', 'detalle'])]
class Bitacora extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'bitacora';

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
