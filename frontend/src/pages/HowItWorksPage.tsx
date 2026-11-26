import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Database,
  Brain,
  CheckCircle,
  FileDown,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const HowItWorksPage: React.FC = () => {
  const stages = [
    {
      num: '01',
      title: 'Input Processing & Sanitization',
      icon: FileText,
      description:
        'When you submit raw text, a news article URL, or an uploaded document/image, TruthLens extracts clean text, strips advertising fluff, checks for SSRF vulnerabilities, and parses OCR data if an image is provided.',
      details: [
        'Safe HTTP fetching with SSRF boundary guards',
        'Automatic optical character recognition for screenshots',
        'Format normalization for English and Hindi text',
      ],
    },
    {
      num: '02',
      title: 'Claim Decomposition',
      icon: Brain,
      description:
        'Articles often mix empirical claims with emotional rhetoric. TruthLens uses LLM reasoning to decompose paragraphs into discrete, verifiable propositions.',
      details: [
        'Separates opinions and value judgments from factual assertions',
        'Identifies verifiable dates, statistics, causality, and attributions',
        'Assigns unique claim IDs for granular cross-examination',
      ],
    },
    {
      num: '03',
      title: 'Autonomous Evidence Retrieval',
      icon: Database,
      description:
        'For each extracted claim, our multi-tier retrieval engine issues targeted, objective search queries across DuckDuckGo, Tavily, and Brave Search indexes.',
      details: [
        'Prioritizes primary government records, academic databases, and verified fact-checks',
        'Retrieves exact page excerpts and full-text context',
        'Maintains strict provenance tracking—no synthetic URLs',
      ],
    },
    {
      num: '04',
      title: 'Cross-Source Evidence Evaluation',
      icon: Layers,
      description:
        'Retrieved evidence is analyzed against the claim. The engine tests whether citations directly support, contradict, qualify, or contextualize the original assertion.',
      details: [
        'Quote verification against original source documents',
        'Denominator and statistical context checking',
        'Temporal verification to detect recycled or outdated news',
      ],
    },
    {
      num: '05',
      title: 'Verdict & Confidence Classification',
      icon: CheckCircle,
      description:
        'Every claim receives one of 6 standardized verdicts along with an empirical confidence level based on source credibility, consensus, and evidence density.',
      details: [
        'SUPPORTED, PARTIALLY SUPPORTED, CONTRADICTED, MISLEADING, UNVERIFIED, OPINION',
        'Confidence score factoring source independence and peer consensus',
        'Explicit callouts of missing evidence or paywall limitations',
      ],
    },
    {
      num: '06',
      title: 'Report Synthesis & Graph Generation',
      icon: FileDown,
      description:
        'The investigation compiles into an interactive dossier featuring an evidence relationship graph, chronological timeline, AI copilot, and downloadable PDF report.',
      details: [
        'Interactive ReactFlow graph linking claims to citations',
        'Chronological event reconstruction',
        'Evidence-grounded follow-up query engine',
      ],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">
          System Architecture
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          How TruthLens Works
        </h1>
        <p className="text-base text-text-secondary max-w-2xl mx-auto leading-relaxed">
          The 6-stage autonomous investigative pipeline engineered to verify claims, trace evidence, and expose misleading framing with mathematical rigor.
        </p>
      </div>

      {/* Pipeline Diagram / Stages */}
      <div className="space-y-6">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <Card key={stage.num} className="p-6 sm:p-8 hover:shadow-card-hover transition-all">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-1 flex items-center md:flex-col gap-3">
                  <span className="text-2xl font-black text-brand-blue">{stage.num}</span>
                  <div className="w-10 h-10 rounded-xl bg-brand-blue-light text-brand-blue flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-2">
                  <h3 className="text-lg font-bold text-text-primary">{stage.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{stage.description}</p>
                </div>

                <div className="md:col-span-4 bg-surface-secondary/70 p-4 rounded-xl border border-border/70 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary block">
                    Key Safeguards
                  </span>
                  <ul className="space-y-1.5 text-xs text-text-secondary">
                    {stage.details.map((detail, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-1.5">
                        <span className="text-brand-blue font-bold shrink-0">&bull;</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* CTA Box */}
      <div className="bg-surface-secondary rounded-2xl border border-border p-8 text-center space-y-4">
        <h3 className="text-xl font-bold text-text-primary">Ready to test the pipeline?</h3>
        <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto">
          Start an investigation or review verified demo cases in action.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/app/investigate">
            <Button variant="primary" rightIcon={<ArrowRight size={14} />}>
              Start Investigating
            </Button>
          </Link>
          <Link to="/demo">
            <Button variant="secondary">Explore Demo Cases</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
