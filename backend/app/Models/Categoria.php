<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nombre', 'descripcion', 'activo'])]
class Categoria extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'categoria';

    protected $primaryKey = 'categoria_id';

    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
        ];
    }
}
