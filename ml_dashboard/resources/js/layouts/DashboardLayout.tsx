import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    ChevronLeft,
    ChevronRight,
    Home,
    Menu,
    Search,
    ShieldAlert,
    X,
} from 'lucide-react';
import { ReactNode, useState } from 'react';

interface NavItem {
    name: string;
    href: string;
    icon: ReactNode;
    current?: boolean;
}

const navigation: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: <Home className="h-5 w-5" /> },
    { name: 'Attack Logs', href: '/dashboard/logs', icon: <ShieldAlert className="h-5 w-5" /> },
    { name: 'Analytics', href: '/dashboard/analytics', icon: <BarChart3 className="h-5 w-5" /> },
    { name: 'Live Monitor', href: '/dashboard/monitor', icon: <Activity className="h-5 w-5" /> },
];

interface Props {
    children: ReactNode;
    title?: string;
}

export default function DashboardLayout({ children, title = 'Dashboard' }: Props) {
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const isCurrentPage = (href: string) => {
        if (href === '/dashboard') {
            return url === '/dashboard';
        }
        return url.startsWith(href);
    };

    const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            router.get('/dashboard/logs', { search: searchQuery.trim() });
        }
    };

    return (
        <div className="flex h-screen bg-[#0a0e1a]">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#111827] border-r border-[#1e293b] transition-all duration-300 lg:static
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                    ${sidebarCollapsed ? 'w-20' : 'w-64'}`}
            >
                {/* Logo */}
                <div className="flex h-16 items-center justify-between px-4 border-b border-[#1e293b]">
                    <Link href="/dashboard" className="flex items-center gap-3">
                        <img src="/images/logo.png" alt="ThreatLens" className="h-10 w-10 rounded-xl" />
                        {!sidebarCollapsed && (
                            <span className="text-xl font-bold text-white">
                                Threat<span className="text-red-500">Lens</span>
                            </span>
                        )}
                    </Link>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-[#1a1f35] hover:text-white lg:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 p-4">
                    {navigation.map((item) => {
                        const current = isCurrentPage(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
                                    ${current
                                        ? 'bg-gradient-to-r from-red-500/20 to-transparent text-red-400 border-l-2 border-red-500'
                                        : 'text-gray-400 hover:bg-[#1a1f35] hover:text-white'
                                    }
                                    ${sidebarCollapsed ? 'justify-center px-3' : ''}`}
                                title={sidebarCollapsed ? item.name : undefined}
                            >
                                {item.icon}
                                {!sidebarCollapsed && <span>{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Collapse button */}
                <div className="hidden border-t border-[#1e293b] p-4 lg:block">
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="flex w-full items-center justify-center rounded-xl bg-[#1a1f35] p-3 text-gray-400 hover:bg-[#252d4a] hover:text-white transition-colors"
                    >
                        {sidebarCollapsed ? (
                            <ChevronRight className="h-5 w-5" />
                        ) : (
                            <ChevronLeft className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Header */}
                <header className="flex h-16 items-center justify-between border-b border-[#1e293b] bg-[#111827] px-4 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-[#1a1f35] hover:text-white lg:hidden"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <h1 className="text-xl font-semibold text-white">{title}</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Search */}
                        <div className="hidden md:block">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={handleSearch}
                                    placeholder="Search attacks... (Enter)"
                                    className="w-64 rounded-xl border border-[#1e293b] bg-[#1a1f35] py-2 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                                />
                            </div>
                        </div>

                        {/* Status indicator */}
                        <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1.5">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                            <span className="text-xs font-medium text-green-400">System Active</span>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-auto p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
