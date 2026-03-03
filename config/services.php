<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'touchpay' => [
        'base_url' => env('TOUCHPAY_BASE_URL', 'https://apidist.gutouch.net'),
        'agency' => env('TOUCHPAY_AGENCY'),
        'login_api' => env('TOUCHPAY_LOGIN_API'),
        'password_api' => env('TOUCHPAY_PASSWORD_API'),
        'partner_id' => env('TOUCHPAY_PARTNER_ID'),
        'auth_user' => env('TOUCHPAY_AUTH_USER'),
        'auth_pass' => env('TOUCHPAY_AUTH_PASS'),
    ],

];
