import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Clock,
    ShieldAlert,
    ShieldCheck,
    TrendingUp,
    Zap,
} from 'lucide-react';
import { AttackTypeBadge, ConfidenceBadge, StatCard } from '@/components/ui/Cards';
import { AttacksByHourChart, AttackTimelineChart, AttackTypesPieChart } from '@/components/charts/Charts';
import DashboardLayout from '@/layouts/DashboardLayout';

interface AttackLog {
    id: number;
    payload: string;
    attack_type: string;
    confidence: number;
    source_ip: string | null;
    created_at: string;
}

interface Stats {
    total_logs: number;
    total_attacks: number;
    attack_rate: number;
    by_type: Array<{
        attack_type: string;
        count: number;
        avg_confidence: number;
    }>;
}

interface Props {
    stats: Stats;
    recentLogs: AttackLog[];
    timelineData: Array<{ time: string; attacks: number; benign: number }>;
    hourlyData: Array<{ hour: string; count: number }>;
}

const attackTypeColors: Record<string, string> = {
    sqli: '#ef4444',
    xss: '#8b5cf6',
    cmdi: '#f97316',
    file_inclusion: '#eab308',
    benign: '#10b981',
};

export default function Dashboard({ stats, recentLogs, timelineData, hourlyData }: Props) {
    const pieData = stats.by_type
        .filter((t) => t.attack_type !== 'benign')
        .map((t) => ({
            name: t.attack_type.toUpperCase(),
            value: t.count,
            color: attackTypeColors[t.attack_type] || '#64748b',
        }));

    return (
        <DashboardLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total Requests"
                        value={stats.total_logs.toLocaleString()}
                        change="+12% from last week"
                        changeType="neutral"
                        icon={<Zap className="h-6 w-6 text-white" />}
                        iconColor="blue"
                    />
                    <StatCard
                        title="Attacks Detected"
                        value={stats.total_attacks.toLocaleString()}
                        change={stats.total_attacks > 0 ? '+5 today' : 'No attacks'}
                        changeType={stats.total_attacks > 0 ? 'negative' : 'positive'}
                        icon={<ShieldAlert className="h-6 w-6 text-white" />}
                        iconColor="red"
                    />
                    <StatCard
                        title="Attack Rate"
                        value={`${stats.attack_rate}%`}
                        change={stats.attack_rate > 10 ? 'High risk' : 'Normal'}
                        changeType={stats.attack_rate > 10 ? 'negative' : 'positive'}
                        icon={<TrendingUp className="h-6 w-6 text-white" />}
                        iconColor="yellow"
                    />
                    <StatCard
                        title="Blocked"
                        value={stats.total_attacks.toLocaleString()}
                        change="100% blocked"
                        changeType="positive"
                        icon={<ShieldCheck className="h-6 w-6 text-white" />}
                        iconColor="green"
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Timeline Chart */}
                    <div className="lg:col-span-2 rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-white">Attack Timeline</h3>
                                <p className="text-sm text-gray-400">Requests over the last 24 hours</p>
                            </div>
                            <div className="flex items-center gap-2 rounded-lg bg-[#0a0e1a] px-3 py-1.5">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-400">24h</span>
                            </div>
                        </div>
                        <AttackTimelineChart data={timelineData} />
                    </div>

                    {/* Pie Chart */}
                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-white">Attack Types</h3>
                            <p className="text-sm text-gray-400">Distribution by category</p>
                        </div>
                        {pieData.length > 0 ? (
                            <AttackTypesPieChart data={pieData} />
                        ) : (
                            <div className="flex h-72 items-center justify-center">
                                <p className="text-gray-500">No attack data yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Recent Attacks */}
                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-white">Recent Attacks</h3>
                                <p className="text-sm text-gray-400">Latest detected threats</p>
                            </div>
                            <a
                                href="/dashboard/logs"
                                className="text-sm font-medium text-red-400 hover:text-red-300"
                            >
                                View all →
                            </a>
                        </div>
                        <div className="space-y-4">
                            {recentLogs.length > 0 ? (
                                recentLogs.slice(0, 5).map((log) => (
                                    <div
                                        key={log.id}
                                        className="flex items-center justify-between rounded-xl bg-[#0a0e1a] p-4 transition-colors hover:bg-[#111827]"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                                log.attack_type === 'benign'
                                                    ? 'bg-green-500/20'
                                                    : 'bg-red-500/20'
                                            }`}>
                                                {log.attack_type === 'benign' ? (
                                                    <ShieldCheck className="h-5 w-5 text-green-400" />
                                                ) : (
                                                    <AlertTriangle className="h-5 w-5 text-red-400" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="max-w-xs truncate font-mono text-sm text-white">
                                                    {log.payload}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {log.source_ip || 'Unknown IP'} • {new Date(log.created_at).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <AttackTypeBadge type={log.attack_type} />
                                            <ConfidenceBadge confidence={log.confidence} />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex h-40 items-center justify-center">
                                    <p className="text-gray-500">No logs yet. Send some requests!</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Hourly Distribution */}
                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-white">Attacks by Hour</h3>
                            <p className="text-sm text-gray-400">Today's hourly distribution</p>
                        </div>
                        <AttacksByHourChart data={hourlyData} />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
