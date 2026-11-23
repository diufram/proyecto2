<?php

namespace App\Http\Requests;

use App\Http\Responses\Respuesta;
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
            throw new HttpResponseException(
                Respuesta::fallo(
                    ['archivo' => ['El archivo no puede superar los 5 MB.']],
                    413
                )
            );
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

    public function messages(): array
    {
        return [
            'mensaje_id.required' => 'Falta el mensaje al que pertenece el archivo.',
            'mensaje_id.integer' => 'El mensaje indicado no es válido.',
            'archivo.required' => 'Selecciona un archivo.',
            'archivo.file' => 'El archivo no se pudo subir.',
            'archivo.max' => 'El archivo no puede superar los 5 MB.',
            'archivo.mimes' => 'Solo se permiten imágenes JPG, PNG o WEBP.',
            'archivo.uploaded' => 'No se pudo subir el archivo. Verifica el tamaño e inténtalo de nuevo.',
        ];
    }
}
