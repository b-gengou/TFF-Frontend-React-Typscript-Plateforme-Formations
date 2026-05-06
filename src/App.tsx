// Configuration du routeur React Router v6.
// Routes protégées par rôle via ProtectedRoute.
// Structure : Layout (Header + Outlet + Footer) wrapping toutes les pages.
// Route publique /contact --> ContactPage
// Route publique (pas de ProtectedRoute) car le formulaire
// de contact doit être accessible à tous, même aux visiteurs du site.

import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout, ProtectedRoute } from './components/layout/Layout';
import { Spinner } from './components/common';

// Constantes de rôles
import { ROLE_ADMIN, ROLE_FORMATEUR } from './types';

// Pages auth
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';

//  Page d'accueil
import { HomePage } from './pages/HomePage';

//Pages formations
import { CataloguePage } from './pages/formations/CataloguePage';
import { FormationDetailPage } from './pages/formations/FormationDetailPage';
import { FormationFormPage } from './pages/formations/FormationFormPage';
import { MesFormationsPage, MesInscriptionsPage } from './pages/formations/MesFormationsPage';
import { GestionModulesPage, GestionPrerequisPage } from './pages/formations/GestionModulesPage';

//Pages QCM
import { QcmPage } from './pages/qcm/QcmPage';
import { GestionQcmPage } from './pages/qcm/GestionQcmPage';

//Pages profil
import { ProfilPage } from './pages/profile/ProfilPage';

//Pages admin
import { AdminUtilisateursPage } from './pages/admin/AdminUtilisateursPage';
import { AdminRolesPage } from './pages/admin/AdminRolesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

//Pages formateur
import { FormateurDashboardPage } from './pages/formateur/FormateurDashboardPage';

//Pages misc
import { NotFoundPage, ProgressionPage } from './pages/misc/MiscPages';

// Page de contact (publique — accessible à tous)
import { ContactPage } from './pages/contact/ContactPage';


// Fallback de chargement (Suspense)

function LoadingFallback() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
      }}
    >
      <Spinner size={48} />
    </div>
  );
}


// APP — Configuration des routes


export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route element={<Layout />}>

              {/* ── Routes publiques ── */}
              <Route index element={<HomePage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/formations/:id" element={<FormationDetailPage />} />
              <Route path="/connexion" element={<LoginPage />} />
              <Route path="/inscription" element={<RegisterPage />} />

              {/*
                Route /contact — publique (pas de ProtectedRoute).
                Accessible à tous les visiteurs, connectés ou non,
                logique attendue pour ce formulaire de contact.
              */}
              <Route path="/contact" element={<ContactPage />} />

              {/* ── Routes authentifiées (tout utilisateur connecté) ── */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profil" element={<ProfilPage />} />
                <Route path="/mes-inscriptions" element={<MesInscriptionsPage />} />
                <Route path="/progression" element={<ProgressionPage />} />
                <Route path="/modules/:moduleId/qcm" element={<QcmPage />} />
              </Route>

              {/* Routes Formateur + Admin */}
              <Route element={<ProtectedRoute roles={[ROLE_FORMATEUR, ROLE_ADMIN]} />}>
                <Route path="/espace-formateur" element={<FormateurDashboardPage />} />
                <Route path="/mes-formations" element={<MesFormationsPage />} />
                <Route path="/formations/creer" element={<FormationFormPage />} />
                <Route path="/formations/:id/modifier" element={<FormationFormPage />} />
                <Route path="/formations/:id/modules" element={<GestionModulesPage />} />
                <Route path="/formations/:id/prerequis" element={<GestionPrerequisPage />} />
                <Route path="/modules/:moduleId/qcm/gestion" element={<GestionQcmPage />} />
              </Route>

              {/* Routes Admin uniquement  */}
              <Route element={<ProtectedRoute roles={[ROLE_ADMIN]} redirectTo="/" />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/utilisateurs" element={<AdminUtilisateursPage />} />
                <Route path="/admin/roles" element={<AdminRolesPage />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />

            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
