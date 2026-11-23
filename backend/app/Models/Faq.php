<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['pregunta', 'respuesta', 'activo'])]
class Faq extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'faq';

    protected $primaryKey = 'faq_id';

    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
        ];
    }
}
