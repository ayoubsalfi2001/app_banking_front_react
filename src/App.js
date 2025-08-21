import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ReactKeycloakProvider, useKeycloak } from '@react-keycloak/web';
import keycloak from './keycloak';

// Import des composants
import Navbar from './components/navbar';
import BORD from './components/bord';
import CLIENT from './components/client';
import Account from './components/account';
import PRODUITS from './components/produitsubscription';
import AMORTIZABLES from './components/amortizables';

// Composant route protégée
const PrivateRoute = ({ element }) => {
  const { keycloak } = useKeycloak();
  return keycloak.authenticated ? element : <Navigate to="/" />;
};

// Contenu de l'application sécurisée
function AppContent() {
  const { initialized } = useKeycloak();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialized) setLoading(false);
  }, [initialized]);

  if (loading) return <div className="text-center p-6">Chargement de l'application...</div>;

  return (
    <Router>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<BORD />} />
          <Route path="/tableau-de-bord" element={<PrivateRoute element={<BORD />} />} />
          <Route path="/clients" element={<PrivateRoute element={<CLIENT />} />} />
          <Route path="/comptes" element={<PrivateRoute element={<Account />} />} />
          <Route path="/produits" element={<PrivateRoute element={<PRODUITS />} />} />
          <Route path="/amortizables" element={<PrivateRoute element={<AMORTIZABLES />} />} />
          <Route
            path="*"
            element={
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-600">404</h1>
                  <p className="text-gray-500">Page non trouvée</p>
                </div>
              </div>
            }
          />
        </Routes>
      </main>
    </Router>
  );
}

// Composant principal avec provider
function App() {
  return (
    <ReactKeycloakProvider authClient={keycloak} initOptions={{ onLoad: 'login-required' }}>
      <AppContent />
    </ReactKeycloakProvider>
  );
}

export default App;
