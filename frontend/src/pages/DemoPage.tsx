import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  GitBranch,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { DemoBanner } from '../components/ui/DemoBanner';
import { FindingBadge, ConfidenceBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ClaimCard } from '../features/investigation/ClaimCard';
import { EvidenceCard } from '../features/investigation/EvidenceCard';
import { TimelineView } from '../features/investigation/TimelineView';
import { EvidenceGraph } from '../features/investigation/EvidenceGraph';
import { DemoCase, FindingType, ConfidenceLevel, Investigation, Source, Claim } from '../types';
import { useDemoCases, useDemoCase } from '../services/api';

// Rich fallback demo cases matching backend definitions
const fallbackDemoCases: DemoCase[] = [
  {
    id: 'demo-case-1',
    title: "India's Population Surpassed China in 2023",
    claim: 'India officially overtook China as the most populous nation in the world in mid-2023.',
    verdict: 'SUPPORTED',
    confidence: 'HIGH',
    category: 'Demographics & Global Data',
    summary:
      'United Nations Department of Economic and Social Affairs (DESA) and World Bank statistical registries confirm India surpassed China in total population in April 2023, reaching approximately 1.428 billion citizens.',
    description:
      'Examine how primary census projections and international demographic registries corroborate this milestone.',
    investigation: {
      id: 'demo-case-1',
      session_id: 'demo-session',
      title: "India's Population Surpassed China in 2023",
      input_text: 'India officially overtook China as the most populous nation in the world in mid-2023 according to UN projections.',
      input_type: 'TEXT',
      mode: 'DEEP_INVESTIGATION',
      status: 'COMPLETED',
      finding: 'SUPPORTED',
      confidence: 'HIGH',
      executive_summary:
        'Official UN Population Division calculations and national census bureau indicators confirm that India surpassed China as the world’s most populous country in late April 2023. Multiple independent demographic models converge on this milestone.',
      key_findings: [
        'UN DESA released official press statement on April 24, 2023 designating the transition milestone.',
        'World Bank database updated national population indicators aligning with UN figures.',
        "China's National Bureau of Statistics recorded a negative net population growth of -850,000 for 2022.",
      ],
      limitations: 'Exact date is an actuarial projection based on sample surveys and mortality models, not a simultaneous physical census count.',
      language: 'en',
      is_demo: true,
      created_at: '2023-05-01T10:00:00Z',
      updated_at: '2023-05-01T10:05:00Z',
      claims: [
        {
          id: 'demo-c1-1',
          claim_text: 'India became the most populous country in the world in 2023.',
          finding: 'SUPPORTED',
          confidence: 'HIGH',
          explanation:
            'The UN Department of Economic and Social Affairs confirmed that by late April 2023, India’s population was estimated at 1,425,775,850, surpassing mainland China.',
          evidence: [
            {
              id: 'ev-1',
              source_id: 'src-1',
              relationship: 'SUPPORTS',
              quote: 'India is projected to surpass China as the world’s most populous country during the present month, April 2023.',
              explanation: 'Official United Nations press announcement establishing demographic crossover.',
              source: {
                id: 'src-1',
                title: 'UN DESA Policy Brief No. 153',
                url: 'https://www.un.org/development/desa/pd/news/india-surpass-china-pop-2023',
                publisher: 'United Nations DESA',
                source_type: 'OFFICIAL',
                credibility_score: 0.98,
                publish_date: '2023-04-24',
              },
            },
            {
              id: 'ev-2',
              source_id: 'src-2',
              relationship: 'SUPPORTS',
              quote: 'World Bank Open Data aggregates reflect India population crossing 1.428 billion in 2023.',
              explanation: 'World Bank economic and demographic indicators corroborated UN calculation.',
              source: {
                id: 'src-2',
                title: 'World Bank Population Total Indicator',
                url: 'https://data.worldbank.org/indicator/SP.POP.TOTL',
                publisher: 'The World Bank Group',
                source_type: 'GOVERNMENT',
                credibility_score: 0.96,
                publish_date: '2023-06-15',
              },
            },
          ],
        },
      ],
      sources: [
        {
          id: 'src-1',
          title: 'UN DESA Policy Brief No. 153',
          url: 'https://www.un.org/development/desa/pd/news/india-surpass-china-pop-2023',
          publisher: 'United Nations DESA',
          source_type: 'OFFICIAL',
          credibility_score: 0.98,
          publish_date: '2023-04-24',
          excerpt: 'By the end of April 2023, India’s population is projected to reach 1,425,775,850 people, matching and then surpassing the population of mainland China.',
        },
        {
          id: 'src-2',
          title: 'World Bank Population Total Indicator',
          url: 'https://data.worldbank.org/indicator/SP.POP.TOTL',
          publisher: 'The World Bank Group',
          source_type: 'GOVERNMENT',
          credibility_score: 0.96,
          publish_date: '2023-06-15',
          excerpt: 'Comparative national demographic series demonstrating crossover trajectory in Q2 2023.',
        },
      ],
      timeline: [
        {
          id: 'tl-1',
          date: 'January 2023',
          title: "China's Statistics Bureau Announces Population Contraction",
          description: "China's NBS reports the first annual population drop in six decades.",
          source_title: 'NBS Annual Report',
        },
        {
          id: 'tl-2',
          date: 'April 24, 2023',
          title: 'UN Declares India the Most Populous Nation',
          description: 'UN DESA issues demographic assessment declaring India has reached 1.428 billion.',
          source_title: 'UN Press Office',
        },
      ],
      graph_data: {
        nodes: [
          { id: 'inv', label: 'India Population Milestone', type: 'investigation' },
          { id: 'c1', label: 'India Surpassed China in 2023', type: 'claim' },
          { id: 's1', label: 'United Nations DESA Brief', type: 'source' },
          { id: 's2', label: 'World Bank Data Indicator', type: 'source' },
        ],
        edges: [
          { id: 'e1', source: 'inv', target: 'c1', type: 'mentions', label: 'investigates' },
          { id: 'e2', source: 's1', target: 'c1', type: 'supports', label: 'corroborates' },
          { id: 'e3', source: 's2', target: 'c1', type: 'supports', label: 'confirms' },
        ],
      },
    },
  },
  {
    id: 'demo-case-2',
    title: 'MMR Vaccine and Autism Causality Claim',
    claim: 'The MMR vaccine is scientifically proven to cause autism spectrum disorders in children.',
    verdict: 'CONTRADICTED',
    confidence: 'HIGH',
    category: 'Public Health & Medicine',
    summary:
      'Extensive epidemiological cohorts encompassing millions of children worldwide, including research by the CDC, WHO, and Cochrane, consistently show zero causal or correlative link between the MMR vaccine and autism.',
    description:
      'Trace how the retracted 1998 Wakefield paper was thoroughly discredited by global epidemiological consensus.',
    investigation: {
      id: 'demo-case-2',
      session_id: 'demo-session',
      title: 'MMR Vaccine and Autism Causality Claim',
      input_text: 'The MMR vaccine is scientifically proven to cause autism in young children.',
      input_type: 'TEXT',
      mode: 'DEEP_INVESTIGATION',
      status: 'COMPLETED',
      finding: 'CONTRADICTED',
      confidence: 'HIGH',
      executive_summary:
        'The claim that the MMR vaccine causes autism has been conclusively refuted by decades of international biomedical research. The original 1998 article was fully retracted by The Lancet after finding ethical fraud, data falsification, and undisclosed financial conflicts.',
      key_findings: [
        'Danish nationwide cohort study of 657,461 children showed MMR vaccination does not increase autism risk.',
        'The Lancet issued a formal total retraction of the 1998 paper in February 2010.',
        'Institute of Medicine (IOM) comprehensive review rejected a causal relationship between MMR and autism.',
      ],
      limitations: 'Public skepticism remains influenced by non-scientific social media discussions rather than empirical medical literature.',
      language: 'en',
      is_demo: true,
      created_at: '2023-01-10T08:00:00Z',
      updated_at: '2023-01-10T08:04:00Z',
      claims: [
        {
          id: 'demo-c2-1',
          claim_text: 'MMR vaccine causes autism spectrum disorders.',
          finding: 'CONTRADICTED',
          confidence: 'HIGH',
          explanation:
            'Over 25 independent global studies across multiple continents analyzing millions of children have found identical autism incidence rates in vaccinated and unvaccinated populations.',
          evidence: [
            {
              id: 'ev-201',
              source_id: 'src-201',
              relationship: 'CONTRADICTS',
              quote: 'The study strongly supports that MMR vaccination does not increase the risk for autism, does not trigger autism in susceptible children, and is not associated with clustering of autism cases after vaccination.',
              explanation: 'Nationwide Danish registry analysis published in Annals of Internal Medicine.',
              source: {
                id: 'src-201',
                title: 'Measles, Mumps, Rubella Vaccination and Autism: A Nationwide Cohort Study',
                url: 'https://www.acpjournals.org/doi/10.7326/M18-2101',
                publisher: 'Annals of Internal Medicine',
                source_type: 'ACADEMIC',
                credibility_score: 0.99,
                publish_date: '2019-04-16',
              },
            },
          ],
        },
      ],
      sources: [
        {
          id: 'src-201',
          title: 'Measles, Mumps, Rubella Vaccination and Autism: A Nationwide Cohort Study',
          url: 'https://www.acpjournals.org/doi/10.7326/M18-2101',
          publisher: 'Annals of Internal Medicine',
          source_type: 'ACADEMIC',
          credibility_score: 0.99,
          publish_date: '2019-04-16',
          excerpt: 'Cohort study evaluating 657,461 Danish children over 5 million person-years of follow-up.',
        },
      ],
      timeline: [
        {
          id: 'tl-201',
          date: 'February 1998',
          title: 'Wakefield publishes flawed 12-patient case series in Lancet',
          description: 'Paper speculates on gastrointestinal link without randomized controls.',
          source_title: 'The Lancet',
        },
        {
          id: 'tl-202',
          date: 'February 2010',
          title: 'The Lancet Issues Complete Formal Retraction',
          description: 'Editor-in-chief cites false statements and ethical violations identified by General Medical Council.',
          source_title: 'The Lancet Retraction Notice',
        },
      ],
      graph_data: {
        nodes: [
          { id: 'inv', label: 'MMR Vaccine Investigation', type: 'investigation' },
          { id: 'c1', label: 'MMR Causes Autism', type: 'claim' },
          { id: 's1', label: 'Annals Cohort Study (657k)', type: 'source' },
        ],
        edges: [
          { id: 'e1', source: 'inv', target: 'c1', type: 'mentions' },
          { id: 'e2', source: 's1', target: 'c1', type: 'contradicts', label: 'refutes' },
        ],
      },
    },
  },
  {
    id: 'demo-case-3',
    title: 'Chocolate Causes Rapid Weight Loss Claim',
    claim: 'Eating dark chocolate every day causes you to lose weight faster than dieting alone.',
    verdict: 'MISLEADING',
    confidence: 'HIGH',
    category: 'Nutrition & P-Hacking',
    summary:
      'The viral headline originated from a deliberately p-hacked sting study created by science journalist John Bohannon to demonstrate how poor nutrition journalism amplifies bogus junk science without scrutiny.',
    description:
      'Discover how statistical p-hacking and 16 measured variables produced a fake correlation that fooled international tabloids.',
    investigation: {
      id: 'demo-case-3',
      session_id: 'demo-session',
      title: 'Chocolate Causes Rapid Weight Loss Claim',
      input_text: 'Scientists discover eating dark chocolate every day accelerates weight loss by 10%.',
      input_type: 'TEXT',
      mode: 'DEEP_INVESTIGATION',
      status: 'COMPLETED',
      finding: 'MISLEADING',
      confidence: 'HIGH',
      executive_summary:
        'The assertion that daily chocolate consumption causes weight loss was the result of an intentional hoax designed to expose widespread scientific illiteracy in viral media. Researchers tested 18 distinct variables across only 15 participants, guaranteeing a statistically significant false positive (p-hacking).',
      key_findings: [
        'The study measured 18 variables with only 15 participants, creating high statistical probability of random significance.',
        'Author John Bohannon publicly revealed the sting in an expose published on io9.',
        'Major international media outlets published the headline without reading the methodology or questioning sample size.',
      ],
      limitations: 'High-cocoa polyphenol extracts do show minor cardiovascular biomarker effects in distinct clinical trials, which was conflated with commercial candy weight loss.',
      language: 'en',
      is_demo: true,
      created_at: '2023-03-15T12:00:00Z',
      updated_at: '2023-03-15T12:06:00Z',
      claims: [
        {
          id: 'demo-c3-1',
          claim_text: 'Eating chocolate daily causes significant weight loss.',
          finding: 'MISLEADING',
          confidence: 'HIGH',
          explanation:
            'The study used deliberately flawed statistical methodology (p-hacking) without controlling for family-wise error rate, rendering the reported correlation meaningless.',
          evidence: [
            {
              id: 'ev-301',
              source_id: 'src-301',
              relationship: 'CONTRADICTS',
              quote: 'I fooled millions into thinking chocolate helps weight loss. Here is how.',
              explanation: 'The lead investigator published an exhaustive post-mortem of how the fake study was engineered.',
              source: {
                id: 'src-301',
                title: 'I Fooled Millions Into Thinking Chocolate Helps Weight Loss',
                url: 'https://io9.gizmodo.com/i-fooled-millions-into-thinking-chocolate-helps-weight-1707251800',
                publisher: 'io9 / Gawker Media',
                source_type: 'NEWS',
                credibility_score: 0.92,
                publish_date: '2015-05-27',
              },
            },
          ],
        },
      ],
      sources: [
        {
          id: 'src-301',
          title: 'I Fooled Millions Into Thinking Chocolate Helps Weight Loss',
          url: 'https://io9.gizmodo.com/i-fooled-millions-into-thinking-chocolate-helps-weight-1707251800',
          publisher: 'io9 / Gawker Media',
          source_type: 'NEWS',
          credibility_score: 0.92,
          publish_date: '2015-05-27',
          excerpt: 'If you measure a large number of things about a small number of people, you are almost guaranteed to get a statistically significant result.',
        },
      ],
      timeline: [
        {
          id: 'tl-301',
          date: 'March 2015',
          title: 'Fake paper published in predatory open access journal',
          description: 'Institute for Diet and Health publishes paper with zero peer-review oversight.',
          source_title: 'International Archives of Medicine',
        },
        {
          id: 'tl-302',
          date: 'May 27, 2015',
          title: 'Author publishes full confession and sting explanation',
          description: 'Exposes how Bild, Daily Mail, and television channels reprinted the hoax verbatim.',
          source_title: 'Gizmodo / io9 Expose',
        },
      ],
      graph_data: {
        nodes: [
          { id: 'inv', label: 'Chocolate Weight Loss Study', type: 'investigation' },
          { id: 'c1', label: 'Chocolate Accelerates Weight Loss', type: 'claim' },
          { id: 's1', label: 'Author Sting Confession Expose', type: 'source' },
        ],
        edges: [
          { id: 'e1', source: 'inv', target: 'c1', type: 'mentions' },
          { id: 'e2', source: 's1', target: 'c1', type: 'contradicts', label: 'exposes hoax' },
        ],
      },
    },
  },
];

function normalizeServerDetail(detail: any, fallback: Investigation): Investigation {
  if (!detail || !detail.title) return fallback;

  const sourceMap = new Map<string, Source>();
  const claims: Claim[] = (detail.claims || []).map((c: any, idx: number) => {
    const evidence = (c.evidence_links || []).map((ev: any) => {
      if (ev.source && !sourceMap.has(ev.source.id)) {
        sourceMap.set(ev.source.id, {
          id: ev.source.id,
          url: ev.source.url,
          title: ev.source.title,
          publisher: ev.source.publisher,
          publish_date: ev.source.published_at ? String(ev.source.published_at).slice(0, 10) : undefined,
          source_type: (String(ev.source.source_type || 'OTHER').toUpperCase()) as Source['source_type'],
          excerpt: ev.source.excerpt,
          domain: ev.source.domain,
        });
      }
      return {
        id: ev.id,
        claim_id: ev.claim_id,
        source_id: ev.source_id,
        source: ev.source ? sourceMap.get(ev.source.id) : undefined,
        relationship: (String(ev.relationship || 'CONTEXT').toUpperCase()) as any,
        explanation: ev.explanation || '',
        strength: ev.relevance_score,
      };
    });

    return {
      id: c.id,
      investigation_id: c.investigation_id,
      claim_text: c.text || c.claim_text || '',
      finding: (c.finding || 'UNVERIFIED') as FindingType,
      confidence: (String(c.confidence || 'MEDIUM').toUpperCase()) as ConfidenceLevel,
      explanation: c.explanation || '',
      order_index: idx,
      evidence,
    };
  });

  const sources = Array.from(sourceMap.values());
  const timeline = (detail.timeline_events || []).map((ev: any) => ({
    id: ev.id,
    investigation_id: ev.investigation_id,
    date: ev.event_date || 'Undated',
    title: (ev.event_description || '').slice(0, 64),
    description: ev.event_description || '',
    source_url: ev.source?.url,
    source_title: ev.source?.title,
  }));

  const graphNodes = [
    { id: 'inv', label: detail.title, type: 'investigation' as const },
    ...claims.map((c, i) => ({
      id: c.id || `c${i}`,
      label: c.claim_text.slice(0, 48),
      type: 'claim' as const,
    })),
    ...sources.map((s, i) => ({
      id: s.id || `s${i}`,
      label: s.title.slice(0, 48),
      type: 'source' as const,
    })),
  ];

  const graphEdges = [
    ...claims.map((c, i) => ({
      id: `e-inv-${i}`,
      source: 'inv',
      target: c.id || `c${i}`,
      type: 'mentions' as const,
    })),
    ...claims.flatMap((c, ci) =>
      (c.evidence || []).map((ev, ei) => ({
        id: `e-ev-${ci}-${ei}`,
        source: ev.source_id,
        target: c.id || `c${ci}`,
        type: (ev.relationship === 'SUPPORTS'
          ? 'supports'
          : ev.relationship === 'CONTRADICTS'
          ? 'contradicts'
          : 'provides_context') as 'supports' | 'contradicts' | 'provides_context',
        label: ev.relationship.toLowerCase(),
      }))
    ),
  ];

  return {
    id: detail.id,
    session_id: detail.session_id || 'demo-session',
    title: detail.title,
    input_text: detail.original_input || fallback.input_text,
    input_type: (String(detail.input_type || 'TEXT').toUpperCase()) as Investigation['input_type'],
    mode: (String(detail.investigation_mode || 'DEEP_INVESTIGATION').toUpperCase()) as Investigation['mode'],
    status: (String(detail.status || 'COMPLETED').toUpperCase()) as Investigation['status'],
    finding: (detail.overall_finding || fallback.finding) as FindingType,
    confidence: (String(detail.confidence_level || fallback.confidence).toUpperCase()) as ConfidenceLevel,
    executive_summary: detail.executive_summary || fallback.executive_summary,
    key_findings: fallback.key_findings,
    limitations: detail.limitations || fallback.limitations,
    language: detail.language || 'en',
    is_demo: true,
    created_at: detail.created_at || fallback.created_at,
    updated_at: detail.updated_at || fallback.updated_at,
    claims: claims.length > 0 ? claims : fallback.claims,
    sources: sources.length > 0 ? sources : fallback.sources,
    timeline: timeline.length > 0 ? timeline : fallback.timeline,
    graph_data: claims.length > 0 ? { nodes: graphNodes, edges: graphEdges } : fallback.graph_data,
  };
}

export const DemoPage: React.FC = () => {
  const { data: serverCases } = useDemoCases();

  const cases: DemoCase[] =
    serverCases && serverCases.length > 0
      ? serverCases.map((sc: any, idx: number) => {
          const fallback = fallbackDemoCases[idx] || fallbackDemoCases[0];
          // If server already returned the frontend DemoCase shape, keep it; otherwise adapt backend DemoCaseSchema
          if (sc.investigation) return sc as DemoCase;
          return {
            id: sc.id,
            title: sc.title || fallback.title,
            claim: sc.sample_input || fallback.claim,
            verdict: (sc.expected_finding || fallback.verdict) as FindingType,
            confidence: (String(sc.expected_confidence || fallback.confidence).toUpperCase()) as ConfidenceLevel,
            category: sc.category || fallback.category,
            summary: sc.description || fallback.summary,
            description: sc.description || fallback.description,
            investigation: fallback.investigation,
          };
        })
      : fallbackDemoCases;

  const [activeCaseId, setActiveCaseId] = useState<string>(cases[0].id);
  const [activeTab, setActiveTab] = useState<'overview' | 'claims' | 'evidence' | 'sources' | 'graph'>('overview');

  const currentIndex = Math.max(
    0,
    cases.findIndex((c) => c.id === activeCaseId)
  );
  const currentCase = cases[currentIndex] || cases[0];
  const isServerCase = Boolean(serverCases && serverCases.length > 0);
  const { data: serverDetail } = useDemoCase(isServerCase ? currentCase.id : undefined);

  const fallbackInv = (fallbackDemoCases[currentIndex] || fallbackDemoCases[0]).investigation;
  const investigation = serverDetail
    ? normalizeServerDetail(serverDetail, fallbackInv)
    : currentCase.investigation || fallbackInv;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <DemoBanner />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
            Interactive Testbed
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight mt-0.5">
            Demonstration Investigations
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Test TruthLens with pre-calculated, verified datasets without requiring any external search or Gemini API keys.
          </p>
        </div>

        <Link to="/app/investigate">
          <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
            Run Live Investigation
          </Button>
        </Link>
      </div>

      {/* Case Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cases.map((c) => {
          const isSelected = c.id === currentCase.id;
          return (
            <div
              key={c.id}
              onClick={() => {
                setActiveCaseId(c.id);
                setActiveTab('overview');
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'bg-surface border-brand-blue shadow-card ring-2 ring-brand-blue/20'
                  : 'bg-surface-secondary/60 border-border hover:bg-surface hover:border-border-strong'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                  {c.category}
                </span>
                <FindingBadge finding={c.verdict} size="sm" />
              </div>
              <h3 className="text-sm font-bold text-text-primary line-clamp-1">{c.title}</h3>
              <p className="text-xs text-text-secondary line-clamp-2 mt-1 leading-relaxed">
                {c.claim}
              </p>
            </div>
          );
        })}
      </div>

      {/* Active Case Details Card */}
      <Card className="p-6 space-y-6">
        {/* Case Title & Executive Summary */}
        <div className="space-y-3 pb-6 border-b border-border">
          <div className="flex flex-wrap items-center gap-3">
            <FindingBadge finding={investigation.finding} size="lg" />
            <ConfidenceBadge confidence={investigation.confidence} size="md" />
            <span className="text-xs text-text-tertiary">
              Language: {investigation.language?.toUpperCase() || 'EN'} &bull; Deep Pipeline
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-text-primary leading-snug">
            "{investigation.title}"
          </h2>

          <div className="bg-surface-secondary/70 p-4 rounded-xl border border-border space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary block">
              Executive Synthesis
            </span>
            <p className="text-xs sm:text-sm text-text-primary leading-relaxed">
              {investigation.executive_summary}
            </p>
          </div>
        </div>

        {/* Dossier Tabs */}
        <div className="flex items-center gap-2 border-b border-border overflow-x-auto pb-px">
          {[
            { id: 'overview', label: 'Key Findings' },
            { id: 'claims', label: `Claims (${investigation.claims?.length || 0})` },
            { id: 'evidence', label: 'Evidence Juxtaposition' },
            { id: 'sources', label: `Sources (${investigation.sources?.length || 0})` },
            { id: 'graph', label: 'Interactive Graph' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-brand-blue text-brand-blue bg-brand-blue-light/30'
                  : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Panels */}
        <div className="pt-2">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {investigation.key_findings && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                    Core Verified Findings
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {investigation.key_findings.map((kf, i) => (
                      <div
                        key={i}
                        className="p-3.5 bg-surface-secondary rounded-lg border border-border text-xs leading-relaxed text-text-primary space-y-1"
                      >
                        <span className="w-5 h-5 rounded-full bg-brand-blue text-white text-[10px] font-bold inline-flex items-center justify-center mr-1.5">
                          {i + 1}
                        </span>
                        <span>{kf}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {investigation.timeline && investigation.timeline.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                    Event Chronology
                  </h4>
                  <TimelineView events={investigation.timeline} />
                </div>
              )}

              {/* Limitations */}
              {investigation.limitations && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800 block">
                    Disclosed Limitations & Caveats
                  </span>
                  <p>{investigation.limitations}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CLAIMS */}
          {activeTab === 'claims' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {(investigation.claims || []).map((claim, idx) => (
                <ClaimCard key={claim.id || idx} claim={claim} index={idx} initiallyExpanded={true} />
              ))}
            </div>
          )}

          {/* TAB 3: EVIDENCE */}
          {activeTab === 'evidence' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-150">
              {investigation.sources.map((src, i) => (
                <EvidenceCard
                  key={src.id || i}
                  source={src}
                  evidence={investigation.claims?.[0]?.evidence?.find((e) => e.source_id === src.id)}
                />
              ))}
            </div>
          )}

          {/* TAB 4: SOURCES */}
          {activeTab === 'sources' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              {investigation.sources.map((src, i) => (
                <div
                  key={src.id || i}
                  className="p-4 bg-surface rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-card transition-shadow"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-surface-secondary text-text-secondary border border-border">
                        {src.source_type}
                      </span>
                      {src.publish_date && (
                        <span className="text-xs text-text-tertiary">{src.publish_date}</span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-text-primary">{src.title}</h4>
                    {src.excerpt && (
                      <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                        {src.excerpt}
                      </p>
                    )}
                  </div>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline shrink-0"
                    >
                      <span>Visit Source</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: GRAPH */}
          {activeTab === 'graph' && (
            <div className="animate-in fade-in duration-150">
              <EvidenceGraph data={investigation.graph_data} />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
