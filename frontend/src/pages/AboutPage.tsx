import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Eye, Users, FileCheck, ArrowRight, HeartHandshake, Compass } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">Our Mission</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          About TruthLens
        </h1>
        <p className="text-base text-text-secondary max-w-2xl mx-auto leading-relaxed">
          TruthLens is an autonomous investigative intelligence platform built to restore empirical clarity, protect public discourse from viral distortion, and provide accessible evidence tools to all citizens.
        </p>
      </div>

      {/* Story & Philosophy */}
      <div className="space-y-6 text-sm text-text-secondary leading-relaxed">
        <Card className="p-8 space-y-4">
          <h2 className="text-xl font-bold text-text-primary">Why We Built TruthLens</h2>
          <p>
            The modern internet does not lack information—it lacks verifiable provenance. Every day, millions of people read headlines designed to provoke outrage rather than convey truth. Even diligent readers rarely have 30 minutes to verify primary research papers, check statistical baselines, or cross-reference competing media outlets.
          </p>
          <p>
            Traditional fact-checking organizations do vital work, but they are bottlenecked by human bandwidth and often accused of editorial subjectivity. TruthLens changes this equation by shifting the model from <em>authoritarian adjudication</em> ("Trust us, this is false") to <em>transparent evidence delivery</em> ("Here are the raw sources and quotes; see for yourself").
          </p>
        </Card>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue-light text-brand-blue flex items-center justify-center">
              <Eye size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Radical Transparency</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every verdict links directly to open web sources with verified quotes, domain credibility indicators, and clear reasoning paths.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Shield size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Strict Neutrality</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              TruthLens does not evaluate moral ideologies or partisan stances. We isolate verifiable factual claims and test them against empirical datasets.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users size={20} />
            </div>
            <h3 className="text-base font-bold text-text-primary">Universal Access</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Investigative capabilities previously reserved for high-end newsrooms are accessible to anyone with a browser—no login or paywall required.
            </p>
          </Card>
        </div>

        {/* Disclaimer / Epistemic Humility */}
        <div className="bg-surface-secondary border border-border rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
            <Compass size={16} className="text-brand-blue" />
            <span>Epistemic Humility & Platform Disclaimer</span>
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed">
            TruthLens is an investigative tool designed to assist human critical thinking, not replace it. Real-world events are multifaceted, and new evidence emerges continuously. We assign confidence scores reflecting evidence density and encourage users to read all primary citations before forming definitive conclusions.
          </p>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="text-center pt-4">
        <Link to="/app/dashboard">
          <Button variant="primary" size="lg" rightIcon={<ArrowRight size={16} />}>
            Open TruthLens Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
