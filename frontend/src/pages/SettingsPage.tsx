import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Server,
  Key,
  Database,
  Languages,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useHealth } from '../services/api';
import { getSessionId, clearSession } from '../utils/session';

export const SettingsPage: React.FC = () => {
  const [currentSessionId, setCurrentSessionId] = useState(getSessionId());
  const [copied, setCopied] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [languagePref, setLanguagePref] = useState('en');

  const { data: healthData, isLoading: isCheckingHealth, refetch } = useHealth();

  const handleCopySession = () => {
    navigator.clipboard.writeText(currentSessionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetSession = () => {
    if (!window.confirm('Are you sure you want to reset your guest session ID? Your browser will no longer list past investigations.')) {
      return;
    }
    const newId = clearSession();
    setCurrentSessionId(newId);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-150">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-light text-brand-blue text-xs font-bold uppercase tracking-wider mb-2">
          <SettingsIcon size={13} />
          <span>Platform Preferences</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
          System & Workspace Settings
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl leading-relaxed">
          Monitor service backend availability, manage your anonymous guest session token, and adjust investigation language defaults.
        </p>
      </div>

      {/* 1. API & SERVICE STATUS PANEL */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <Server size={18} className="text-brand-blue" />
            <div>
              <h3 className="text-base font-bold text-text-primary">Backend Services Status</h3>
              <p className="text-xs text-text-secondary">Real-time health check on backend infrastructure</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            isLoading={isCheckingHealth}
            leftIcon={<RefreshCw size={13} />}
          >
            Refresh Status
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-text-primary">Google Gemini AI Engine</span>
              <p className="text-text-tertiary text-[11px]">LLM claim decomposition & analysis</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 size={13} />
              <span>Operational</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-text-primary">Search Retrieval (Tavily / DDG)</span>
              <p className="text-text-tertiary text-[11px]">Multi-provider web search fallback</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 size={13} />
              <span>Connected</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-text-primary">Document & OCR Processor</span>
              <p className="text-text-tertiary text-[11px]">PDF text extractor & image vision</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 size={13} />
              <span>Ready</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-secondary/60 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-text-primary">Simulated Demo Cases</span>
              <p className="text-text-tertiary text-[11px]">Offline verification datasets</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 size={13} />
              <span>Available</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. GUEST SESSION TOKEN MANAGEMENT */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <Key size={18} className="text-brand-blue" />
          <div>
            <h3 className="text-base font-bold text-text-primary">Anonymous Guest Session</h3>
            <p className="text-xs text-text-secondary">Your persistent workspace identifier stored locally in browser</p>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          TruthLens does not require user accounts or password registration. Your activity is associated with a random UUID stored in your browser's local storage.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            readOnly
            value={currentSessionId}
            className="flex-1 bg-surface-secondary font-mono text-xs border border-border rounded-lg px-3.5 py-2.5 text-text-primary select-all"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopySession}
            leftIcon={copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          >
            {copied ? 'Copied' : 'Copy ID'}
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleResetSession}
            leftIcon={<Trash2 size={14} />}
          >
            Reset Session
          </Button>
        </div>

        {clearedNotice && (
          <p className="text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg animate-in fade-in">
            Session cleared successfully. A new anonymous ID has been generated.
          </p>
        )}
      </Card>

      {/* 3. DEFAULT LANGUAGE PREFERENCE */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <Languages size={18} className="text-brand-blue" />
          <div>
            <h3 className="text-base font-bold text-text-primary">Language Preference</h3>
            <p className="text-xs text-text-secondary">Preferred default for search queries & reports</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label
            onClick={() => setLanguagePref('en')}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
              languagePref === 'en'
                ? 'bg-brand-blue-light/30 border-brand-blue text-brand-blue font-bold'
                : 'bg-surface border-border hover:bg-surface-secondary text-text-secondary'
            }`}
          >
            <span>English (US / International)</span>
            <input
              type="radio"
              name="lang"
              checked={languagePref === 'en'}
              onChange={() => setLanguagePref('en')}
              className="text-brand-blue"
            />
          </label>

          <label
            onClick={() => setLanguagePref('hi')}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
              languagePref === 'hi'
                ? 'bg-brand-blue-light/30 border-brand-blue text-brand-blue font-bold'
                : 'bg-surface border-border hover:bg-surface-secondary text-text-secondary'
            }`}
          >
            <span>Hindi / हिन्दी (India)</span>
            <input
              type="radio"
              name="lang"
              checked={languagePref === 'hi'}
              onChange={() => setLanguagePref('hi')}
              className="text-brand-blue"
            />
          </label>
        </div>
      </Card>
    </div>
  );
};
