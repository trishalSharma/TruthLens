import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { AppLayout } from './layouts/AppLayout';

// Public pages
import { LandingPage } from './pages/LandingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { DemoPage } from './pages/DemoPage';

// App pages
import { DashboardPage } from './pages/DashboardPage';
import { InvestigationInput } from './pages/InvestigationInput';
import { QuickScanPage } from './pages/QuickScanPage';
import { InvestigationResultsPage } from './pages/InvestigationResultsPage';
import { MediaIntelligencePage } from './pages/MediaIntelligencePage';
import { SourceIntelligencePage } from './pages/SourceIntelligencePage';
import { EventTimelinePage } from './pages/EventTimelinePage';
import { CopilotPage } from './pages/CopilotPage';
import { HistoryPage } from './pages/HistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public marketing routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/demo/:id" element={<InvestigationResultsPage />} />
        </Route>

        {/* App routes with sidebar layout */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="investigate" element={<InvestigationInput />} />
          <Route path="quick-scan" element={<QuickScanPage />} />
          <Route path="investigations/:id" element={<InvestigationResultsPage />} />
          <Route path="media" element={<MediaIntelligencePage />} />
          <Route path="source" element={<SourceIntelligencePage />} />
          <Route path="timeline" element={<EventTimelinePage />} />
          <Route path="copilot" element={<CopilotPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
