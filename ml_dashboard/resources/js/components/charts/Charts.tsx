import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface AttackTimelineProps {
    data: Array<{
        time: string;
        attacks: number;
        benign: number;
    }>;
}

export function AttackTimelineChart({ data }: AttackTimelineProps) {
    return (
        <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="attackGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="benignGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                        dataKey="time"
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1a1f35',
                            border: '1px solid #1e293b',
                            borderRadius: '12px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
                        }}
                        labelStyle={{ color: '#f8fafc' }}
                        itemStyle={{ color: '#94a3b8' }}
                    />
                    <Legend
                        wrapperStyle={{ paddingTop: '20px' }}
                        formatter={(value) => <span className="text-gray-400">{value}</span>}
                    />
                    <Area
                        type="monotone"
                        dataKey="attacks"
                        stroke="#ef4444"
                        strokeWidth={2}
                        fill="url(#attackGradient)"
                        name="Attacks"
                    />
                    <Area
                        type="monotone"
                        dataKey="benign"
                        stroke="#10b981"
                        strokeWidth={2}
                        fill="url(#benignGradient)"
                        name="Benign"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

interface AttackTypesChartProps {
    data: Array<{
        name: string;
        value: number;
        color: string;
    }>;
}

export function AttackTypesPieChart({ data }: AttackTypesChartProps) {
    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1a1f35',
                            border: '1px solid #1e293b',
                            borderRadius: '12px',
                        }}
                        labelStyle={{ color: '#f8fafc' }}
                    />
                    <Legend
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                        formatter={(value) => <span className="text-gray-400 text-sm">{value}</span>}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

interface AttacksByHourProps {
    data: Array<{
        hour: string;
        count: number;
    }>;
}

export function AttacksByHourChart({ data }: AttacksByHourProps) {
    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                        dataKey="hour"
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1a1f35',
                            border: '1px solid #1e293b',
                            borderRadius: '12px',
                        }}
                        labelStyle={{ color: '#f8fafc' }}
                        cursor={{ fill: 'rgba(239, 68, 68, 0.1)' }}
                    />
                    <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} name="Attacks" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
