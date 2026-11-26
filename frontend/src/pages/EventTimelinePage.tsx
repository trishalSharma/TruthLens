import React, { useState } from 'react';
import { CalendarDays, Filter, Clock, Search, ArrowRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { TimelineView } from '../features/investigation/TimelineView';
import { useInvestigations, useInvestigationTimeline } from '../services/api';
import { getSessionId } from '../utils/session';
import { TimelineEvent } from '../types';

export const EventTimelinePage: React.FC = () => {
  const sessionId = getSessionId();
  const { data: invData } = useInvestigations(sessionId, 1, 20);
  const investigations = invData?.items || [];

  const [selectedInvId, setSelectedInvId] = useState<string>(
    investigations[0]?.id || 'demo-case-1'
  );

  const { data: timelineData, isLoading } = useInvestigationTimeline(
    selectedInvId && selectedInvId !== 'demo-case-1' ? selectedInvId : undefined
  );

  // Fallback demo timeline if current selected is demo or empty
  const defaultEvents: TimelineEvent[] = [
    {
      id: 'e1',
      date: '2023-01-15',
      time: '09:00 AM',
      title: 'Initial Research Paper Submitted for Peer Review',
      description: 'Lead research cohort submitted clinical dataset covering 1,200 initial test participants.',
      source_title: 'Scientific Registry Journal',
      source_url: 'https://example.org/archive/120',
    },
    {
      id: 'e2',
      date: '2023-03-22',
      time: '02:30 PM',
      title: 'Viral Headline Amplified by Tabloid Syndicate',
      description: 'Social media post stripped statistical confidence bounds, generating 2.4M impressions.',
      source_title: 'Digital Distribution Audit',
      source_url: 'https://example.org/audit/viral',
    },
    {
      id: 'e3',
      date: '2023-04-10',
      time: '11:00 AM',
      title: 'Independent Regulatory Health Advisory Issued',
      description: 'Health authorities clarified actual findings, noting zero causal toxicity in target cohort.',
      source_title: 'Ministry Public Bulletin',
      source_url: 'https://example.org/health/bulletin',
    },
  ];

  const activeEvents =
    timelineData && timelineData.length > 0 ? timelineData : defaultEvents;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-150">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-light text-brand-blue text-xs font-bold uppercase tracking-wider mb-2">
          <CalendarDays size={13} />
          <span>Chronological Reconstruction</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
          Event Chronology Timeline
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl leading-relaxed">
          Trace how real-world claims and news narratives unfolded across time. TruthLens reconstructs timestamps and milestone dates extracted from competing articles.
        </p>
      </div>

      {/* Investigation Selector */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1.5">
            Select Active Investigation Dossier
          </label>
          <select
            value={selectedInvId}
            onChange={(e) => setSelectedInvId(e.target.value)}
            className="w-full border border-border rounded-lg px-3 py-2 text-xs sm:text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          >
            <option value="demo-case-1">Demo Case: India Demographic Transition</option>
            <option value="demo-case-2">Demo Case: MMR Retraction Timeline</option>
            <option value="demo-case-3">Demo Case: Chocolate P-Hacking Hoax</option>
            {investigations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title || inv.input_text.slice(0, 45)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <span className="text-xs text-text-tertiary">
            {activeEvents.length} chronological milestones mapped
          </span>
        </div>
      </Card>

      {/* Timeline Display Card */}
      <Card className="p-6 sm:p-8">
        <div className="mb-6 pb-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-brand-blue" />
            <h3 className="text-sm font-bold text-text-primary">Chronological Sequence</h3>
          </div>
          <span className="text-xs text-text-tertiary">Ordered earliest to latest</span>
        </div>

        <TimelineView events={activeEvents} />
      </Card>
    </div>
  );
};
