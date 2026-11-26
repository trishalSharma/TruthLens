import React from 'react';
import { Shield, Lock, EyeOff, Server, AlertTriangle } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold text-brand-blue uppercase tracking-wider">
          Security & Limitations
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          Privacy Policy & Epistemic Boundaries
        </h1>
        <p className="text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
          How TruthLens protects your inputs, manages ephemeral guest sessions, and discloses inherent system limitations.
        </p>
      </div>

      <div className="space-y-6">
        {/* Guest Session Privacy */}
        <Card className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue-light text-brand-blue flex items-center justify-center">
              <EyeOff size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Ephemeral Guest Sessions</h2>
              <p className="text-xs text-text-secondary">No user registration or tracking cookies required</p>
            </div>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            TruthLens is built around anonymous guest sessions. When you visit the app, a random UUID is created in your browser’s <code className="bg-surface-secondary px-1 py-0.5 rounded text-text-primary font-mono text-xs">localStorage</code>. This session key groups your investigations in history and analytics without tying your activity to an email, IP address, or digital identity.
          </p>
          <p className="text-sm text-text-secondary leading-relaxed">
            You can clear your session at any time from the Settings tab, which instantly severs access to previous records from your browser.
          </p>
        </Card>

        {/* File and URL Processing Security */}
        <Card className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Lock size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Data Transmission & File Security</h2>
              <p className="text-xs text-text-secondary">Strict boundary protections against data exfiltration</p>
            </div>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            When you enter an external URL or upload a PDF / screenshot:
          </p>
          <ul className="space-y-2 text-xs text-text-secondary pl-2">
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-bold">&bull;</span>
              <span><strong>SSRF Protection:</strong> Outgoing fetch requests restrict access to public web destinations only, blocking loopback and private IP networks.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-bold">&bull;</span>
              <span><strong>Encrypted In-Transit:</strong> All communication between browser, backend engine, and search providers occurs over encrypted TLS/HTTPS.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-bold">&bull;</span>
              <span><strong>No Model Training:</strong> Your uploaded documents and custom investigative queries are not ingested to train proprietary public LLMs.</span>
            </li>
          </ul>
        </Card>

        {/* Known Limitations */}
        <Card className="p-6 sm:p-8 space-y-4 border-amber-200 bg-amber-500/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-950">System Limitations & Epistemic Gaps</h2>
              <p className="text-xs text-amber-800">Clear disclosure of what TruthLens cannot do</p>
            </div>
          </div>
          <div className="space-y-2 text-xs text-amber-900 leading-relaxed">
            <p>
              TruthLens is an automated assistant. Users should consider these boundaries when reading dossiers:
            </p>
            <ul className="space-y-1.5 pl-3 list-disc">
              <li><strong>Paywalls & Private Databases:</strong> The engine cannot bypass paywalled news sites or proprietary academic databases that require authenticated logins.</li>
              <li><strong>Breaking Fast-Moving Events:</strong> In the first minutes of an unfolding crisis, web indices often contain rumor cascades before official corroboration is established.</li>
              <li><strong>Subjective Morality:</strong> TruthLens cannot arbitrate ethical or religious questions that do not hinge on falsifiable empirical facts.</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
};
