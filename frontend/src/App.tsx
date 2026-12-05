import * as React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { EchoProvider } from '@/context/EchoContext';
import { AppShell } from '@/components/layout/AppShell';
import { EmployeeDashboardPage } from '@/pages/EmployeeDashboardPage';
import { ManagerDashboardPage } from '@/pages/ManagerDashboardPage';
import { ExecutiveDashboardPage } from '@/pages/ExecutiveDashboardPage';
import { KnowledgeGraphPage } from '@/pages/KnowledgeGraphPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { DocumentsPage } from '@/pages/DocumentsPage';
import { DecisionsPage } from '@/pages/DecisionsPage';
import { IncidentsPage } from '@/pages/IncidentsPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <EchoProvider>
        <BrowserRouter>
          <AppShell>
            <Routes>
              <Route path="/" element={<Navigate to="/manager/dashboard" replace />} />
              <Route path="/employee/dashboard" element={<EmployeeDashboardPage />} />
              <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
              <Route path="/executive/dashboard" element={<ExecutiveDashboardPage />} />
              <Route path="/knowledge-graph" element={<KnowledgeGraphPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/decisions" element={<DecisionsPage />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/manager/dashboard" replace />} />
            </Routes>
          </AppShell>
        </BrowserRouter>
      </EchoProvider>
    </MotionConfig>
  );
}

export default App;
