import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    Calendar,
    Globe,
    Shield,
    Target,
    TrendingUp,
} from 'lucide-react';
import { AttacksByHourChart, AttackTimelineChart, AttackTypesPieChart } from '@/components/charts/Charts';
import { StatCard } from '@/components/ui/Cards';
import DashboardLayout from '@/layouts/DashboardLayout';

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
    weeklyData: Array<{ day: string; attacks: number; benign: number }>;
    hourlyData: Array<{ hour: string; count: number }>;
    topIPs: Array<{ ip: string; count: number; attack_count: number }>;
    trends: {
        attacks_today: number;
        attacks_yesterday: number;
        change_percent: number;
    };
}

const attackTypeColors: Record<string, string> = {
    sqli: '#ef4444',
    xss: '#8b5cf6',
    cmdi: '#f97316',
    file_inclusion: '#eab308',
    benign: '#10b981',
};

export default function Analytics({ stats, weeklyData, hourlyData, topIPs, trends }: Props) {
    const pieData = stats.by_type.map((t) => ({
        name: t.attack_type.toUpperCase(),
        value: t.count,
        color: attackTypeColors[t.attack_type] || '#64748b',
    }));

    const attacksOnlyPie = pieData.filter((p) => p.name !== 'BENIGN');

    return (
        <DashboardLayout title="Analytics">
            <Head title="Analytics" />

            <div className="space-y-8">
                {/* Top Stats */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Today's Attacks"
                        value={trends.attacks_today}
                        change={
                            trends.change_percent > 0
                                ? `+${trends.change_percent}% vs yesterday`
                                : `${trends.change_percent}% vs yesterday`
                        }
                        changeType={trends.change_percent > 0 ? 'negative' : 'positive'}
                        icon={<AlertTriangle className="h-6 w-6 text-white" />}
                        iconColor="red"
                    />
                    <StatCard
                        title="Avg Confidence"
                        value={`${Math.round(
                            stats.by_type.reduce((acc, t) => acc + t.avg_confidence * t.count, 0) /
                            Math.max(stats.total_logs, 1) * 100
                        )}%`}
                        change="Detection accuracy"
                        changeType="neutral"
                        icon={<Target className="h-6 w-6 text-white" />}
                        iconColor="cyan"
                    />
                    <StatCard
                        title="Unique IPs"
                        value={topIPs.length}
                        change="Sources tracked"
                        changeType="neutral"
                        icon={<Globe className="h-6 w-6 text-white" />}
                        iconColor="blue"
                    />
                    <StatCard
                        title="Threat Level"
                        value={stats.attack_rate > 20 ? 'High' : stats.attack_rate > 10 ? 'Medium' : 'Low'}
                        change={`${stats.attack_rate}% attack rate`}
                        changeType={stats.attack_rate > 20 ? 'negative' : stats.attack_rate > 10 ? 'neutral' : 'positive'}
                        icon={<Shield className="h-6 w-6 text-white" />}
                        iconColor={stats.attack_rate > 20 ? 'red' : stats.attack_rate > 10 ? 'yellow' : 'green'}
                    />
                </div>

                {/* Weekly Trend + Attack Distribution */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-white">Weekly Trend</h3>
                                <p className="text-sm text-gray-400">Attack activity over the last 7 days</p>
                            </div>
                            <div className="flex items-center gap-2 rounded-lg bg-[#0a0e1a] px-3 py-1.5">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-400">7 days</span>
                            </div>
                        </div>
                        <AttackTimelineChart data={weeklyData.map(d => ({ time: d.day, attacks: d.attacks, benign: d.benign }))} />
                    </div>

                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-white">Attack Distribution</h3>
                            <p className="text-sm text-gray-400">By attack type</p>
                        </div>
                        {attacksOnlyPie.length > 0 ? (
                            <AttackTypesPieChart data={attacksOnlyPie} />
                        ) : (
                            <div className="flex h-72 items-center justify-center">
                                <p className="text-gray-500">No attack data</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Hourly Heatmap + Top IPs */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-white">Peak Hours</h3>
                            <p className="text-sm text-gray-400">When attacks occur most frequently</p>
                        </div>
                        <AttacksByHourChart data={hourlyData} />
                    </div>

                    <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-white">Top Source IPs</h3>
                            <p className="text-sm text-gray-400">Most active request sources</p>
                        </div>
                        <div className="space-y-3">
                            {topIPs.length > 0 ? (
                                topIPs.slice(0, 8).map((ip, index) => (
                                    <div
                                        key={ip.ip}
                                        className="flex items-center justify-between rounded-xl bg-[#0a0e1a] p-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a1f35] text-sm font-bold text-gray-400">
                                                {index + 1}
                                            </span>
                                            <div>
                                                <p className="font-mono text-sm text-white">{ip.ip}</p>
                                                <p className="text-xs text-gray-500">
                                                    {ip.count} requests • {ip.attack_count} attacks
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {ip.attack_count > 0 ? (
                                                <span className="rounded-lg bg-red-500/20 px-2 py-1 text-xs font-medium text-red-400">
                                                    {Math.round((ip.attack_count / ip.count) * 100)}% malicious
                                                </span>
                                            ) : (
                                                <span className="rounded-lg bg-green-500/20 px-2 py-1 text-xs font-medium text-green-400">
                                                    Clean
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex h-40 items-center justify-center">
                                    <p className="text-gray-500">No IP data yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Attack Type Breakdown */}
                <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-white">Attack Type Breakdown</h3>
                        <p className="text-sm text-gray-400">Detailed statistics by category</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {stats.by_type.map((type) => {
                            const percentage = stats.total_logs > 0
                                ? Math.round((type.count / stats.total_logs) * 100)
                                : 0;
                            const color = attackTypeColors[type.attack_type] || '#64748b';

                            return (
                                <div
                                    key={type.attack_type}
                                    className="rounded-xl border border-[#1e293b] bg-[#0a0e1a] p-4"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span
                                            className="text-sm font-semibold uppercase"
                                            style={{ color }}
                                        >
                                            {type.attack_type}
                                        </span>
                                        <span className="text-xs text-gray-500">{percentage}%</span>
                                    </div>
                                    <p className="text-2xl font-bold text-white">{type.count}</p>
                                    <div className="mt-3 h-1.5 rounded-full bg-[#1e293b]">
                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: color,
                                            }}
                                        />
                                    </div>
                                    <p className="mt-2 text-xs text-gray-500">
                                        Avg confidence: {Math.round(type.avg_confidence * 100)}%
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
