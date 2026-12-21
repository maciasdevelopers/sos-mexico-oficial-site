<?php

return [
    'rp_id' => env('RELOJ_WEBAUTHN_RP_ID', ''),
    'rp_name' => env('RELOJ_WEBAUTHN_RP_NAME', 'Reloj Checador'),
    'origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('RELOJ_WEBAUTHN_ORIGINS', ''))
    ))),
    'challenge_ttl_seconds' => (int) env('RELOJ_WEBAUTHN_CHALLENGE_TTL', 180),
];
