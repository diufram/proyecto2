<?php

namespace App\Http\Requests\Concerns;

trait NormalizaCorreo
{
    protected function prepareForValidation(): void
    {
        if (! $this->has('correo')) {
            return;
        }

        $this->merge([
            'correo' => mb_strtolower(trim((string) $this->input('correo'))),
        ]);
    }
}
