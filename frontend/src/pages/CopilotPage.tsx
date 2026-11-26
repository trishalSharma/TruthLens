import React, { useState } from 'react';
import { Bot, Sparkles, MessageSquare, ShieldCheck, ArrowRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { CopilotChat } from '../features/copilot/CopilotChat';
import { useInvestigations } from '../services/api';
import { getSessionId } from '../utils/session';

export const CopilotPage: React.FC = () => {
  const sessionId = getSessionId();
  const { data: invData } = useInvestigations(sessionId, 1, 20);
  const investigations = invData?.items || [];

  const [activeInvId, setActiveInvId] = useState<string>(
    investigations[0]?.id || 'demo-case-1'
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-light text-brand-blue text-xs font-bold uppercase tracking-wider mb-2">
          <Bot size={13} />
          <span>Interactive Evidence Querying</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
          AI Research Copilot
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl leading-relaxed">
          Ask conversational follow-up questions strictly bounded by the evidence gathered in an investigation dossier. The Copilot is engineered with zero hallucination protocols and always provides verifiable citations.
        </p>
      </div>

      {/* Investigation Dossier Target Selector */}
      <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1.5">
            Target Investigation Context
          </label>
          <select
            value={activeInvId}
            onChange={(e) => setActiveInvId(e.target.value)}
            className="w-full border border-border rounded-lg px-3 py-2 text-xs sm:text-sm text-text-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          >
            <option value="demo-case-1">Demo Case: India Demographic Transition</option>
            <option value="demo-case-2">Demo Case: MMR Retraction Verification</option>
            <option value="demo-case-3">Demo Case: Chocolate P-Hacking Expose</option>
            {investigations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title || inv.input_text.slice(0, 45)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
          <ShieldCheck size={14} />
          <span>Evidence-Grounding Filter Active</span>
        </div>
      </Card>

      {/* Copilot Chat Component */}
      <CopilotChat investigationId={activeInvId} />
    </div>
  );
};
