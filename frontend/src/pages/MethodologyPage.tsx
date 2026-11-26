import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  AlertOctagon,
  HelpCircle,
  MessageSquareQuote,
  Scale,
  Award,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { FindingBadge } from '../components/ui/Badge';

export const MethodologyPage: React.FC = () => {
  const verdicts = [
    {
      type: 'SUPPORTED',
      name: 'Supported',
      badge: 'finding-badge-supported',
      description:
        'Substantial, credible primary evidence directly corroborates all core elements of the assertion without significant omission or contradictory consensus.',
      standard: 'Corroboration by primary records, official datasets, or peer-reviewed literature.',
    },
    {
      type: 'PARTIALLY_SUPPORTED',
      name: 'Partially Supported',
      badge: 'finding-badge-partial',
      description:
        'Certain factual aspects of the claim are accurate, but critical details are exaggerated, incomplete, or conflated with unverified assumptions.',
      standard: 'Elements of truth exist alongside unproven or overbroad generalizations.',
    },
    {
      type: 'CONTRADICTED',
      name: 'Contradicted',
      badge: 'finding-badge-contradicted',
      description:
        'Authoritative empirical data, direct records, or rigorous consensus explicitly refute the premise or central facts of the claim.',
      standard: 'Direct empirical refutation by credible primary sources or consensus bodies.',
    },
    {
      type: 'MISLEADING',
      name: 'Misleading',
      badge: 'finding-badge-misleading',
      description:
        'The statement may contain technically accurate figures, but is presented out of context, selectively cropped, or paired with deceptive implications.',
      standard: 'Cherry-picked timeframes, omitted denominators, or manipulated imagery.',
    },
    {
      type: 'UNVERIFIED',
      name: 'Unverified',
      badge: 'finding-badge-unverified',
      description:
        'Insufficient publicly available evidence exists to substantiate or refute the claim at the time of investigation.',
      standard: 'Zero credible public records or pending investigation by official agencies.',
    },
    {
      type: 'OPINION_OR_UNVERIFIABLE',
      name: 'Opinion / Unverifiable',
      badge: 'finding-badge-opinion',
      description:
        'The statement expresses a value judgment, moral belief, aesthetic opinion, or future prediction that cannot be empirically measured.',
      standard: 'Subjective assertions outside the scope of factual verification.',
    },
  ];

  const sourceTiers = [
    {
      tier: 'Tier 1: Primary Evidence',
      examples: 'Official government gazettes, court filings, peer-reviewed journals, raw statistical censuses.',
      weight: 'Highest credibility weighting in confidence calculation.',
    },
    {
      tier: 'Tier 2: Established Investigative Journalism',
      examples: 'Accredited news organizations with published correction policies and multiple named sources.',
      weight: 'Strong corroborating weight when corroborated by second independent outlet.',
    },
    {
      tier: 'Tier 3: Secondary & Commentary Media',
      examples: 'Syndicated wires, opinion columns, advocacy think-tanks, corporate PR announcements.',
      weight: 'Treated as contextual framing; cannot override Tier 1 evidence.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">
          Evidence Standards
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          Investigative Methodology
        </h1>
        <p className="text-base text-text-secondary max-w-2xl mx-auto leading-relaxed">
          How TruthLens decomposes prose, queries search indices, weighs source authority, and calculates classification verdicts.
        </p>
      </div>

      {/* The 6 Standardized Verdicts */}
      <div className="space-y-6">
        <div className="border-b border-border pb-3">
          <h2 className="text-xl font-bold text-text-primary">Classification Taxonomy</h2>
          <p className="text-xs text-text-secondary mt-1">
            Every statement evaluated by TruthLens is mapped onto one of these six deterministic classifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {verdicts.map((v) => (
            <Card key={v.type} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <FindingBadge finding={v.type} size="md" />
              </div>
              <p className="text-xs text-text-primary leading-relaxed">{v.description}</p>
              <div className="text-[11px] text-text-secondary bg-surface-secondary p-2.5 rounded-lg border border-border">
                <span className="font-semibold text-text-primary">Standard: </span>
                {v.standard}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Source Provenance & Tiering */}
      <div className="space-y-6">
        <div className="border-b border-border pb-3">
          <h2 className="text-xl font-bold text-text-primary">Source Hierarchy & Weighting</h2>
          <p className="text-xs text-text-secondary mt-1">
            Not all URLs carry equal evidential weight. TruthLens applies an empirical hierarchy to prevent unverified blog posts from counter-weighting academic data.
          </p>
        </div>

        <div className="space-y-3">
          {sourceTiers.map((tier, idx) => (
            <Card key={idx} className="p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-text-primary">{tier.tier}</h3>
              <p className="text-xs text-text-secondary"><span className="font-medium">Sources:</span> {tier.examples}</p>
              <p className="text-xs text-brand-blue font-medium"><span className="text-text-secondary font-normal">Weight:</span> {tier.weight}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Confidence Scoring Formula */}
      <Card className="p-6 sm:p-8 space-y-4 bg-surface-secondary/40">
        <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
          <Scale size={18} className="text-brand-blue" />
          <span>Confidence Score Calculation</span>
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          Confidence is not a measure of emotional certainty; it is an index of evidence density and convergence. TruthLens computes confidence through three weighted variables:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="bg-surface p-3.5 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">1. Source Diversity (40%)</span>
            <p className="text-text-secondary text-[11px]">
              Evidence corroborated across independent organizations versus circular reprints.
            </p>
          </div>
          <div className="bg-surface p-3.5 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">2. Primary Proximity (40%)</span>
            <p className="text-text-secondary text-[11px]">
              Direct availability of underlying research, data tables, or official recordings.
            </p>
          </div>
          <div className="bg-surface p-3.5 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">3. Temporal Freshness (20%)</span>
            <p className="text-text-secondary text-[11px]">
              Verification that evidence reflects the most recent state of knowledge or updates.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
