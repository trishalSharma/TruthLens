import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Shield,
  Search,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Layers,
  Database,
  Eye,
  GitBranch,
  Calendar,
  Languages,
  Download,
  ExternalLink,
  ChevronRight,
  Scale,
  Compass,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FindingBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-24 py-8 sm:py-12">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-blue-light text-brand-blue border border-brand-blue/20 text-xs font-bold tracking-wide uppercase">
              <Sparkles size={13} />
              <span>AI-Powered Investigative Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text-primary tracking-tight leading-[1.12]">
              Before you believe it. <br />
              <span className="text-brand-blue">Investigate it.</span>
            </h1>

            <p className="text-base sm:text-lg text-text-secondary max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Examine the empirical evidence behind news headlines, trace media narratives across competing outlets, and evaluate source credibility with radical, uncompromised transparency.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link to="/app/investigate">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight size={16} />}>
                  Start Investigating
                </Button>
              </Link>
              <Link to="/demo">
                <Button variant="secondary" size="lg">
                  Explore Demo Cases
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-6 pt-4 text-xs text-text-tertiary">
              <div className="flex items-center gap-1.5">
                <Shield size={14} className="text-emerald-600" />
                <span>Zero Hallucination Retrieval</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Scale size={14} className="text-brand-blue" />
                <span>No Political Biased Scoring</span>
              </div>
            </div>
          </div>

          {/* Hero Visual: Styled Mock Investigation Dossier */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Decorative backdrop glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-blue/30 to-purple-600/20 rounded-2xl blur-lg opacity-70" />

              <div className="relative bg-surface border border-border rounded-2xl shadow-panel p-5 space-y-4">
                {/* Header of Dossier */}
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                      Live Dossier #TL-8492
                    </span>
                  </div>
                  <FindingBadge finding="PARTIALLY_SUPPORTED" size="sm" />
                </div>

                {/* Claim headline */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                    Target Claim Examined
                  </span>
                  <h3 className="text-sm font-bold text-text-primary mt-0.5 leading-snug">
                    "New national renewable grid reached 80% clean energy milestone ahead of schedule"
                  </h3>
                </div>

                {/* 3 Extracted Sub-claims */}
                <div className="space-y-2">
                  <div className="p-2.5 rounded-lg bg-surface-secondary text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-finding-supported shrink-0" />
                      <span className="font-medium text-text-primary truncate">Grid peak generation recorded</span>
                    </div>
                    <span className="text-[10px] font-bold text-finding-supported">Supported</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-surface-secondary text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={13} className="text-finding-partial shrink-0" />
                      <span className="font-medium text-text-primary truncate">Metric reflected instantaneous hour, not average</span>
                    </div>
                    <span className="text-[10px] font-bold text-finding-partial">Contextual</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-surface-secondary text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle size={13} className="text-finding-contradicted shrink-0" />
                      <span className="font-medium text-text-primary truncate">Official annual target met</span>
                    </div>
                    <span className="text-[10px] font-bold text-finding-contradicted">Unverified</span>
                  </div>
                </div>

                {/* Side-by-side evidence preview inside mock */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="p-2 rounded bg-finding-supported-bg border border-finding-supported/20 text-finding-supported font-medium">
                    <span className="block font-bold">12 Supporting Citations</span>
                    Energy Ministry & IEA Records
                  </div>
                  <div className="p-2 rounded bg-finding-partial-bg border border-finding-partial/20 text-finding-partial font-medium">
                    <span className="block font-bold">4 Missing Contexts</span>
                    Seasonal Hydro Surplus factor
                  </div>
                </div>

                {/* Dossier footer */}
                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-text-tertiary">
                  <span>Confidence Level: HIGH (88%)</span>
                  <span className="text-brand-blue font-semibold flex items-center gap-0.5">
                    View Verification Graph &rarr;
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM STATEMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">The Information Crisis</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mt-1">
            Modern news makes verification almost impossible for individuals
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Layers size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Information Overload</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Headlines move faster than fact-checking desks can publish. Critical nuances, data caveats, and retraction notes get buried underneath viral distribution cycles.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Eye size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Source Confusion</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Press releases are repackaged as independent journalism. Without automated source provenance, distinguishing primary data from partisan commentary is exhausting.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue-light text-brand-blue flex items-center justify-center">
              <Compass size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Missing Context</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              The most dangerous falsehoods are not complete fabrications, but true facts cherry-picked without baseline denominators, historical timelines, or counter-evidence.
            </p>
          </Card>
        </div>
      </section>

      {/* 3. HOW TRUTHLENS WORKS: 4 NUMBERED STEPS */}
      <section className="bg-surface-secondary/70 py-16 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">The Engine</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mt-1">
              How TruthLens executes an autonomous investigation
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Submit Content',
                desc: 'Paste a suspicious headline, article URL, screenshot, or research paper.',
                icon: FileText,
              },
              {
                step: '02',
                title: 'Extract Claims',
                desc: 'The AI parses rhetorical prose into discrete, empirically falsifiable claims.',
                icon: GitBranch,
              },
              {
                step: '03',
                title: 'Multi-Source Retrieval',
                desc: 'Live web & academic engines gather supporting and contradictory primary sources.',
                icon: Database,
              },
              {
                step: '04',
                title: 'Structured Verdict',
                desc: 'Generates evidence graphs, narrative comparisons, and confidence-scored dossiers.',
                icon: Shield,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="bg-surface rounded-xl border border-border p-6 relative">
                  <span className="text-3xl font-black text-brand-blue/20 absolute top-4 right-4">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-lg bg-brand-blue-light text-brand-blue flex items-center justify-center mb-4">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary mb-1.5">{item.title}</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INVESTIGATION CAPABILITIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">Platform Features</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mt-1">
            Built for journalists, researchers, and rigorous truth-seekers
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Claim Decomposition',
              desc: 'Separates assertions of fact from opinions and rhetoric.',
              icon: Search,
            },
            {
              title: 'Evidence Retrieval',
              desc: 'Cross-checks with official repositories, journals, and news records.',
              icon: Database,
            },
            {
              title: 'Source Profiling',
              desc: 'Analyzes ownership, historical corrections, and domain credibility.',
              icon: Shield,
            },
            {
              title: 'Narrative Framing',
              desc: 'Compares how different outlets frame and omit details on the same event.',
              icon: Layers,
            },
            {
              title: 'Interactive Evidence Graph',
              desc: 'Visual node graph mapping claims directly to cited evidence.',
              icon: GitBranch,
            },
            {
              title: 'Event Chronology',
              desc: 'Reconstructs timelines from disparate articles into an accurate sequence.',
              icon: Calendar,
            },
            {
              title: 'Hindi & Regional Support',
              desc: 'Decomposes claims and retrieves evidence in English and Hindi.',
              icon: Languages,
            },
            {
              title: 'Export Dossiers',
              desc: 'Download publication-ready, citation-indexed PDF investigation reports.',
              icon: Download,
            },
          ].map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <Card key={idx} hover className="p-5 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand-blue-light text-brand-blue flex items-center justify-center">
                  <Icon size={16} />
                </div>
                <h4 className="text-sm font-bold text-text-primary">{cap.title}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{cap.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 5. EVIDENCE COMPARISON PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-surface rounded-2xl border border-border p-6 sm:p-10 shadow-card">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">
              Transparent Dials
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-text-primary mt-1">
              Side-by-side evidence juxtaposition
            </h3>
            <p className="text-xs text-text-secondary mt-1">
              Never take a black-box AI summary for granted. TruthLens places verifying and contradicting evidence side by side.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Supporting Box */}
            <div className="p-4 rounded-xl border border-finding-supported/30 bg-finding-supported-bg/50 space-y-3">
              <div className="flex items-center gap-2 text-finding-supported font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 size={16} />
                <span>Supporting Evidence Cited</span>
              </div>
              <div className="bg-surface p-3.5 rounded-lg border border-border shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">World Health Organization</span>
                  <span className="text-[10px] text-text-tertiary">Official Bulletin</span>
                </div>
                <p className="text-xs text-text-secondary italic">
                  "Controlled randomized evaluations across 12 countries demonstrated statistically significant efficacy."
                </p>
              </div>
              <div className="bg-surface p-3.5 rounded-lg border border-border shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Lancet Medical Review</span>
                  <span className="text-[10px] text-text-tertiary">Peer-Reviewed Study</span>
                </div>
                <p className="text-xs text-text-secondary italic">
                  "Aggregated meta-analysis confirmed safety margins within expected clinical parameters."
                </p>
              </div>
            </div>

            {/* Contradicting Box */}
            <div className="p-4 rounded-xl border border-finding-contradicted/30 bg-finding-contradicted-bg/50 space-y-3">
              <div className="flex items-center gap-2 text-finding-contradicted font-bold text-xs uppercase tracking-wider">
                <XCircle size={16} />
                <span>Contradicting / Missing Evidence</span>
              </div>
              <div className="bg-surface p-3.5 rounded-lg border border-border shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Independent Audit Committee</span>
                  <span className="text-[10px] text-text-tertiary">Audit Report</span>
                </div>
                <p className="text-xs text-text-secondary italic">
                  "Sample cohort was limited to healthy adult demographics; pediatric generalization claimed in viral headline was not studied."
                </p>
              </div>
              <div className="bg-surface p-3.5 rounded-lg border border-border shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">Press Release vs Paper Discrepancy</span>
                  <span className="text-[10px] text-text-tertiary">Methodology Note</span>
                </div>
                <p className="text-xs text-text-secondary italic">
                  "Headline exaggerated absolute risk reduction instead of relative change by a factor of 10x."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TRUST & TRANSPARENCY PRINCIPLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">Integrity Standards</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mt-1">
            Our 4 Non-Negotiable Transparency Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-5 space-y-2">
            <div className="text-brand-blue font-black text-lg">01</div>
            <h4 className="text-sm font-bold text-text-primary">No Invented Sources</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every citation links to an accessible primary URL or indexed academic registry. AI never generates hallucinated references.
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="text-brand-blue font-black text-lg">02</div>
            <h4 className="text-sm font-bold text-text-primary">No Political Scoring</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              We do not score parties, individuals, or political philosophies. Only verifiable factual propositions are investigated.
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="text-brand-blue font-black text-lg">03</div>
            <h4 className="text-sm font-bold text-text-primary">Open Evidence</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Users can inspect the exact text quotes, publication dates, and source metadata that led to every finding.
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="text-brand-blue font-black text-lg">04</div>
            <h4 className="text-sm font-bold text-text-primary">Limitations Disclosed</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every dossier explicitly identifies unverified angles, search limitations, and gaps where empirical proof was unavailable.
            </p>
          </Card>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-blue text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl relative overflow-hidden">
          {/* Subtle design elements */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-black/10 rounded-full blur-2xl pointer-events-none" />

          <span className="text-xs font-bold tracking-widest uppercase text-brand-blue-light/80 block">
            Truth Needs Evidence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Stop guessing the truth. <br />
            Inspect the evidence yourself.
          </h2>
          <p className="text-sm sm:text-base text-brand-blue-light/90 max-w-lg mx-auto leading-relaxed">
            Run an instant quick scan or deep investigation on any news article, viral claim, or document right now.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link to="/app/investigate">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white text-brand-blue hover:bg-surface-secondary border-none shadow-md font-bold"
                rightIcon={<ArrowRight size={16} />}
              >
                Launch Live Investigation
              </Button>
            </Link>
            <Link to="/demo">
              <Button
                variant="ghost"
                size="lg"
                className="text-white hover:bg-white/10 border border-white/20"
              >
                See Simulated Demos
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
