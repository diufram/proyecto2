<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFaqRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pregunta' => ['required', 'string', 'min:5', 'max:200'],
            'respuesta' => ['required', 'string', 'min:10', 'max:1000'],
        ];
    }
}
