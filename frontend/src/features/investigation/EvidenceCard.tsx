import React from 'react';
import { ExternalLink, ShieldCheck, Calendar, Globe, BookOpen } from 'lucide-react';
import { Source, ClaimEvidence } from '../../types';
import { Card } from '../../components/ui/Card';

export interface EvidenceCardProps {
  evidence?: ClaimEvidence;
  source: Source;
  className?: string;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({ evidence, source, className = '' }) => {
  const getRelationshipBadge = (rel?: string) => {
    switch (rel) {
      case 'SUPPORTS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-finding-supported-bg text-finding-supported border border-finding-supported/20">
            Supports Claim
          </span>
        );
      case 'CONTRADICTS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-finding-contradicted-bg text-finding-contradicted border border-finding-contradicted/20">
            Contradicts Claim
          </span>
        );
      case 'CONTEXT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-brand-blue-light text-brand-blue border border-brand-blue/20">
            Contextual
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-surface-secondary text-text-secondary border border-border">
            Reference
          </span>
        );
    }
  };

  const getSourceTypeLabel = (type: string) => {
    switch (type) {
      case 'ACADEMIC':
        return 'Peer-Reviewed / Academic';
      case 'GOVERNMENT':
        return 'Official / Government';
      case 'FACT_CHECK':
        return 'Verified Fact-Checker';
      case 'NEWS':
        return 'Journalistic Outlet';
      case 'PRIMARY':
        return 'Primary Source Record';
      default:
        return type || 'Web Source';
    }
  };

  return (
    <Card hover className={`p-4 flex flex-col justify-between ${className}`}>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          {evidence && getRelationshipBadge(evidence.relationship)}
          <span className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">
            {getSourceTypeLabel(source.source_type)}
          </span>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-text-primary line-clamp-2 leading-snug">
            {source.title || 'Untitled Source'}
          </h4>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-text-secondary">
            {source.publisher && (
              <span className="font-medium text-text-primary">{source.publisher}</span>
            )}
            {source.publish_date && (
              <span className="flex items-center gap-1 text-text-tertiary">
                <Calendar size={11} />
                {source.publish_date}
              </span>
            )}
          </div>
        </div>

        {evidence?.quote && (
          <blockquote className="text-xs italic text-text-secondary bg-surface-secondary/70 p-2.5 rounded border-l-2 border-brand-blue leading-relaxed">
            "{evidence.quote}"
          </blockquote>
        )}

        {evidence?.explanation && (
          <p className="text-xs text-text-secondary leading-relaxed">
            {evidence.explanation}
          </p>
        )}

        {!evidence && source.excerpt && (
          <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed">
            {source.excerpt}
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
        {source.credibility_score !== undefined ? (
          <div className="flex items-center gap-1 text-[11px] text-text-secondary font-medium">
            <ShieldCheck size={13} className="text-emerald-600" />
            <span>Credibility {Math.round(source.credibility_score * 100)}%</span>
          </div>
        ) : (
          <span className="text-text-tertiary text-[11px]">Source Verified</span>
        )}

        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-blue hover:text-brand-blue-dark font-medium inline-flex items-center gap-1 group"
          >
            <span>Visit Publication</span>
            <ExternalLink size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
        )}
      </div>
    </Card>
  );
};
