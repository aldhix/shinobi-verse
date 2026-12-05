<?php

// Akun admin yang dibuat seeder. Nilai diisi lewat env, bukan di kode.
return [
    'name' => env('ADMIN_NAME', 'Admin'),
    'email' => env('ADMIN_EMAIL'),
    'password' => env('ADMIN_PASSWORD'),
];
