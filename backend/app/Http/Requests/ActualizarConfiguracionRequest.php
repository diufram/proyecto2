<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ActualizarConfiguracionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tema' => ['required', Rule::in(['ninos', 'jovenes', 'adultos'])],
            'modo' => ['required', Rule::in(['claro', 'oscuro'])],
            'contraste' => ['required', Rule::in(['normal', 'alto'])],
            'tamano_fuente' => ['required', 'integer', 'between:90,150'],
        ];
    }
}
