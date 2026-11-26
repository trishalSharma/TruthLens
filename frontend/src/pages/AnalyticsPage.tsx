import React from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  HelpCircle,
  FileCheck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card } from '../components/ui/Card';
import { useAnalytics } from '../services/api';
import { getSessionId } from '../utils/session';

export const AnalyticsPage: React.FC = () => {
  const sessionId = getSessionId();
  const { data: analytics, isLoading } = useAnalytics(sessionId);

  // Fallback metrics if empty session
  const total = analytics?.total_investigations ?? 18;
  const findings = analytics?.findings_distribution || {
    SUPPORTED: 7,
    PARTIALLY_SUPPORTED: 3,
    CONTRADICTED: 4,
    MISLEADING: 3,
    UNVERIFIED: 1,
    OPINION_OR_UNVERIFIABLE: 0,
  };

  const pieData = [
    { name: 'Supported', value: findings.SUPPORTED || 0, color: '#16A34A' },
    { name: 'Partially Supported', value: findings.PARTIALLY_SUPPORTED || 0, color: '#D97706' },
    { name: 'Contradicted', value: findings.CONTRADICTED || 0, color: '#DC2626' },
    { name: 'Misleading', value: findings.MISLEADING || 0, color: '#B45309' },
    { name: 'Unverified', value: findings.UNVERIFIED || 0, color: '#6B7280' },
  ].filter((d) => d.value > 0);

  const activityData = analytics?.activity_over_time || [
    { date: 'Nov 10', count: 2 },
    { date: 'Nov 11', count: 4 },
    { date: 'Nov 12', count: 3 },
    { date: 'Nov 13', count: 6 },
    { date: 'Nov 14', count: 5 },
    { date: 'Nov 15', count: 8 },
    { date: 'Nov 16', count: 7 },
  ];

  const categoryData = analytics?.categories_distribution || [
    { category: 'Health & Medicine', count: 6 },
    { category: 'Demographics', count: 4 },
    { category: 'Economics & GDP', count: 5 },
    { category: 'Climate & Energy', count: 3 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-150">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-light text-brand-blue text-xs font-bold uppercase tracking-wider mb-2">
          <BarChart3 size={13} />
          <span>Empirical Metrics</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
          Investigative Evidence Analytics
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl leading-relaxed">
          Aggregated breakdown of claim classifications, evidence density, and verification velocity across your workspace sessions.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
            Total Dossiers
          </span>
          <div className="text-3xl font-black text-text-primary">{total}</div>
          <span className="text-[11px] text-brand-blue font-medium">+14% vs last week</span>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-finding-supported flex items-center gap-1">
            <ShieldCheck size={13} />
            <span>Supported Ratio</span>
          </span>
          <div className="text-3xl font-black text-finding-supported">
            {Math.round(((findings.SUPPORTED || 0) / (total || 1)) * 100)}%
          </div>
          <span className="text-[11px] text-text-tertiary">{findings.SUPPORTED || 0} substantiated</span>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-finding-contradicted flex items-center gap-1">
            <XCircle size={13} />
            <span>Refuted Ratio</span>
          </span>
          <div className="text-3xl font-black text-finding-contradicted">
            {Math.round(((findings.CONTRADICTED || 0) / (total || 1)) * 100)}%
          </div>
          <span className="text-[11px] text-text-tertiary">{findings.CONTRADICTED || 0} discredited</span>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-finding-misleading flex items-center gap-1">
            <AlertTriangle size={13} />
            <span>Misleading / Incomplete</span>
          </span>
          <div className="text-3xl font-black text-finding-misleading">
            {Math.round(((findings.MISLEADING || 0) / (total || 1)) * 100)}%
          </div>
          <span className="text-[11px] text-text-tertiary">{findings.MISLEADING || 0} context caveats</span>
        </Card>
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Activity Over Time (7 Cols) */}
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-text-primary">Investigation Velocity</h3>
              <p className="text-xs text-text-secondary">Scans and dossiers processed over time</p>
            </div>
            <span className="text-xs font-semibold text-text-tertiary bg-surface-secondary px-2.5 py-1 rounded-md border border-border">
              Daily Volume
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#315FE8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#315FE8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7EAF0" />
                <XAxis dataKey="date" stroke="#9AA3B5" fontSize={11} tickLine={false} />
                <YAxis stroke="#9AA3B5" fontSize={11} tickLine={false} axisLine={false} />
                <RechartsTooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#315FE8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#velocityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Verdict Distribution (5 Cols) */}
        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-text-primary">Verdict Breakdown</h3>
              <p className="text-xs text-text-secondary">Ratio across 6 standard classifications</p>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-text-secondary pt-2 border-t border-border">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span>
                  {d.name} ({d.value})
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Claim Categories Bar Chart */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-text-primary">Subject Matter Distribution</h3>
            <p className="text-xs text-text-secondary">Claim volume categorized by topical domain</p>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7EAF0" />
              <XAxis dataKey="category" stroke="#9AA3B5" fontSize={11} tickLine={false} />
              <YAxis stroke="#9AA3B5" fontSize={11} tickLine={false} axisLine={false} />
              <RechartsTooltip />
              <Bar dataKey="count" fill="#315FE8" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
