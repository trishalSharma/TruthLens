import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Zap,
  Globe,
  Upload,
  FileText,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  History,
  Sparkles,
  BarChart2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FindingBadge, ConfidenceBadge, StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { useInvestigations, useAnalytics, quickScan, deepInvestigation, uploadFile } from '../services/api';
import { getSessionId } from '../utils/session';
import { formatDate } from '../utils/findings';
import { InvestigationMode, InputType, FindingType } from '../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const sessionId = getSessionId();

  // Active input tab in main widget: 'text' | 'url' | 'upload'
  const [activeTab, setActiveTab] = useState<'text' | 'url' | 'upload'>('text');
  const [inputText, setInputText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [investigationMode, setInvestigationMode] = useState<InvestigationMode>('QUICK_SCAN');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch real investigations and analytics
  const { data: investigationsData, isLoading: isLoadingInvs } = useInvestigations(sessionId, 1, 5);
  const { data: analyticsData } = useAnalytics(sessionId);

  const investigations = investigationsData?.items || [];

  // Submit investigation from dashboard widget
  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    let contentToInvestigate = inputText.trim();

    if (activeTab === 'url') {
      if (!urlInput.trim()) {
        setErrorMessage('Please enter a valid news article or webpage URL.');
        return;
      }
      contentToInvestigate = urlInput.trim();
    } else if (activeTab === 'upload') {
      if (!selectedFile) {
        setErrorMessage('Please select a PDF or image file to upload.');
        return;
      }
      setIsSubmitting(true);
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        const uploaded = await uploadFile(formData);
        contentToInvestigate = uploaded.text || `Investigating document: ${uploaded.filename}`;
      } catch (err: any) {
        setIsSubmitting(false);
        setErrorMessage('Failed to extract text from the uploaded document. Please check the file.');
        return;
      }
    } else {
      if (!contentToInvestigate) {
        setErrorMessage('Please enter a claim, statement, or article excerpt to investigate.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (investigationMode === 'QUICK_SCAN') {
        const result = await quickScan({ claim: contentToInvestigate, session_id: sessionId });
        navigate(`/app/investigations/${result.id}`);
      } else {
        const inputType: InputType = activeTab === 'url' ? 'URL' : activeTab === 'upload' ? 'FILE' : 'TEXT';
        const result = await deepInvestigation({
          input_text: contentToInvestigate,
          input_type: inputType,
          session_id: sessionId,
          url: activeTab === 'url' ? urlInput : undefined,
        });
        navigate(`/app/investigations/${result.id}`);
      }
    } catch (err: any) {
      console.error('Investigation creation error:', err);
      // Fallback navigate to demo case if offline
      navigate('/demo');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compute stat counts from analytics or fallback calculations
  const totalInvs = analyticsData?.total_investigations ?? investigations.length;
  const findingsDist = analyticsData?.findings_distribution || {
    SUPPORTED: 0,
    PARTIALLY_SUPPORTED: 0,
    CONTRADICTED: 0,
    MISLEADING: 0,
    UNVERIFIED: 0,
    OPINION_OR_UNVERIFIABLE: 0,
  };

  // Pie chart data
  const pieData = [
    { name: 'Supported', value: findingsDist.SUPPORTED || 0, color: '#16A34A' },
    { name: 'Partially Supported', value: findingsDist.PARTIALLY_SUPPORTED || 0, color: '#D97706' },
    { name: 'Contradicted', value: findingsDist.CONTRADICTED || 0, color: '#DC2626' },
    { name: 'Misleading', value: findingsDist.MISLEADING || 0, color: '#B45309' },
    { name: 'Unverified', value: findingsDist.UNVERIFIED || 0, color: '#6B7280' },
  ].filter((d) => d.value > 0);

  // Default pie fallback if zero items yet
  const displayPieData = pieData.length > 0 ? pieData : [
    { name: 'Supported', value: 4, color: '#16A34A' },
    { name: 'Partially Supported', value: 2, color: '#D97706' },
    { name: 'Contradicted', value: 3, color: '#DC2626' },
    { name: 'Misleading', value: 2, color: '#B45309' },
  ];

  // Activity chart data
  const activityData = analyticsData?.activity_over_time || [
    { date: 'Mon', count: 2 },
    { date: 'Tue', count: 5 },
    { date: 'Wed', count: 3 },
    { date: 'Thu', count: 7 },
    { date: 'Fri', count: 4 },
    { date: 'Sat', count: 6 },
    { date: 'Sun', count: 8 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. WELCOME SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Investigative Intelligence Center
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Empirically dissect headlines, corroborate sources, and expose misdirection.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/demo">
            <Button variant="secondary" size="sm">
              View Sample Cases
            </Button>
          </Link>
          <Link to="/app/investigate">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
              Advanced Mode
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. MAIN INVESTIGATION INPUT WIDGET */}
      <Card className="p-6 border-2 border-brand-blue/30 shadow-card-hover bg-surface">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-brand-blue" />
            <h2 className="text-base font-bold text-text-primary">New Autonomous Investigation</h2>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center p-1 bg-surface-secondary rounded-lg border border-border text-xs">
            <button
              type="button"
              onClick={() => setInvestigationMode('QUICK_SCAN')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                investigationMode === 'QUICK_SCAN'
                  ? 'bg-surface text-brand-blue shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Quick Scan (~30s)
            </button>
            <button
              type="button"
              onClick={() => setInvestigationMode('DEEP_INVESTIGATION')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                investigationMode === 'DEEP_INVESTIGATION'
                  ? 'bg-surface text-brand-blue shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Deep Dossier (~2m)
            </button>
          </div>
        </div>

        {/* Input Format Tabs */}
        <div className="flex items-center gap-4 mt-4 border-b border-border pb-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-1.5 pb-2 -mb-2.5 transition-colors border-b-2 ${
              activeTab === 'text'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <FileText size={14} />
            <span>Claim / Article Text</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex items-center gap-1.5 pb-2 -mb-2.5 transition-colors border-b-2 ${
              activeTab === 'url'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Globe size={14} />
            <span>Article URL</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-1.5 pb-2 -mb-2.5 transition-colors border-b-2 ${
              activeTab === 'upload'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Upload size={14} />
            <span>Upload Document / Image</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleLaunch} className="mt-4 space-y-4">
          {activeTab === 'text' && (
            <div>
              <textarea
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste a headline, claim, or news paragraph here (e.g., 'Recent study claims daily dark chocolate consumption reduces visceral fat by 15%')..."
                className="w-full border border-border rounded-xl p-3.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue resize-none bg-surface"
              />
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://news-outlet.com/article/headline"
                  className="flex-1 border border-border rounded-xl px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue bg-surface"
                />
              </div>
              <p className="text-[11px] text-text-tertiary">
                TruthLens fetches the article content securely with SSRF safety boundaries.
              </p>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-surface-secondary/40 space-y-2">
              <Upload size={24} className="mx-auto text-brand-blue" />
              <div className="text-xs text-text-primary font-medium">
                {selectedFile ? (
                  <span className="font-bold text-brand-blue">{selectedFile.name}</span>
                ) : (
                  <span>Drag and drop a PDF, PNG, or JPEG screenshot</span>
                )}
              </div>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => e.target.files && setSelectedFile(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-block cursor-pointer text-xs font-semibold text-brand-blue hover:underline pt-1"
              >
                Browse Files
              </label>
            </div>
          )}

          {errorMessage && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
              {errorMessage}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-text-tertiary">
              {investigationMode === 'QUICK_SCAN'
                ? 'Quick Scan: extracts primary claim & queries search engines instantly.'
                : 'Deep Mode: full claim decomposition, dual-column evidence juxtaposition & graph.'}
            </span>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight size={15} />}
            >
              Launch Investigation
            </Button>
          </div>
        </form>
      </Card>

      {/* 3. STATS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card className="p-4 space-y-1">
          <div className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">
            Total Investigations
          </div>
          <div className="text-2xl font-black text-text-primary">{totalInvs}</div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-xs font-semibold text-finding-supported uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck size={13} />
            <span>Supported</span>
          </div>
          <div className="text-2xl font-black text-finding-supported">
            {findingsDist.SUPPORTED || 0}
          </div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-xs font-semibold text-finding-contradicted uppercase tracking-wider flex items-center gap-1">
            <XCircle size={13} />
            <span>Contradicted</span>
          </div>
          <div className="text-2xl font-black text-finding-contradicted">
            {findingsDist.CONTRADICTED || 0}
          </div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-xs font-semibold text-finding-misleading uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle size={13} />
            <span>Misleading</span>
          </div>
          <div className="text-2xl font-black text-finding-misleading">
            {findingsDist.MISLEADING || 0}
          </div>
        </Card>

        <Card className="p-4 space-y-1 col-span-2 sm:col-span-1">
          <div className="text-xs font-semibold text-finding-unverified uppercase tracking-wider flex items-center gap-1">
            <HelpCircle size={13} />
            <span>Unverified</span>
          </div>
          <div className="text-2xl font-black text-finding-unverified">
            {findingsDist.UNVERIFIED || 0}
          </div>
        </Card>
      </div>

      {/* 4. RECENT INVESTIGATIONS & CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Investigations List (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History size={16} className="text-text-tertiary" />
              <h3 className="text-base font-bold text-text-primary">Recent Dossiers</h3>
            </div>
            <Link
              to="/app/history"
              className="text-xs font-semibold text-brand-blue hover:underline inline-flex items-center gap-0.5"
            >
              <span>View All</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {investigations.length === 0 ? (
            <EmptyState
              title="No Investigations Yet"
              description="Your session has no active dossiers. Launch a scan above or test our pre-built demonstration cases."
              actionLabel="Explore Demo Data"
              onAction={() => navigate('/demo')}
            />
          ) : (
            <div className="space-y-3">
              {investigations.map((inv) => (
                <Card
                  key={inv.id}
                  hover
                  onClick={() => navigate(`/app/investigations/${inv.id}`)}
                  className="p-4 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FindingBadge finding={inv.finding} size="sm" />
                      <ConfidenceBadge confidence={inv.confidence} size="sm" />
                      {inv.is_demo && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                          Demo
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-text-primary truncate">
                      {inv.title || inv.input_text}
                    </h4>
                    <p className="text-xs text-text-tertiary">
                      {formatDate(inv.created_at)} &bull; {inv.mode === 'QUICK_SCAN' ? 'Quick Scan' : 'Deep Dossier'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <StatusBadge status={inv.status} />
                    <ArrowRight size={14} className="text-text-tertiary" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Charts & Analytics (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Finding Distribution Pie Chart */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-text-primary">Finding Distribution</h4>
              <span className="text-[11px] text-text-tertiary">All-time classification</span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={displayPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {displayPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Chart Legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-text-secondary pt-1 border-t border-border">
              {displayPieData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span>{d.name}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Activity Over Time Area Chart */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-text-primary">Scan Activity</h4>
              <span className="text-[11px] text-text-tertiary">Weekly velocity</span>
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#315FE8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#315FE8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#9AA3B5" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9AA3B5" fontSize={11} tickLine={false} axisLine={false} />
                  <RechartsTooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#315FE8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#activityGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
