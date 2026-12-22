<?php

return [
    'paths' => ['api/*','sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['http://localhost:4200', 'https://localhost', 'https://sos-mexico.com.mx', 'https://testsistemas.sos-mexico.com.mx'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => [
        'Accept',
        'Authorization',
        'Content-Type',
        'Origin',
        'X-API-KEY',
        'X-Moriah-Key',
        'X-Requested-With',
        'X-SOS-Client-App',
        'X-XSRF-TOKEN',
    ],
    'exposed_headers' => ['X-Refreshed-Token', 'X-Refreshed-Moriah'],
    'max_age' => 0,
    'supports_credentials' => true,
];
