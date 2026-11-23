<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['usuario_ci', 'accion', 'ip'])]
class Bitacora extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'bitacora';

    protected $primaryKey = 'bitacora_id';

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_ci', 'ci');
    }
}
