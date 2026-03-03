<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TouchPayService
{
    private const SUCCESS_CODES = ['0', '00', 'SUCCESS', 'SUCCES', 'COMPLETED', 'PAID', 'SUCCESSFUL'];
    private const FAILURE_CODES = ['FAILED', 'FAIL', 'ERROR', 'KO', 'CANCELLED', 'CANCELED', 'EXPIRED', 'REJECTED'];
    private const PENDING_CODES = ['PENDING', 'PROCESSING', 'INITIATED', 'IN_PROGRESS', 'WAITING'];

    public function initiatePayment(array $payload): array
    {
        $baseUrl = rtrim((string) config('services.touchpay.base_url', 'https://apidist.gutouch.net'), '/');
        $agency = (string) config('services.touchpay.agency');
        $loginApi = (string) config('services.touchpay.login_api');
        $passwordApi = (string) config('services.touchpay.password_api');
        $authUser = (string) config('services.touchpay.auth_user');
        $authPass = (string) config('services.touchpay.auth_pass');

        $url = sprintf(
            '%s/apidist/sec/touchpayapi/%s/transaction?loginAgent=%s&passwordAgent=%s',
            $baseUrl,
            $agency,
            urlencode($loginApi),
            urlencode($passwordApi)
        );

        try {
            $response = Http::withOptions([
                'auth' => [$authUser, $authPass, 'digest'],
                'timeout' => 30,
            ])->acceptJson()->put($url, $payload);

            $data = $this->decodeResponse($response->body());

            return [
                'ok' => $response->successful(),
                'status_code' => $response->status(),
                'data' => $data,
                'raw' => $response->body(),
            ];
        } catch (\Throwable $e) {
            Log::error('TouchPay initiatePayment exception', [
                'message' => $e->getMessage(),
            ]);

            return [
                'ok' => false,
                'status_code' => 0,
                'data' => ['message' => $e->getMessage()],
                'raw' => null,
            ];
        }
    }

    public function checkStatus(string $partnerTransactionId): array
    {
        $baseUrl = rtrim((string) config('services.touchpay.base_url', 'https://apidist.gutouch.net'), '/');
        $agency = (string) config('services.touchpay.agency');
        $loginApi = (string) config('services.touchpay.login_api');
        $passwordApi = (string) config('services.touchpay.password_api');
        $partnerId = (string) config('services.touchpay.partner_id');
        $authUser = (string) config('services.touchpay.auth_user');
        $authPass = (string) config('services.touchpay.auth_pass');

        $url = sprintf('%s/apidist/sec/%s/check_status', $baseUrl, $agency);

        try {
            $response = Http::withBasicAuth($authUser, $authPass)
                ->acceptJson()
                ->timeout(30)
                ->post($url, [
                    'partner_id' => $partnerId,
                    'partner_transaction_id' => $partnerTransactionId,
                    'login_api' => $loginApi,
                    'password_api' => $passwordApi,
                ]);

            $data = $this->decodeResponse($response->body());

            return [
                'ok' => $response->successful(),
                'status_code' => $response->status(),
                'data' => $data,
                'raw' => $response->body(),
            ];
        } catch (\Throwable $e) {
            Log::error('TouchPay checkStatus exception', [
                'message' => $e->getMessage(),
                'partner_transaction_id' => $partnerTransactionId,
            ]);

            return [
                'ok' => false,
                'status_code' => 0,
                'data' => ['message' => $e->getMessage()],
                'raw' => null,
            ];
        }
    }

    public function normalizeStatus(array $payload): string
    {
        $candidates = [
            data_get($payload, 'status'),
            data_get($payload, 'state'),
            data_get($payload, 'payment_status'),
            data_get($payload, 'paymentStatus'),
            data_get($payload, 'transaction_status'),
            data_get($payload, 'transactionStatus'),
            data_get($payload, 'responsecode'),
            data_get($payload, 'response_code'),
            data_get($payload, 'code'),
            data_get($payload, 'data.status'),
            data_get($payload, 'data.state'),
            data_get($payload, 'data.code'),
            data_get($payload, 'result.status'),
            data_get($payload, 'result.code'),
        ];

        foreach ($candidates as $value) {
            if ($value === null || $value === '') {
                continue;
            }

            $normalized = strtoupper((string) $value);

            if (in_array($normalized, self::SUCCESS_CODES, true)) {
                return 'completed';
            }

            if (in_array($normalized, self::FAILURE_CODES, true)) {
                return 'failed';
            }

            if (in_array($normalized, self::PENDING_CODES, true)) {
                return 'pending';
            }
        }

        return 'pending';
    }

    public function extractPartnerTransactionId(array $payload): ?string
    {
        $candidate = data_get($payload, 'partner_transaction_id')
            ?? data_get($payload, 'idFromClient')
            ?? data_get($payload, 'transaction_id')
            ?? data_get($payload, 'data.partner_transaction_id')
            ?? data_get($payload, 'data.idFromClient')
            ?? data_get($payload, 'result.partner_transaction_id');

        return $candidate ? (string) $candidate : null;
    }

    public function extractProviderReference(array $payload): ?string
    {
        $candidate = data_get($payload, 'transaction_id')
            ?? data_get($payload, 'provider_transaction_id')
            ?? data_get($payload, 'txnid')
            ?? data_get($payload, 'data.transaction_id')
            ?? data_get($payload, 'data.provider_transaction_id')
            ?? data_get($payload, 'result.transaction_id');

        return $candidate ? (string) $candidate : null;
    }

    private function decodeResponse(?string $body): array
    {
        if (!$body) {
            return [];
        }

        $decoded = json_decode($body, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return $decoded;
        }

        return ['raw' => $body];
    }
}
