<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class CrearAdjuntoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $archivo = $this->file('archivo');

        if (! $archivo) {
            return;
        }

        if ($archivo->getSize() > 5 * 1024 * 1024) {
            throw new HttpResponseException(response()->json([
                'message' => 'El archivo no puede superar los 5 MB.',
            ], 413));
        }
    }

    public function rules(): array
    {
        return [
            'mensaje_id' => ['required', 'integer'],
            'archivo' => [
                'required',
                'file',
                'max:5120',
                'mimes:jpg,jpeg,png,webp',
            ],
        ];
    }
}
