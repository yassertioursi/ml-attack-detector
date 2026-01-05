<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the main dashboard
     */
    public function index(): Response
    {
        $stats = $this->getStats();
        $recentLogs = $this->getRecentLogs(10);
        $timelineData = $this->getTimelineData();
        $hourlyData = $this->getHourlyData();

        return Inertia::render('dashboard/Index', [
            'stats' => $stats,
            'recentLogs' => $recentLogs,
            'timelineData' => $timelineData,
            'hourlyData' => $hourlyData,
        ]);
    }

    /**
     * Display the attack logs page
     */
    public function logs(Request $request): Response
    {
        $query = DB::table('attack_logs')->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('type')) {
            $query->where('attack_type', $request->input('type'));
        }

        if ($request->filled('search')) {
            $query->where('payload', 'like', '%' . $request->input('search') . '%');
        }

        if ($request->boolean('attacks_only')) {
            $query->where('attack_type', '!=', 'benign');
        }

        $logs = $query->paginate(25);

        return Inertia::render('dashboard/Logs', [
            'logs' => $logs,
            'filters' => $request->only(['type', 'search', 'attacks_only']),
        ]);
    }

    /**
     * Export logs as CSV
     */
    public function exportCsv(Request $request)
    {
        $query = DB::table('attack_logs')->orderBy('created_at', 'desc');

        // Apply same filters as logs page
        if ($request->filled('type')) {
            $query->where('attack_type', $request->input('type'));
        }

        if ($request->filled('search')) {
            $query->where('payload', 'like', '%' . $request->input('search') . '%');
        }

        if ($request->boolean('attacks_only')) {
            $query->where('attack_type', '!=', 'benign');
        }

        $logs = $query->get();

        $filename = 'attack_logs_' . now()->format('Y-m-d_H-i-s') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"$filename\"",
        ];

        $callback = function () use ($logs) {
            $file = fopen('php://output', 'w');

            // CSV header
            fputcsv($file, ['ID', 'Payload', 'Attack Type', 'Confidence', 'Source IP', 'Endpoint', 'User ID', 'Created At']);

            // CSV rows
            foreach ($logs as $log) {
                fputcsv($file, [
                    $log->id,
                    $log->payload,
                    $log->attack_type,
                    round($log->confidence * 100, 2) . '%',
                    $log->source_ip ?? 'Unknown',
                    $log->endpoint ?? 'N/A',
                    $log->user_id ?? 'N/A',
                    $log->created_at,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Display the analytics page
     */
    public function analytics(): Response
    {
        $stats = $this->getStats();
        $weeklyData = $this->getWeeklyData();
        $hourlyData = $this->getHourlyData();
        $topIPs = $this->getTopIPs();
        $trends = $this->getTrends();

        return Inertia::render('dashboard/Analytics', [
            'stats' => $stats,
            'weeklyData' => $weeklyData,
            'hourlyData' => $hourlyData,
            'topIPs' => $topIPs,
            'trends' => $trends,
        ]);
    }

    /**
     * Display the live monitor page
     */
    public function monitor(): Response
    {
        $initialLogs = DB::table('attack_logs')
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        $stats = [
            'total_today' => DB::table('attack_logs')
                ->whereDate('created_at', today())
                ->count(),
            'attacks_today' => DB::table('attack_logs')
                ->whereDate('created_at', today())
                ->where('attack_type', '!=', 'benign')
                ->count(),
            'last_attack_time' => DB::table('attack_logs')
                ->where('attack_type', '!=', 'benign')
                ->orderBy('created_at', 'desc')
                ->value('created_at'),
        ];

        return Inertia::render('dashboard/Monitor', [
            'initialLogs' => $initialLogs,
            'stats' => $stats,
        ]);
    }

    /**
     * Get overall statistics
     */
    private function getStats(): array
    {
        $byType = DB::table('attack_logs')
            ->selectRaw('attack_type, COUNT(*) as count, AVG(confidence) as avg_confidence')
            ->groupBy('attack_type')
            ->get()
            ->map(fn($row) => [
                'attack_type' => $row->attack_type,
                'count' => (int) $row->count,
                'avg_confidence' => (float) $row->avg_confidence,
            ])
            ->toArray();

        $total = DB::table('attack_logs')->count();
        $attacks = DB::table('attack_logs')->where('attack_type', '!=', 'benign')->count();

        return [
            'total_logs' => $total,
            'total_attacks' => $attacks,
            'attack_rate' => $total > 0 ? round(($attacks / $total) * 100, 2) : 0,
            'by_type' => $byType,
        ];
    }

    /**
     * Get recent logs
     */
    private function getRecentLogs(int $limit = 10): array
    {
        return DB::table('attack_logs')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    /**
     * Get timeline data for the last 24 hours
     */
    private function getTimelineData(): array
    {
        $data = [];
        $now = now();

        for ($i = 23; $i >= 0; $i--) {
            $hour = $now->copy()->subHours($i);
            $hourStart = $hour->copy()->startOfHour();
            $hourEnd = $hour->copy()->endOfHour();

            $attacks = DB::table('attack_logs')
                ->whereBetween('created_at', [$hourStart, $hourEnd])
                ->where('attack_type', '!=', 'benign')
                ->count();

            $benign = DB::table('attack_logs')
                ->whereBetween('created_at', [$hourStart, $hourEnd])
                ->where('attack_type', 'benign')
                ->count();

            $data[] = [
                'time' => $hour->format('H:i'),
                'attacks' => $attacks,
                'benign' => $benign,
            ];
        }

        return $data;
    }

    /**
     * Get hourly attack distribution for today
     */
    private function getHourlyData(): array
    {
        $data = [];

        for ($h = 0; $h < 24; $h++) {
            $count = DB::table('attack_logs')
                ->whereDate('created_at', today())
                ->whereRaw('EXTRACT(HOUR FROM created_at) = ?', [$h])
                ->where('attack_type', '!=', 'benign')
                ->count();

            $data[] = [
                'hour' => sprintf('%02d:00', $h),
                'count' => $count,
            ];
        }

        return $data;
    }

    /**
     * Get weekly data for the last 7 days
     */
    private function getWeeklyData(): array
    {
        $data = [];

        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);

            $attacks = DB::table('attack_logs')
                ->whereDate('created_at', $date)
                ->where('attack_type', '!=', 'benign')
                ->count();

            $benign = DB::table('attack_logs')
                ->whereDate('created_at', $date)
                ->where('attack_type', 'benign')
                ->count();

            $data[] = [
                'day' => $date->format('D'),
                'attacks' => $attacks,
                'benign' => $benign,
            ];
        }

        return $data;
    }

    /**
     * Get top source IPs
     */
    private function getTopIPs(): array
    {
        return DB::table('attack_logs')
            ->selectRaw('source_ip as ip, COUNT(*) as count, SUM(CASE WHEN attack_type != \'benign\' THEN 1 ELSE 0 END) as attack_count')
            ->whereNotNull('source_ip')
            ->groupBy('source_ip')
            ->orderByDesc('count')
            ->limit(10)
            ->get()
            ->map(fn($row) => [
                'ip' => $row->ip,
                'count' => (int) $row->count,
                'attack_count' => (int) $row->attack_count,
            ])
            ->toArray();
    }

    /**
     * Get trend data
     */
    private function getTrends(): array
    {
        $today = DB::table('attack_logs')
            ->whereDate('created_at', today())
            ->where('attack_type', '!=', 'benign')
            ->count();

        $yesterday = DB::table('attack_logs')
            ->whereDate('created_at', today()->subDay())
            ->where('attack_type', '!=', 'benign')
            ->count();

        $changePercent = $yesterday > 0
            ? round((($today - $yesterday) / $yesterday) * 100, 1)
            : ($today > 0 ? 100 : 0);

        return [
            'attacks_today' => $today,
            'attacks_yesterday' => $yesterday,
            'change_percent' => $changePercent,
        ];
    }
}
