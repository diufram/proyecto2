<?php

return [

    'confirmed' => 'La confirmación de :attribute no coincide.',
    'date_format' => 'El campo :attribute no corresponde al formato :format.',
    'after_or_equal' => 'El campo :attribute debe ser una fecha posterior o igual a :date.',
    'email' => 'El campo :attribute debe ser un correo válido.',
    'exists' => 'El valor seleccionado en :attribute no es válido.',
    'file' => 'El campo :attribute debe ser un archivo.',
    'mimes' => 'El campo :attribute debe ser un archivo de tipo: :values.',
    'uploaded' => 'No se pudo subir el archivo. Puede superar el límite del servidor.',
    'in' => 'El valor seleccionado en :attribute no es válido.',
    'integer' => 'El campo :attribute debe ser un número entero.',
    'required' => 'El campo :attribute es obligatorio.',
    'required_with' => 'El campo :attribute es obligatorio cuando :values está presente.',
    'string' => 'El campo :attribute debe ser texto.',
    'unique' => 'El valor del campo :attribute ya está registrado.',

    'max' => [
        'array' => 'El campo :attribute no debe tener más de :max elementos.',
        'file' => 'El archivo :attribute no debe pesar más de :max kilobytes.',
        'numeric' => 'El campo :attribute no debe ser mayor que :max.',
        'string' => 'El campo :attribute no debe tener más de :max caracteres.',
    ],

    'min' => [
        'array' => 'El campo :attribute debe tener al menos :min elementos.',
        'file' => 'El archivo :attribute debe pesar al menos :min kilobytes.',
        'numeric' => 'El campo :attribute debe ser al menos :min.',
        'string' => 'El campo :attribute debe tener al menos :min caracteres.',
    ],

    'attributes' => [
        'nombre' => 'nombre',
        'apellido' => 'apellido',
        'archivo' => 'archivo',
        'contenido' => 'contenido',
        'correo' => 'correo',
        'mensaje_id' => 'mensaje',
        'contrasenia' => 'contraseña',
        'rol' => 'rol',
        'rol_id' => 'rol',
        'desde' => 'desde',
        'hasta' => 'hasta',
    ],

];
