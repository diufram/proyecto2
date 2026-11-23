<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\NormalizaCorreo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegistroSolicitanteRequest extends FormRequest
{
    use NormalizaCorreo;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ci' => ['required', 'integer', 'digits_between:1,9', 'unique:usuario,ci'],
            'nombre' => ['required', 'string', 'min:2', 'max:50'],
            'apellido' => ['required', 'string', 'min:2', 'max:50'],
            'correo' => ['required', 'string', 'email', 'max:100', 'unique:usuario,correo'],
            'rol' => ['required', 'string', Rule::in(['Docente', 'Estudiante'])],
            'contrasenia' => ['required', 'string', 'min:8', 'max:72', 'confirmed'],
        ];
    }
}
