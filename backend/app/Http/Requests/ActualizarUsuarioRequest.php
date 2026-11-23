<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\NormalizaCorreo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ActualizarUsuarioRequest extends FormRequest
{
    use NormalizaCorreo;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'min:2', 'max:50'],
            'apellido' => ['required', 'string', 'min:2', 'max:50'],
            'correo' => [
                'required',
                'string',
                'email',
                'max:100',
                Rule::unique('usuario', 'correo')->ignore($this->route('usuario')),
            ],
            'rol_id' => ['required', 'integer', 'exists:rol,rol_id'],
        ];
    }
}
