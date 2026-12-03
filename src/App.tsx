/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

// Code splitting con React.lazy para rutas secundarias
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(m => ({ default: m.ServicesPage })));
const OnlineServicesPage = lazy(() => import('./pages/OnlineServicesPage').then(m => ({ default: m.OnlineServicesPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then(m => ({ default: m.TermsPage })));

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-white" aria-hidden="true">
    <div className="w-8 h-8 rounded-full border-3 border-[#005BB2]/20 border-t-[#005BB2] animate-spin" />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Ruta 1: Inicio (Carga Inmediata para FCP / LCP óptimo) */}
          <Route index element={<HomePage />} />

          {/* Ruta 2: Nosotros (Diferido) */}
          <Route
            path="nosotros"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <AboutPage />
              </Suspense>
            }
          />

          {/* Ruta 3: Servicios (Diferido) */}
          <Route
            path="servicios"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <ServicesPage />
              </Suspense>
            }
          />

          {/* Ruta 4: Portal Clientes (Diferido) */}
          <Route
            path="portal-clientes"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <OnlineServicesPage initialTab="cliente" />
              </Suspense>
            }
          />
          <Route path="servicios-en-linea" element={<Navigate to="/portal-clientes" replace />} />

          {/* Ruta 5: Contacto (Diferido) */}
          <Route
            path="contacto"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <ContactPage />
              </Suspense>
            }
          />

          {/* Rutas Legales: Privacidad y Términos (Diferido) */}
          <Route
            path="privacidad"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <PrivacyPage />
              </Suspense>
            }
          />
          <Route
            path="terminos"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <TermsPage />
              </Suspense>
            }
          />

          {/* Redirección de rutas no encontradas a inicio */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
