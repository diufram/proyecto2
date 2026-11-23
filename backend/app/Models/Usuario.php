<?php

namespace App\Models;

use Database\Factories\UsuarioFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['ci', 'rol_id', 'nombre', 'apellido', 'correo', 'contrasenia', 'activo'])]
#[Hidden(['contrasenia'])]
class Usuario extends Authenticatable
{
    /** @use HasFactory<UsuarioFactory> */
    use HasFactory, Notifiable;

    public const CREATED_AT = 'fecha_creacion';

    public const UPDATED_AT = 'fecha_actualizacion';

    protected $table = 'usuario';

    protected $primaryKey = 'ci';

    public $incrementing = false;

    protected $keyType = 'int';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
            'contrasenia' => 'hashed',
        ];
    }

    public function rol(): BelongsTo
    {
        return $this->belongsTo(Rol::class, 'rol_id');
    }

    public function configuracion(): HasOne
    {
        return $this->hasOne(Configuracion::class, 'usuario_ci', 'ci');
    }

    public function ticketsSolicitados(): HasMany
    {
        return $this->hasMany(Ticket::class, 'solicitante_ci', 'ci');
    }

    public function ticketsAtendidos(): HasMany
    {
        return $this->hasMany(Ticket::class, 'tecnico_ci', 'ci');
    }

    public function bitacoras(): HasMany
    {
        return $this->hasMany(Bitacora::class, 'usuario_ci', 'ci');
    }

    public function vistas(): HasMany
    {
        return $this->hasMany(Vista::class, 'usuario_ci', 'ci');
    }

    public function getAuthPassword(): string
    {
        return $this->contrasenia;
    }

    public function getEmailForPasswordReset(): string
    {
        return $this->correo;
    }
}
