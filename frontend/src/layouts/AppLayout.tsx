import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  Zap,
  Newspaper,
  ShieldCheck,
  CalendarDays,
  Bot,
  History,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navigationSections: NavSection[] = [
  {
    title: 'INVESTIGATE',
    items: [
      { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
      { name: 'New Investigation', href: '/app/investigate', icon: PlusCircle },
      { name: 'Quick Scan', href: '/app/quick-scan', icon: Zap },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { name: 'Media Intelligence', href: '/app/media', icon: Newspaper },
      { name: 'Source Intelligence', href: '/app/source', icon: ShieldCheck },
      { name: 'Event Timeline', href: '/app/timeline', icon: CalendarDays },
      { name: 'AI Copilot', href: '/app/copilot', icon: Bot },
    ],
  },
  {
    title: 'WORKSPACE',
    items: [
      { name: 'History', href: '/app/history', icon: History },
      { name: 'Analytics', href: '/app/analytics', icon: BarChart3 },
      { name: 'Settings', href: '/app/settings', icon: Settings },
    ],
  },
];

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Determine current page title
  const getCurrentPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/app/dashboard')) return 'Investigation Dashboard';
    if (path.includes('/app/investigate')) return 'New Investigation';
    if (path.includes('/app/quick-scan')) return 'Quick Claim Scan';
    if (path.includes('/app/investigations/')) return 'Investigation Dossier';
    if (path.includes('/app/media')) return 'Media Intelligence & Framing';
    if (path.includes('/app/source')) return 'Source Credibility Intelligence';
    if (path.includes('/app/timeline')) return 'Event Chronology';
    if (path.includes('/app/copilot')) return 'AI Research Copilot';
    if (path.includes('/app/history')) return 'Investigation History';
    if (path.includes('/app/analytics')) return 'Evidence Analytics';
    if (path.includes('/app/settings')) return 'System Settings';
    return 'TruthLens Platform';
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col md:flex-row text-text-primary antialiased">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-surface border-b border-border sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-white font-bold text-lg shadow-sm">
            TL
          </div>
          <span className="font-extrabold text-lg tracking-tight text-text-primary">
            Truth<span className="text-brand-blue">Lens</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[57px] bottom-0 bg-surface z-40 overflow-y-auto border-b border-border p-4 shadow-xl">
          <div className="mb-4">
            <Button
              variant="primary"
              className="w-full justify-center"
              onClick={() => {
                navigate('/app/investigate');
                setMobileMenuOpen(false);
              }}
              leftIcon={<PlusCircle size={16} />}
            >
              Start Investigation
            </Button>
          </div>
          <div className="space-y-6">
            {navigationSections.map((sec) => (
              <div key={sec.title}>
                <div className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase px-3 mb-2">
                  {sec.title}
                </div>
                <div className="space-y-1">
                  {sec.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    return (
                      <NavLink
                        key={item.href}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-brand-blue-light text-brand-blue font-semibold'
                            : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
                        }`}
                      >
                        <Icon size={18} />
                        <span>{item.name}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-4 border-t border-border flex justify-between items-center text-xs text-text-tertiary">
            <Link to="/demo" className="hover:text-brand-blue">
              Demo Cases
            </Link>
            <Link to="/methodology" className="hover:text-brand-blue">
              Methodology
            </Link>
            <Link to="/" className="hover:text-brand-blue">
              Home
            </Link>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside
        className={`hidden md:flex flex-col bg-surface border-r border-border transition-all duration-300 z-30 shrink-0 sticky top-0 h-screen ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-border flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-white font-extrabold text-base shrink-0 shadow-sm">
              TL
            </div>
            {!collapsed && (
              <span className="font-extrabold text-lg tracking-tight text-text-primary truncate">
                Truth<span className="text-brand-blue">Lens</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-secondary transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Quick Action Button */}
        <div className="p-3">
          <Button
            variant="primary"
            className={`w-full justify-center transition-all ${collapsed ? 'px-2' : 'px-3'}`}
            onClick={() => navigate('/app/investigate')}
            title="Start New Investigation"
          >
            <PlusCircle size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">New Investigation</span>}
          </Button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
          {navigationSections.map((sec) => (
            <div key={sec.title}>
              {!collapsed && (
                <div className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase px-3 mb-2 select-none">
                  {sec.title}
                </div>
              )}
              <div className="space-y-1">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.href ||
                    (item.href === '/app/investigate' && location.pathname.startsWith('/app/investigations'));
                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      title={collapsed ? item.name : undefined}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-brand-blue-light text-brand-blue font-semibold shadow-xs'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
                      } ${collapsed ? 'justify-center px-0' : ''}`}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!collapsed && <span className="truncate">{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-border bg-surface-secondary/50">
          {!collapsed ? (
            <div className="flex items-center justify-between text-xs text-text-secondary">
              <Link to="/demo" className="hover:text-brand-blue flex items-center gap-1 font-medium">
                <span>Demo Cases</span>
                <ExternalLink size={11} />
              </Link>
              <Link to="/how-it-works" className="hover:text-brand-blue flex items-center gap-1 font-medium">
                <HelpCircle size={13} />
                <span>Guide</span>
              </Link>
            </div>
          ) : (
            <div className="flex justify-center">
              <Link to="/demo" title="Demo Cases" className="text-text-tertiary hover:text-brand-blue p-1">
                <ExternalLink size={16} />
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="hidden md:flex h-16 bg-surface border-b border-border sticky top-0 z-20 px-6 items-center justify-between shadow-xs">
          <div className="flex items-center gap-4">
            <h1 className="text-base font-bold text-text-primary">{getCurrentPageTitle()}</h1>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface-secondary text-text-secondary border border-border">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live Engine Ready
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/demo"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Explore Demo Data</span>
            </Link>

            <Link
              to="/app/quick-scan"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-surface text-text-primary hover:bg-surface-secondary transition-colors inline-flex items-center gap-1.5"
            >
              <Zap size={14} className="text-amber-500" />
              <span>Quick Scan</span>
            </Link>

            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/app/investigate')}
              leftIcon={<PlusCircle size={14} />}
            >
              Investigate
            </Button>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
