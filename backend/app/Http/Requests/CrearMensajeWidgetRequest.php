<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CrearMensajeWidgetRequest extends FormRequest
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

        if ($this->has('token')) {
            $this->merge([
                'token' => trim((string) $this->input('token')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'contenido' => ['required', 'string', 'min:1', 'max:1000'],
            'conversacion_id' => ['nullable', 'integer', 'min:1'],
            'token' => ['required_with:conversacion_id', 'string', 'max:64'],
        ];
    }
}
