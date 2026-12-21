<?php

return [
    'environment' => env('FACTURAMA_ENVIRONMENT', 'sandbox'),
    'api_user' => env('FACTURAMA_API_USER'),
    'api_password' => env('FACTURAMA_API_PASSWORD'),
    'issuers' => json_decode(env('FACTURAMA_ISSUERS', '{}'), true) ?: [],
    'base_urls' => [
        'sandbox' => 'https://apisandbox.facturama.mx',
        'production' => 'https://api.facturama.mx',
    ],
];
