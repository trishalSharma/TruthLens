import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Globe,
  Upload,
  Zap,
  Sparkles,
  ArrowRight,
  Shield,
  Languages,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { TextInput, TextArea, Select } from '../components/ui/Input';
import { quickScan, deepInvestigation, uploadFile } from '../services/api';
import { getSessionId } from '../utils/session';
import { InvestigationMode, InputType } from '../types';

export const InvestigationInput: React.FC = () => {
  const navigate = useNavigate();
  const sessionId = getSessionId();

  const [inputType, setInputType] = useState<'text' | 'url' | 'upload'>('text');
  const [inputText, setInputText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mode, setMode] = useState<InvestigationMode>('DEEP_INVESTIGATION');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let content = inputText.trim();

    if (inputType === 'url') {
      if (!urlInput.trim()) {
        setError('Please provide a valid URL to examine.');
        return;
      }
      content = urlInput.trim();
    } else if (inputType === 'upload') {
      if (!selectedFile) {
        setError('Please choose a PDF or image file to upload.');
        return;
      }
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        const uploadRes = await uploadFile(formData);
        content = uploadRes.text || `Document: ${uploadRes.filename}`;
      } catch (err: any) {
        setIsLoading(false);
        setError('Failed to extract content from file. Please ensure the file is not password protected.');
        return;
      }
    } else {
      if (!content) {
        setError('Please enter a claim or news article text.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === 'QUICK_SCAN') {
        const res = await quickScan({
          claim: content,
          session_id: sessionId,
          language,
        });
        navigate(`/app/investigations/${res.id}`);
      } else {
        const mappedInputType: InputType =
          inputType === 'url' ? 'URL' : inputType === 'upload' ? 'FILE' : 'TEXT';
        const res = await deepInvestigation({
          input_text: content,
          input_type: mappedInputType,
          session_id: sessionId,
          language,
          url: inputType === 'url' ? urlInput : undefined,
        });
        navigate(`/app/investigations/${res.id}`);
      }
    } catch (err: any) {
      console.error('Error starting investigation:', err);
      const detail = err?.response?.data?.detail || err?.message || 'Failed to run investigation. Please ensure the backend server is running.';
      setError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-150">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
          Initiate New Investigation
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Submit questionable headlines, articles, or documents to the autonomous 6-stage verification engine.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Input Type Selector Cards */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider">
            1. Select Input Source Format
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'text', title: 'Text / Headline', icon: FileText, desc: 'Paste text or article paragraphs' },
              { id: 'url', title: 'Article URL', icon: Globe, desc: 'Fetch directly from a public news link' },
              { id: 'upload', title: 'File Upload', icon: Upload, desc: 'Upload PDF report or image screenshot' },
            ].map((fmt) => {
              const Icon = fmt.icon;
              const isSelected = inputType === fmt.id;
              return (
                <div
                  key={fmt.id}
                  onClick={() => setInputType(fmt.id as any)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-brand-blue-light/40 border-brand-blue ring-2 ring-brand-blue/20 text-brand-blue'
                      : 'bg-surface border-border hover:bg-surface-secondary text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5 font-bold text-sm">
                    <Icon size={16} />
                    <span>{fmt.title}</span>
                  </div>
                  <p className="text-xs text-text-secondary">{fmt.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Input Fields */}
        <Card className="p-6 space-y-4">
          <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider">
            2. Content Payload
          </label>

          {inputType === 'text' && (
            <TextArea
              rows={6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste the claim, viral post, or news excerpt here. Example:
'The Ministry of Health announced that water fluoridation has been discontinued nationwide due to new clinical toxicity studies.'"
              helperText="Tip: You can paste multiple sentences or full article excerpts. TruthLens will decompose them into discrete verifiable claims."
            />
          )}

          {inputType === 'url' && (
            <div className="space-y-2">
              <TextInput
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example-news.com/articles/breaking-report"
                leftIcon={<Globe size={16} />}
                helperText="Enter the full article URL. TruthLens validates domains and strips tracking parameters."
              />
            </div>
          )}

          {inputType === 'upload' && (
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center space-y-3 bg-surface-secondary/30">
              <Upload size={32} className="mx-auto text-brand-blue" />
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  {selectedFile ? selectedFile.name : 'Upload Document or Screenshot'}
                </p>
                <p className="text-xs text-text-tertiary mt-1">Supports PDF (up to 10MB), PNG, JPG</p>
              </div>
              <input
                type="file"
                id="doc-upload"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => e.target.files && setSelectedFile(e.target.files[0])}
                className="hidden"
              />
              <label
                htmlFor="doc-upload"
                className="inline-block cursor-pointer px-4 py-2 rounded-lg bg-surface border border-border text-xs font-semibold text-brand-blue hover:bg-surface-secondary transition-colors"
              >
                {selectedFile ? 'Change File' : 'Select File'}
              </label>
            </div>
          )}
        </Card>

        {/* Investigation Mode & Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Mode Selector */}
          <Card className="p-5 space-y-3">
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider">
              3. Verification Depth
            </label>
            <div className="space-y-2">
              <label
                onClick={() => setMode('QUICK_SCAN')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  mode === 'QUICK_SCAN'
                    ? 'bg-brand-blue-light/30 border-brand-blue'
                    : 'bg-surface border-border hover:bg-surface-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="invMode"
                  checked={mode === 'QUICK_SCAN'}
                  onChange={() => setMode('QUICK_SCAN')}
                  className="mt-0.5 text-brand-blue"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                    <Zap size={14} className="text-amber-500" />
                    <span>Quick Claim Scan (~30s)</span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Fast consensus search for simple assertions & social media headlines.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setMode('DEEP_INVESTIGATION')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  mode === 'DEEP_INVESTIGATION'
                    ? 'bg-brand-blue-light/30 border-brand-blue'
                    : 'bg-surface border-border hover:bg-surface-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="invMode"
                  checked={mode === 'DEEP_INVESTIGATION'}
                  onChange={() => setMode('DEEP_INVESTIGATION')}
                  className="mt-0.5 text-brand-blue"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                    <Sparkles size={14} className="text-brand-blue" />
                    <span>Deep Dossier (~2m)</span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Full multi-claim extraction, evidence graph, framing comparison & chronology.
                  </p>
                </div>
              </label>
            </div>
          </Card>

          {/* Language Selector */}
          <Card className="p-5 space-y-3">
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider">
              4. Analysis Language
            </label>
            <div className="space-y-2">
              <label
                onClick={() => setLanguage('en')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  language === 'en'
                    ? 'bg-brand-blue-light/30 border-brand-blue'
                    : 'bg-surface border-border hover:bg-surface-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="langSelect"
                  checked={language === 'en'}
                  onChange={() => setLanguage('en')}
                  className="mt-0.5 text-brand-blue"
                />
                <div>
                  <span className="text-xs font-bold text-text-primary">English (Default)</span>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Search global international news agencies, English journals & public archives.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setLanguage('hi')}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  language === 'hi'
                    ? 'bg-brand-blue-light/30 border-brand-blue'
                    : 'bg-surface border-border hover:bg-surface-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="langSelect"
                  checked={language === 'hi'}
                  onChange={() => setLanguage('hi')}
                  className="mt-0.5 text-brand-blue"
                />
                <div>
                  <span className="text-xs font-bold text-text-primary">Hindi / हिन्दी</span>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Bilingual query expansion across Hindi national press and state records.
                  </p>
                </div>
              </label>
            </div>
          </Card>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-text-tertiary">
            Runs autonomously with open-source search & Gemini AI
          </span>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            rightIcon={<ArrowRight size={16} />}
          >
            Start Investigation
          </Button>
        </div>
      </form>
    </div>
  );
};
