<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CrearMensajeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('contenido')) {
            $this->merge([
                'contenido' => trim((string) $this->input('contenido')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'contenido' => ['required', 'string', 'min:1', 'max:1000'],
        ];
    }
}
