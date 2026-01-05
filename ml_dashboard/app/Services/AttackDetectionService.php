<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AttackDetectionService
{
    /**
     * Analyze a payload using the ML API
     *
     * @param string $payload The payload to analyze
     * @return array{type: string, confidence: float}
     */
    public static function analyze(string $payload): array
    {
        $mlApiUrl = env('ML_API_URL', 'http://ml-api:5000/predict');

        try {
            $response = Http::timeout(10)->post($mlApiUrl, [
                'payload' => $payload
            ]);

            if ($response->ok()) {
                return $response->json();
            }

            Log::warning('ML API returned non-OK response', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);
        } catch (\Exception $e) {
            Log::error('ML API request failed', [
                'error' => $e->getMessage()
            ]);
        }

        return [
            'type' => 'unknown',
            'confidence' => 0.0
        ];
    }
}
