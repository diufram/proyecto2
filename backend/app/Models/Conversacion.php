<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['token', 'faq_id', 'estado'])]
class Conversacion extends Model
{
    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'conversacion';

    public function faq(): BelongsTo
    {
        return $this->belongsTo(Faq::class);
    }

    public function mensajes(): HasMany
    {
        return $this->hasMany(Mensaje::class)->orderBy('id');
    }

    public function primerMensaje(): HasOne
    {
        return $this->hasOne(Mensaje::class)->oldestOfMany();
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class);
    }
}
