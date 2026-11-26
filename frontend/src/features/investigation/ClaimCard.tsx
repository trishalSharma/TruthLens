import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, Info, ExternalLink } from 'lucide-react';
import { Claim } from '../../types';
import { FindingBadge, ConfidenceBadge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

export interface ClaimCardProps {
  claim: Claim;
  index?: number;
  initiallyExpanded?: boolean;
}

export const ClaimCard: React.FC<ClaimCardProps> = ({
  claim,
  index,
  initiallyExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);

  const evidence = claim.evidence || [];
  const supporting = evidence.filter((e) => e.relationship === 'SUPPORTS');
  const contradicting = evidence.filter((e) => e.relationship === 'CONTRADICTS');
  const context = evidence.filter((e) => e.relationship === 'CONTEXT' || e.relationship === 'MENTIONS');

  return (
    <Card className="overflow-hidden transition-all duration-200">
      {/* Header bar / clickable trigger */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-surface-secondary/50 transition-colors select-none"
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {index !== undefined && (
            <span className="w-6 h-6 rounded-full bg-surface-tertiary text-text-secondary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {index + 1}
            </span>
          )}
          <div className="space-y-1.5 flex-1 min-w-0">
            <h4 className="text-sm sm:text-base font-semibold text-text-primary leading-snug">
              "{claim.claim_text}"
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              <FindingBadge finding={claim.finding} size="sm" />
              <ConfidenceBadge confidence={claim.confidence} size="sm" />
              <span className="text-xs text-text-tertiary">
                {evidence.length} {evidence.length === 1 ? 'source' : 'sources'} analyzed
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0 text-text-tertiary hover:text-text-primary">
          <span className="text-xs font-medium text-text-secondary">
            {isExpanded ? 'Hide Details' : 'View Evidence'}
          </span>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-border p-5 bg-surface-secondary/20 space-y-5 animate-in fade-in duration-150">
          {/* Explanation */}
          <div>
            <h5 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Reasoning & Synthesis
            </h5>
            <p className="text-sm text-text-primary leading-relaxed bg-surface p-3.5 rounded-lg border border-border/80">
              {claim.explanation}
            </p>
          </div>

          {/* Evidence Grid: Supporting vs Contradicting */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Supporting Column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-finding-supported uppercase tracking-wider pb-1 border-b border-finding-supported/20">
                <CheckCircle2 size={14} />
                <span>Supporting Evidence ({supporting.length})</span>
              </div>

              {supporting.length === 0 ? (
                <p className="text-xs text-text-tertiary italic p-3 bg-surface rounded-lg border border-border">
                  No verified supporting evidence identified.
                </p>
              ) : (
                supporting.map((ev, i) => (
                  <div
                    key={ev.id || i}
                    className="p-3.5 bg-surface rounded-lg border border-finding-supported/20 hover:border-finding-supported/50 transition-colors shadow-xs"
                  >
                    {ev.quote && (
                      <p className="text-xs italic text-text-primary mb-2 border-l-2 border-finding-supported pl-2.5">
                        "{ev.quote}"
                      </p>
                    )}
                    <p className="text-xs text-text-secondary leading-relaxed mb-2.5">
                      {ev.explanation}
                    </p>
                    {ev.source && (
                      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-text-primary truncate max-w-[200px]">
                          {ev.source.publisher || ev.source.title}
                        </span>
                        {ev.source.url && (
                          <a
                            href={ev.source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-blue hover:underline inline-flex items-center gap-0.5 shrink-0"
                          >
                            <span>Source</span>
                            <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Contradicting Column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-finding-contradicted uppercase tracking-wider pb-1 border-b border-finding-contradicted/20">
                <XCircle size={14} />
                <span>Contradicting Evidence ({contradicting.length})</span>
              </div>

              {contradicting.length === 0 ? (
                <p className="text-xs text-text-tertiary italic p-3 bg-surface rounded-lg border border-border">
                  No direct contradictory evidence surfaced.
                </p>
              ) : (
                contradicting.map((ev, i) => (
                  <div
                    key={ev.id || i}
                    className="p-3.5 bg-surface rounded-lg border border-finding-contradicted/20 hover:border-finding-contradicted/50 transition-colors shadow-xs"
                  >
                    {ev.quote && (
                      <p className="text-xs italic text-text-primary mb-2 border-l-2 border-finding-contradicted pl-2.5">
                        "{ev.quote}"
                      </p>
                    )}
                    <p className="text-xs text-text-secondary leading-relaxed mb-2.5">
                      {ev.explanation}
                    </p>
                    {ev.source && (
                      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-text-primary truncate max-w-[200px]">
                          {ev.source.publisher || ev.source.title}
                        </span>
                        {ev.source.url && (
                          <a
                            href={ev.source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-rose-600 hover:underline inline-flex items-center gap-0.5 shrink-0"
                          >
                            <span>Source</span>
                            <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Contextual Mentions if any */}
          {context.length > 0 && (
            <div className="mt-4 pt-3 border-t border-border">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary mb-2">
                <Info size={13} />
                <span>Contextual Citations ({context.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {context.map((ev, i) => (
                  <div key={ev.id || i} className="p-2.5 bg-surface rounded-md border border-border text-xs">
                    <p className="text-text-secondary leading-normal">{ev.explanation}</p>
                    {ev.source && (
                      <a
                        href={ev.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-blue hover:underline inline-flex items-center gap-1 mt-1 font-medium"
                      >
                        <span className="truncate max-w-[180px]">{ev.source.title}</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
