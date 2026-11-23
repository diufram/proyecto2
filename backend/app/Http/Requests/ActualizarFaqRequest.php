<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ActualizarFaqRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pregunta' => ['sometimes', 'required', 'string', 'min:5', 'max:200'],
            'respuesta' => ['sometimes', 'required', 'string', 'min:10', 'max:1000'],
        ];
    }
}
