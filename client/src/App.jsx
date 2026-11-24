import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import { SidebarProvider } from './context/SidebarContext';

import { ScriptEngineIntro } from './components/intro/ScriptEngineIntro';
import { BrandWatermark } from './components/common/BrandWatermark';

import { useAppLoading } from './hooks/useAppLoading';

import { LandingPage } from './pages/LandingPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

import { DashboardPage } from './pages/DashboardPage';
import { RecentsPage } from './pages/RecentsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { CreateProjectPage } from './pages/CreateProjectPage';

import { ProjectOverviewPage } from './pages/ProjectOverviewPage';
import { EditorPage } from './pages/EditorPage';
import { ScenesPage } from './pages/ScenesPage';
import { CharactersPage } from './pages/CharactersPage';
import { StoryPage } from './pages/StoryPage';
import { BeatSheetPage } from './pages/BeatSheetPage';
import { AIPage } from './pages/AIPage';
import { NotesPage } from './pages/NotesPage';
import { FilesPage } from './pages/FilesPage';
import { ExportPage } from './pages/ExportPage';
import { SharePage } from './pages/SharePage';
import { CatalogPage } from './pages/CatalogPage';
import { CastCrewPage } from './pages/CastCrewPage';

import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { TrashPage } from './pages/TrashPage';
import { SupportPage } from './pages/SupportPage';
import { SearchPage } from './pages/SearchPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SearchProvider } from './context/SearchContext';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';


import { NotFoundPage } from './pages/NotFoundPage';


/* =========================================================
   PROTECTED ROUTE
   ========================================================= */

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="authenticated-app-layout">
      <div className="authenticated-page-content">
        {children}
      </div>
    </div>
  );
};


/* =========================================================
   APP CONTENT
   ========================================================= */

function AppContent() {
  const {
    isLoading,
    toggleLoadingState,
    restartLoading,
  } = useAppLoading(4000);

  const [showIntro, setShowIntro] = useState(true);


  const handleReplayIntro = () => {
    setShowIntro(true);
    restartLoading();
  };


  return (
    <div className="app-root-container">
      <BrandWatermark />
      <GlobalSearchModal />

      {/* =====================================================
          INTRO ANIMATION
          ===================================================== */}

      {showIntro && (
        <ScriptEngineIntro
          isLoading={isLoading}
          onToggleLoading={toggleLoadingState}
          onIntroComplete={() => setShowIntro(false)}
        />
      )}


      {/* =====================================================
          APPLICATION ROUTES
          ===================================================== */}

      <Routes>

        {/* PUBLIC ROUTES */}

        <Route
          path="/"
          element={
            <LandingPage
              onReplayIntro={handleReplayIntro}
            />
          }
        />

        <Route
          path="/features"
          element={
            <FeaturesPage
              onReplayIntro={handleReplayIntro}
            />
          }
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/signup"
          element={<SignupPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPasswordPage />}
        />

        <Route
          path="/verify-email"
          element={<VerifyEmailPage />}
        />

        <Route
          path="/verify-email/:token"
          element={<VerifyEmailPage />}
        />




        {/* =====================================================
            DASHBOARD
            ===================================================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage
                onReplayIntro={handleReplayIntro}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/recents"
          element={
            <ProtectedRoute>
              <RecentsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/templates"
          element={
            <ProtectedRoute>
              <TemplatesPage />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            PROJECT ROUTES
            ===================================================== */}

        <Route
          path="/projects/create"
          element={
            <ProtectedRoute>
              <CreateProjectPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId"
          element={
            <ProtectedRoute>
              <ProjectOverviewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/editor"
          element={
            <ProtectedRoute>
              <EditorPage
                onReplayIntro={handleReplayIntro}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/scenes"
          element={
            <ProtectedRoute>
              <ScenesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/storyboard"
          element={
            <ProtectedRoute>
              <ScenesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/characters"
          element={
            <ProtectedRoute>
              <CharactersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/catalog"
          element={
            <ProtectedRoute>
              <CatalogPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/cast-crew"
          element={
            <ProtectedRoute>
              <CastCrewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/people"
          element={
            <ProtectedRoute>
              <CastCrewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/story"
          element={
            <ProtectedRoute>
              <BeatSheetPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/beat-sheet"
          element={
            <ProtectedRoute>
              <BeatSheetPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/ai"
          element={
            <ProtectedRoute>
              <AIPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/notes"
          element={
            <ProtectedRoute>
              <NotesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/files"
          element={
            <ProtectedRoute>
              <FilesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/export"
          element={
            <ProtectedRoute>
              <ExportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:projectId/share"
          element={
            <ProtectedRoute>
              <SharePage />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            USER ROUTES
            ===================================================== */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings/:category"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/trash"
          element={
            <ProtectedRoute>
              <TrashPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <SupportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            404
            ===================================================== */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>
    </div>
  );
}


/* =========================================================
   APP ROOT
   ========================================================= */

export default function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ThemeProvider>
        <AuthProvider>
          <SidebarProvider>
            <ProjectProvider>
              <SearchProvider>
                <AppContent />
              </SearchProvider>
            </ProjectProvider>
          </SidebarProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}