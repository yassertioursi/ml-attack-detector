import { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    icon: ReactNode;
    iconColor: 'red' | 'blue' | 'cyan' | 'purple' | 'green' | 'yellow';
}

const iconColorClasses = {
    red: 'from-red-500 to-red-700 shadow-red-500/30',
    blue: 'from-blue-500 to-blue-700 shadow-blue-500/30',
    cyan: 'from-cyan-500 to-cyan-700 shadow-cyan-500/30',
    purple: 'from-purple-500 to-purple-700 shadow-purple-500/30',
    green: 'from-green-500 to-green-700 shadow-green-500/30',
    yellow: 'from-yellow-500 to-yellow-700 shadow-yellow-500/30',
};

export function StatCard({ title, value, change, changeType = 'neutral', icon, iconColor }: StatCardProps) {
    return (
        <div className="group relative overflow-hidden rounded-2xl border border-[#1e293b] bg-gradient-to-br from-[#1a1f35] to-[#111827] p-6 transition-all duration-300 hover:border-[#334155] hover:shadow-xl hover:shadow-black/20">
            {/* Glow effect */}
            <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${iconColorClasses[iconColor]} opacity-10 blur-3xl transition-opacity group-hover:opacity-20`} />

            <div className="relative flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-400">{title}</p>
                    <p className="mt-2 text-3xl font-bold text-white">{value}</p>
                    {change && (
                        <p className={`mt-2 text-sm font-medium ${
                            changeType === 'positive' ? 'text-green-400' :
                            changeType === 'negative' ? 'text-red-400' :
                            'text-gray-400'
                        }`}>
                            {change}
                        </p>
                    )}
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${iconColorClasses[iconColor]} shadow-lg`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

interface AttackTypeBadgeProps {
    type: string;
}

const attackTypeColors: Record<string, string> = {
    sqli: 'bg-red-500/20 text-red-400 border-red-500/30',
    xss: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    cmdi: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    file_inclusion: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    benign: 'bg-green-500/20 text-green-400 border-green-500/30',
    unknown: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

export function AttackTypeBadge({ type }: AttackTypeBadgeProps) {
    const colorClass = attackTypeColors[type.toLowerCase()] || attackTypeColors.unknown;

    return (
        <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${colorClass}`}>
            {type}
        </span>
    );
}

interface ConfidenceBadgeProps {
    confidence: number;
}

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
    const percentage = Math.round(confidence * 100);
    let colorClass = 'bg-green-500/20 text-green-400';

    if (percentage >= 80) {
        colorClass = 'bg-red-500/20 text-red-400';
    } else if (percentage >= 60) {
        colorClass = 'bg-yellow-500/20 text-yellow-400';
    }

    return (
        <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
            {percentage}%
        </span>
    );
}

interface ButtonProps {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    onClick?: () => void;
    className?: string;
}

export function Button({ children, variant = 'primary', size = 'md', onClick, className = '' }: ButtonProps) {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0e1a]';

    const variantClasses = {
        primary: 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-500/25 focus:ring-red-500',
        secondary: 'bg-[#1a1f35] text-white border border-[#1e293b] hover:bg-[#252d4a] hover:border-[#334155] focus:ring-blue-500',
        ghost: 'text-gray-400 hover:text-white hover:bg-[#1a1f35] focus:ring-gray-500',
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
    };

    return (
        <button
            onClick={onClick}
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        >
            {children}
        </button>
    );
}
