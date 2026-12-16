<?php
return [
    'gateway' => env('BILLING_GATEWAY', 'fake'),
    'issuer' => [
        'ruc' => env('BILLING_ISSUER_RUC', ''),
        'name' => env('BILLING_ISSUER_NAME', ''),
        'trade' => env('BILLING_ISSUER_TRADE', ''),
        'address' => env('BILLING_ISSUER_ADDRESS', ''),
        'ubigeo' => env('BILLING_ISSUER_UBIGEO', ''),
        'department' => env('BILLING_ISSUER_DEPARTMENT', ''),
        'province' => env('BILLING_ISSUER_PROVINCE', ''),
        'district' => env('BILLING_ISSUER_DISTRICT', ''),
    ],
    'greenter' => [
        'env' => env('GREENTER_ENV', 'beta'),
        'cert_path' => env('GREENTER_CERT_PATH', ''),
        'sol_user' => env('GREENTER_SOL_USER', ''),
        'sol_password' => env('GREENTER_SOL_PASSWORD', ''),
    ],
];