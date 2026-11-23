<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['pagina', 'usuario_ci'])]
class Vista extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'vista';

    protected $primaryKey = 'vista_id';

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_ci', 'ci');
    }
}
