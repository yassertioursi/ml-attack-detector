import { Head, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Filter,
    RefreshCw,
    Search,
    ShieldAlert,
    ShieldCheck,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { AttackTypeBadge, Button, ConfidenceBadge } from '@/components/ui/Cards';
import DashboardLayout from '@/layouts/DashboardLayout';

interface AttackLog {
    id: number;
    user_id: number | null;
    source_ip: string | null;
    endpoint: string | null;
    payload: string;
    attack_type: string;
    confidence: number;
    created_at: string;
}

interface PaginatedLogs {
    data: AttackLog[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface Props {
    logs: PaginatedLogs;
    filters: {
        type?: string;
        search?: string;
        attacks_only?: boolean;
    };
}

const attackTypes = ['all', 'sqli', 'xss', 'cmdi', 'file_inclusion', 'benign'];

export default function Logs({ logs, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState(filters.type || 'all');
    const [attacksOnly, setAttacksOnly] = useState(filters.attacks_only || false);
    const [selectedLog, setSelectedLog] = useState<AttackLog | null>(null);

    const applyFilters = () => {
        router.get('/dashboard/logs', {
            type: selectedType !== 'all' ? selectedType : undefined,
            search: search || undefined,
            attacks_only: attacksOnly || undefined,
        }, { preserveState: true });
    };

    const resetFilters = () => {
        setSearch('');
        setSelectedType('all');
        setAttacksOnly(false);
        router.get('/dashboard/logs');
    };

    const goToPage = (page: number) => {
        router.get('/dashboard/logs', {
            ...filters,
            page,
        }, { preserveState: true });
    };

    const exportCsv = () => {
        const params = new URLSearchParams();
        if (selectedType !== 'all') params.append('type', selectedType);
        if (search) params.append('search', search);
        if (attacksOnly) params.append('attacks_only', '1');

        window.location.href = `/dashboard/logs/export?${params.toString()}`;
    };

    return (
        <DashboardLayout title="Attack Logs">
            <Head title="Attack Logs" />

            <div className="space-y-6">
                {/* Filters */}
                <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6">
                    <div className="flex flex-wrap items-center gap-4">
                        {/* Search */}
                        <div className="relative flex-1 min-w-64">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search payloads..."
                                className="w-full rounded-xl border border-[#1e293b] bg-[#0a0e1a] py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            />
                        </div>

                        {/* Type Filter */}
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="rounded-xl border border-[#1e293b] bg-[#0a0e1a] px-4 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                        >
                            {attackTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type === 'all' ? 'All Types' : type.toUpperCase()}
                                </option>
                            ))}
                        </select>

                        {/* Attacks Only Toggle */}
                        <Button
                            variant={attacksOnly ? 'primary' : 'secondary'}
                            size="md"
                            onClick={() => setAttacksOnly(!attacksOnly)}
                        >
                            <ShieldAlert className="mr-2 h-4 w-4" />
                            Attacks Only
                        </Button>
                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                            <Button onClick={applyFilters} variant="primary" size="md">
                                <Filter className="mr-2 h-4 w-4" />
                                Apply
                            </Button>
                            <Button onClick={resetFilters} variant="ghost" size="md">
                                <X className="mr-2 h-4 w-4" />
                                Reset
                            </Button>
                            <Button onClick={() => router.reload()} variant="secondary" size="md">
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Refresh
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">
                        Showing <span className="font-medium text-white">{logs.data.length}</span> of{' '}
                        <span className="font-medium text-white">{logs.total}</span> logs
                    </p>
                    <Button variant="secondary" size="sm" onClick={exportCsv}>
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827]">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#1e293b] bg-[#0a0e1a]">
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    ID
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Payload
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Type
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Confidence
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Source IP
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Time
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1e293b]">
                            {logs.data.length > 0 ? (
                                logs.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        className="cursor-pointer transition-colors hover:bg-[#252d4a]"
                                    >
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-gray-300">#{log.id}</span>
                                        </td>
                                        <td className="max-w-xs px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                                                    log.attack_type === 'benign'
                                                        ? 'bg-green-500/20'
                                                        : 'bg-red-500/20'
                                                }`}>
                                                    {log.attack_type === 'benign' ? (
                                                        <ShieldCheck className="h-4 w-4 text-green-400" />
                                                    ) : (
                                                        <ShieldAlert className="h-4 w-4 text-red-400" />
                                                    )}
                                                </div>
                                                <span className="truncate font-mono text-sm text-white">
                                                    {log.payload}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <AttackTypeBadge type={log.attack_type} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <ConfidenceBadge confidence={log.confidence} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-400">
                                                {log.source_ip || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-400">
                                                {new Date(log.created_at).toLocaleString()}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        No logs found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {logs.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">
                            Page {logs.current_page} of {logs.last_page}
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => goToPage(logs.current_page - 1)}
                                className={logs.current_page === 1 ? 'opacity-50 cursor-not-allowed' : ''}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            {Array.from({ length: Math.min(5, logs.last_page) }, (_, i) => {
                                const page = i + 1;
                                return (
                                    <Button
                                        key={page}
                                        variant={page === logs.current_page ? 'primary' : 'secondary'}
                                        size="sm"
                                        onClick={() => goToPage(page)}
                                    >
                                        {page}
                                    </Button>
                                );
                            })}
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => goToPage(logs.current_page + 1)}
                                className={logs.current_page === logs.last_page ? 'opacity-50 cursor-not-allowed' : ''}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedLog && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                    onClick={() => setSelectedLog(null)}
                >
                    <div
                        className="w-full max-w-2xl rounded-2xl border border-[#1e293b] bg-[#1a1f35] p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-semibold text-white">Log Details #{selectedLog.id}</h3>
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-[#252d4a] hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-400">Payload</label>
                                <pre className="mt-2 rounded-xl bg-[#0a0e1a] p-4 font-mono text-sm text-white overflow-x-auto">
                                    {selectedLog.payload}
                                </pre>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Attack Type</label>
                                    <div className="mt-2">
                                        <AttackTypeBadge type={selectedLog.attack_type} />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Confidence</label>
                                    <div className="mt-2">
                                        <ConfidenceBadge confidence={selectedLog.confidence} />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Source IP</label>
                                    <p className="mt-2 text-white">{selectedLog.source_ip || 'Unknown'}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Endpoint</label>
                                    <p className="mt-2 text-white">{selectedLog.endpoint || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">User ID</label>
                                    <p className="mt-2 text-white">{selectedLog.user_id || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Timestamp</label>
                                    <p className="mt-2 text-white">
                                        {new Date(selectedLog.created_at).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
