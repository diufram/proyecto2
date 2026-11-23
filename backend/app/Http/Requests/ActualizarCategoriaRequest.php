<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ActualizarCategoriaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => [
                'sometimes',
                'required',
                'string',
                'min:3',
                'max:60',
                Rule::unique('categoria', 'nombre')->ignore($this->route('categoria')),
            ],
            'descripcion' => ['sometimes', 'nullable', 'string', 'max:200'],
        ];
    }
}
