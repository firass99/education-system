<?php

/*
| French validation messages (rules used by this API, plus the common ones).
*/
return [
    'accepted'   => 'Le champ :attribute doit être accepté.',
    'boolean'    => 'Le champ :attribute doit être vrai ou faux.',
    'confirmed'  => 'La confirmation du champ :attribute ne correspond pas.',
    'date'       => 'Le champ :attribute doit être une date valide.',
    'before'     => 'Le champ :attribute doit être une date antérieure au :date.',
    'after'      => 'Le champ :attribute doit être une date postérieure au :date.',
    'email'      => 'Le champ :attribute doit être une adresse e-mail valide.',
    'exists'     => 'La valeur sélectionnée pour :attribute est invalide.',
    'in'         => 'La valeur sélectionnée pour :attribute est invalide.',
    'integer'    => 'Le champ :attribute doit être un nombre entier.',
    'numeric'    => 'Le champ :attribute doit être un nombre.',
    'required'   => 'Le champ :attribute est obligatoire.',
    'string'     => 'Le champ :attribute doit être une chaîne de caractères.',
    'unique'     => 'La valeur du champ :attribute est déjà utilisée.',
    'max' => [
        'numeric' => 'Le champ :attribute ne peut pas dépasser :max.',
        'string'  => 'Le champ :attribute ne peut pas dépasser :max caractères.',
        'file'    => 'Le fichier :attribute ne peut pas dépasser :max kilo-octets.',
        'array'   => 'Le champ :attribute ne peut pas contenir plus de :max éléments.',
    ],
    'min' => [
        'numeric' => 'Le champ :attribute doit être au moins :min.',
        'string'  => 'Le champ :attribute doit contenir au moins :min caractères.',
        'file'    => 'Le fichier :attribute doit faire au moins :min kilo-octets.',
        'array'   => 'Le champ :attribute doit contenir au moins :min éléments.',
    ],
    'between' => [
        'numeric' => 'Le champ :attribute doit être compris entre :min et :max.',
        'string'  => 'Le champ :attribute doit contenir entre :min et :max caractères.',
    ],

    'custom' => [],

    'attributes' => [
        'name'                  => 'nom',
        'email'                 => 'adresse e-mail',
        'password'              => 'mot de passe',
        'password_confirmation' => 'confirmation du mot de passe',
        'role'                  => 'rôle',
        'role_id'               => 'rôle',
        'parent_id'             => 'parent',
        'phone'                 => 'téléphone',
        'address'               => 'adresse',
        'date_of_birth'         => 'date de naissance',
        'title'                 => 'titre',
        'description'           => 'description',
        'category_id'           => 'catégorie',
        'instructor_id'         => 'enseignant',
        'level'                 => 'niveau',
        'price'                 => 'prix',
        'duration_hours'        => 'durée',
        'max_students'          => "nombre maximum d'élèves",
        'image'                 => 'image',
        'is_published'          => 'publié',
        'is_active'             => 'actif',
        'course_id'             => 'cours',
        'student_id'            => 'élève',
        'progress'              => 'progression',
        'grade'                 => 'note',
        'status'                => 'statut',
    ],
];
