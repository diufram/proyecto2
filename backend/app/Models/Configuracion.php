<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['usuario_ci', 'tema', 'modo', 'contraste', 'tamano_fuente'])]
class Configuracion extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'configuracion';

    protected $primaryKey = 'configuracion_id';

    protected function casts(): array
    {
        return [
            'tamano_fuente' => 'integer',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_ci', 'ci');
    }
}
