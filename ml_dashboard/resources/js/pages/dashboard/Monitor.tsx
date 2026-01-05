import { Head, router } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    Bell,
    Circle,
    Pause,
    Play,
    ShieldAlert,
    ShieldCheck,
    Volume2,
    VolumeX,
    Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AttackTypeBadge, Button, ConfidenceBadge } from '@/components/ui/Cards';
import DashboardLayout from '@/layouts/DashboardLayout';

interface AttackLog {
    id: number;
    payload: string;
    attack_type: string;
    confidence: number;
    source_ip: string | null;
    created_at: string;
}

interface Props {
    initialLogs: AttackLog[];
    stats: {
        total_today: number;
        attacks_today: number;
        last_attack_time: string | null;
    };
}

export default function Monitor({ initialLogs, stats }: Props) {
    const [logs, setLogs] = useState<AttackLog[]>(initialLogs);
    const [isLive, setIsLive] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(false);
    const [showOnlyAttacks, setShowOnlyAttacks] = useState(false);
    const [lastLogId, setLastLogId] = useState<number>(initialLogs[0]?.id || 0);

    // Create audio for alert sound
    const playAlertSound = () => {
        if (!soundEnabled) return;

        // Create a beep sound using Web Audio API
        const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800; // Hz
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    };

    // Poll for new logs every 3 seconds
    useEffect(() => {
        if (!isLive) return;

        const interval = setInterval(() => {
            router.reload({ only: ['initialLogs', 'stats'] });
        }, 3000);

        return () => clearInterval(interval);
    }, [isLive]);

    // Update logs when new data comes in
    useEffect(() => {
        if (initialLogs.length > 0 && initialLogs[0].id > lastLogId) {
            // Check if there's a new attack
            const newLogs = initialLogs.filter(log => log.id > lastLogId);
            const hasNewAttack = newLogs.some(log => log.attack_type !== 'benign');

            if (hasNewAttack && soundEnabled) {
                playAlertSound();
            }

            setLastLogId(initialLogs[0].id);
        }
        setLogs(initialLogs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialLogs, soundEnabled]);

    const filteredLogs = showOnlyAttacks
        ? logs.filter((log) => log.attack_type !== 'benign')
        : logs;

    const getTimeSince = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        return `${Math.floor(seconds / 3600)}h ago`;
    };

    return (
        <DashboardLayout title="Live Monitor">
            <Head title="Live Monitor" />

            <div className="space-y-6">
                {/* Control Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-4">
                    <div className="flex items-center gap-4">
                        {/* Live Status */}
                        <div className={`flex items-center gap-2 rounded-full px-4 py-2 ${
                            isLive ? 'bg-green-500/20' : 'bg-gray-500/20'
                        }`}>
                            <Circle className={`h-3 w-3 ${isLive ? 'animate-pulse fill-green-500 text-green-500' : 'fill-gray-500 text-gray-500'}`} />
                            <span className={`text-sm font-medium ${isLive ? 'text-green-400' : 'text-gray-400'}`}>
                                {isLive ? 'LIVE' : 'PAUSED'}
                            </span>
                        </div>

                        {/* Stats */}
                        <div className="hidden items-center gap-6 sm:flex">
                            <div className="flex items-center gap-2">
                                <Zap className="h-4 w-4 text-blue-400" />
                                <span className="text-sm text-gray-400">
                                    Today: <span className="font-medium text-white">{stats.total_today}</span>
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="h-4 w-4 text-red-400" />
                                <span className="text-sm text-gray-400">
                                    Attacks: <span className="font-medium text-red-400">{stats.attacks_today}</span>
                                </span>
                            </div>
                            {stats.last_attack_time && (
                                <div className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-yellow-400" />
                                    <span className="text-sm text-gray-400">
                                        Last attack: <span className="font-medium text-white">{getTimeSince(stats.last_attack_time)}</span>
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Attacks Only Toggle */}
                        <Button
                            variant={showOnlyAttacks ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setShowOnlyAttacks(!showOnlyAttacks)}
                        >
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            Attacks Only
                        </Button>

                        {/* Sound Toggle */}
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSoundEnabled(!soundEnabled)}
                        >
                            {soundEnabled ? (
                                <Volume2 className="h-4 w-4" />
                            ) : (
                                <VolumeX className="h-4 w-4" />
                            )}
                        </Button>

                        {/* Play/Pause */}
                        <Button
                            variant={isLive ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() => setIsLive(!isLive)}
                        >
                            {isLive ? (
                                <>
                                    <Pause className="mr-2 h-4 w-4" />
                                    Pause
                                </>
                            ) : (
                                <>
                                    <Play className="mr-2 h-4 w-4" />
                                    Resume
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Live Feed */}
                <div className="rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] overflow-hidden">
                    <div className="border-b border-[#1e293b] bg-[#0a0e1a] px-6 py-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">Live Request Feed</h3>
                            <span className="text-sm text-gray-400">
                                Showing {filteredLogs.length} requests
                            </span>
                        </div>
                    </div>

                    <div className="max-h-[600px] overflow-y-auto">
                        {filteredLogs.length > 0 ? (
                            <div className="divide-y divide-[#1e293b]">
                                {filteredLogs.map((log, index) => (
                                    <div
                                        key={log.id}
                                        className={`flex items-center gap-4 px-6 py-4 transition-all duration-300 hover:bg-[#252d4a] ${
                                            index === 0 && isLive ? 'animate-pulse bg-[#1a1f35]' : ''
                                        }`}
                                    >
                                        {/* Icon */}
                                        <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${
                                            log.attack_type === 'benign'
                                                ? 'bg-green-500/20'
                                                : 'bg-red-500/20'
                                        }`}>
                                            {log.attack_type === 'benign' ? (
                                                <ShieldCheck className="h-6 w-6 text-green-400" />
                                            ) : (
                                                <ShieldAlert className="h-6 w-6 text-red-400" />
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-medium text-gray-500">
                                                    #{log.id}
                                                </span>
                                                <AttackTypeBadge type={log.attack_type} />
                                                <ConfidenceBadge confidence={log.confidence} />
                                            </div>
                                            <p className="mt-1 truncate font-mono text-sm text-white">
                                                {log.payload}
                                            </p>
                                            <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
                                                <span>{log.source_ip || 'Unknown IP'}</span>
                                                <span>•</span>
                                                <span>{getTimeSince(log.created_at)}</span>
                                            </div>
                                        </div>

                                        {/* Timestamp */}
                                        <div className="hidden flex-shrink-0 text-right sm:block">
                                            <p className="text-sm text-gray-400">
                                                {new Date(log.created_at).toLocaleTimeString()}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(log.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex h-64 flex-col items-center justify-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1e293b]">
                                    <Activity className="h-8 w-8 text-gray-500" />
                                </div>
                                <p className="text-gray-500">Waiting for requests...</p>
                                <p className="text-sm text-gray-600">
                                    Send a request to <code className="rounded bg-[#1e293b] px-2 py-0.5">POST /api/logs</code>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
