<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CrearTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'conversacion_id' => ['required', 'integer'],
            'token' => ['required', 'string', 'max:64'],
            'categoria_id' => [
                'required',
                'integer',
                Rule::exists('categoria', 'categoria_id')->where(
                    fn ($consulta) => $consulta->where('activo', true)
                ),
            ],
            'titulo' => ['required', 'string', 'min:5', 'max:150'],
            'descripcion' => ['required', 'string', 'min:10', 'max:2000'],
        ];
    }
}
