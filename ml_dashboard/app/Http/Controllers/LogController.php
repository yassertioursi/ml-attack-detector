<?php

namespace App\Http\Controllers;

use App\Services\AttackDetectionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class LogController extends Controller
{
    /**
     * Store a new log entry and analyze it for attacks
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'payload' => 'required|string|max:10000',
            'user_id' => 'nullable|integer',
            'source_ip' => 'nullable|ip',
            'endpoint' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $payload = $request->input('payload');
        $result = AttackDetectionService::analyze($payload);

        // If confidence is below threshold, treat as benign (reduces false positives)
        $confidenceThreshold = 0.5;
        $attackType = $result['type'];
        $isAttack = $attackType !== 'benign' && $result['confidence'] >= $confidenceThreshold;

        if (!$isAttack && $attackType !== 'benign') {
            $attackType = 'benign'; // Override low-confidence attack predictions
        }

        $logId = DB::table('attack_logs')->insertGetId([
            'user_id' => $request->input('user_id'),
            'source_ip' => $request->input('source_ip', $request->ip()),
            'endpoint' => $request->input('endpoint'),
            'payload' => $payload,
            'attack_type' => $attackType,
            'confidence' => $result['confidence'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'id' => $logId,
            'type' => $attackType,
            'confidence' => $result['confidence'],
            'is_attack' => $isAttack,
        ]);
    }

    /**
     * Get all attack logs with optional filtering
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('attack_logs')->orderBy('created_at', 'desc');

        if ($request->has('type')) {
            $query->where('attack_type', $request->input('type'));
        }

        if ($request->has('min_confidence')) {
            $query->where('confidence', '>=', $request->input('min_confidence'));
        }

        if ($request->has('attacks_only') && $request->boolean('attacks_only')) {
            $query->where('attack_type', '!=', 'benign');
        }

        $logs = $query->paginate($request->input('per_page', 50));

        return response()->json($logs);
    }

    /**
     * Get attack statistics
     *
     * @return JsonResponse
     */
    public function stats(): JsonResponse
    {
        $stats = DB::table('attack_logs')
            ->selectRaw('attack_type, COUNT(*) as count, AVG(confidence) as avg_confidence')
            ->groupBy('attack_type')
            ->get();

        $total = DB::table('attack_logs')->count();
        $attacks = DB::table('attack_logs')->where('attack_type', '!=', 'benign')->count();

        return response()->json([
            'total_logs' => $total,
            'total_attacks' => $attacks,
            'attack_rate' => $total > 0 ? round(($attacks / $total) * 100, 2) : 0,
            'by_type' => $stats,
        ]);
    }
}
