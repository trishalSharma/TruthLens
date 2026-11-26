import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, Shield, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const PublicLayout: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'How It Works', href: '/how-it-works' },
    { name: 'Methodology', href: '/methodology' },
    { name: 'About', href: '/about' },
    { name: 'Demo Cases', href: '/demo' },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col text-text-primary antialiased selection:bg-brand-blue-light selection:text-brand-blue-dark">
      {/* Sticky Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-border/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center text-white font-extrabold text-base shadow-sm">
              TL
            </div>
            <span className="font-extrabold text-xl tracking-tight text-text-primary">
              Truth<span className="text-brand-blue">Lens</span>
            </span>
          </Link>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive ? 'text-brand-blue font-semibold' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Right Action Button */}
          <div className="flex items-center gap-3">
            <Link to="/app/dashboard">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
                Launch App
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-surface-secondary border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-md bg-brand-blue flex items-center justify-center text-white font-bold text-sm">
                  TL
                </div>
                <span className="font-extrabold text-lg tracking-tight">
                  Truth<span className="text-brand-blue">Lens</span>
                </span>
              </Link>
              <p className="text-xs text-text-secondary leading-relaxed">
                Autonomous investigative intelligence platform. Unpacking claims, verifying evidence, and contextualizing media narratives with radical transparency.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">Product</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/app/dashboard" className="text-text-secondary hover:text-brand-blue">
                    Investigative Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/app/quick-scan" className="text-text-secondary hover:text-brand-blue">
                    Quick Claim Scanner
                  </Link>
                </li>
                <li>
                  <Link to="/app/media" className="text-text-secondary hover:text-brand-blue">
                    Media Intelligence
                  </Link>
                </li>
                <li>
                  <Link to="/demo" className="text-text-secondary hover:text-brand-blue">
                    Demonstration Cases
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">Framework</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/methodology" className="text-text-secondary hover:text-brand-blue">
                    Evidence Methodology
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-text-secondary hover:text-brand-blue">
                    6-Stage Pipeline
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-text-secondary hover:text-brand-blue">
                    About TruthLens
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-text-secondary hover:text-brand-blue">
                    Ethics & Privacy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3">Principles</h4>
              <p className="text-xs text-text-secondary leading-relaxed mb-3">
                TruthLens does not invent sources, score political parties, or deliver arbitrary truth verdicts. All findings are anchored in open source verification.
              </p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-border text-[11px] font-semibold text-text-primary">
                <Shield size={12} className="text-emerald-600" />
                <span>Evidence-Grounding Protocol</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-text-tertiary gap-4">
            <p>
              &copy; {new Date().getFullYear()} TruthLens Intelligence Platform. Open source investigative technology.
            </p>
            <div className="flex gap-4">
              <Link to="/privacy" className="hover:text-text-secondary">
                Privacy & Limitations
              </Link>
              <Link to="/methodology" className="hover:text-text-secondary">
                Verification Standards
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
