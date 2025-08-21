import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useKeycloak } from '@react-keycloak/web';
import { User, LogOut, ChevronDown, Settings, Bell, Search, Menu, X } from 'lucide-react';
import logo from '../assets/L3awd.jpg';

const Navbar = () => {
  const { keycloak } = useKeycloak();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Fonction pour vérifier si le lien est actif
  const isActive = (path) => location.pathname === path;

  // Fonction pour gérer la déconnexion
  const handleLogout = () => {
    keycloak.logout();
  };

  // Fonction pour obtenir les initiales de l'utilisateur
  const getUserInitials = () => {
    if (keycloak.tokenParsed?.given_name && keycloak.tokenParsed?.family_name) {
      return `${keycloak.tokenParsed.given_name[0]}${keycloak.tokenParsed.family_name[0]}`.toUpperCase();
    } else if (keycloak.tokenParsed?.preferred_username) {
      return keycloak.tokenParsed.preferred_username.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  // Fonction pour obtenir le nom complet
  const getFullName = () => {
    if (keycloak.tokenParsed?.given_name && keycloak.tokenParsed?.family_name) {
      return `${keycloak.tokenParsed.given_name} ${keycloak.tokenParsed.family_name}`;
    } else if (keycloak.tokenParsed?.name) {
      return keycloak.tokenParsed.name;
    } else if (keycloak.tokenParsed?.preferred_username) {
      return keycloak.tokenParsed.preferred_username;
    }
    return 'Utilisateur';
  };

  const navigationLinks = [
    { path: '/tableau-de-bord', label: 'Tableau de bord', shortLabel: 'Board' },
    { path: '/clients', label: 'Clients', shortLabel: 'Clients' },
    { path: '/comptes', label: 'Comptes', shortLabel: 'Comptes' },
    { path: '/produits', label: 'Produits', shortLabel: 'Produits' },
    { path: '/amortizables', label: 'Amortizables', shortLabel: 'Crédit' }
  ];

  return (
    <>
      <nav className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-500 shadow-2xl border-b-4 border-orange-400 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo et nom de la banque */}
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg overflow-hidden border-2 border-white/30 group-hover:scale-105 transition-all duration-300 backdrop-blur-sm">
                  <img 
                    src={logo} 
                    alt="Logo BCP" 
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center shadow-md">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              
              <div className="text-white hidden sm:block">
                <h1 className="text-lg lg:text-xl font-bold tracking-wide drop-shadow-lg">
                  BANQUE CENTRALE POPULAIRE
                </h1>
                <p className="text-xs lg:text-sm text-orange-100/90 font-medium tracking-wider">
                  Créateur technologique de l'innovation
                </p>
              </div>

              {/* Logo mobile uniquement */}
              <div className="text-white sm:hidden">
                <h1 className="text-lg font-bold tracking-wide drop-shadow-lg">BCP</h1>
              </div>
            </div>

            {/* Menu principal - Desktop */}
            <div className="hidden lg:flex items-center space-x-1">
              {navigationLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 group ${
                    isActive(link.path) || (link.path === '/tableau-de-bord' && isActive('/'))
                      ? 'bg-white/25 text-white shadow-lg backdrop-blur-md border border-white/20' 
                      : 'text-white/90 hover:bg-white/15 hover:text-white hover:shadow-md backdrop-blur-sm'
                  }`}
                >
                  {link.label}
                  {(isActive(link.path) || (link.path === '/tableau-de-bord' && isActive('/'))) && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full"></div>
                  )}
                </Link>
              ))}
            </div>

            {/* Actions et utilisateur - Desktop */}
            <div className="flex items-center space-x-3">
              {/* Notifications */}
              {keycloak.authenticated && (
                <button className="hidden md:flex items-center justify-center w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/20">
                  <Bell className="w-5 h-5 text-white" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                  </span>
                </button>
              )}

              {/* Zone utilisateur */}
              {keycloak.authenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-white/20 hover:bg-white/30 px-3 py-2 rounded-xl transition-all duration-300 backdrop-blur-md border border-white/20 group"
                  >
                    {/* Avatar avec effet de gradient */}
                    <div className="relative">
                      <div className="w-8 h-8 bg-gradient-to-br from-white via-orange-100 to-orange-200 rounded-xl flex items-center justify-center shadow-lg">
                        <span className="text-orange-600 font-bold text-sm">
                          {getUserInitials()}
                        </span>
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                    </div>
                    
                    {/* Informations utilisateur */}
                    <div className="hidden md:block text-left">
                      <p className="text-white font-semibold text-sm leading-tight">
                        {getFullName()}
                      </p>
                      <p className="text-orange-100/80 text-xs">
                        {keycloak.tokenParsed?.email || 'Utilisateur connecté'}
                      </p>
                    </div>
                    
                    <ChevronDown 
                      className={`text-white/80 w-4 h-4 transition-all duration-300 group-hover:text-white ${
                        showUserMenu ? 'rotate-180' : ''
                      }`} 
                    />
                  </button>

                  {/* Menu déroulant utilisateur amélioré */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-3 w-72 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
                      {/* En-tête du profil */}
                      <div className="px-6 py-4 bg-gradient-to-r from-orange-50 to-red-50 border-b border-gray-100">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                              <span className="text-white font-bold text-lg">
                                {getUserInitials()}
                              </span>
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-3 border-white"></div>
                          </div>
                          <div className="flex-1">
                            <p className="text-gray-900 font-bold text-base">
                              {getFullName()}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {keycloak.tokenParsed?.email || 'email@example.com'}
                            </p>
                            {keycloak.tokenParsed?.realm_access?.roles && (
                              <div className="mt-1">
                                <span className="inline-block bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                                  {keycloak.tokenParsed.realm_access.roles.filter(role => !role.startsWith('default-'))[0] || 'Utilisateur'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Options du menu */}
                      <div className="py-2">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center px-6 py-3 text-gray-700 hover:bg-orange-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center mr-3 group-hover:bg-orange-200 transition-colors">
                            <User className="w-5 h-5 text-orange-600" />
                          </div>
                          <div className="text-left">
                            <p className="font-medium">Mon profil</p>
                            <p className="text-xs text-gray-500">Gérer vos informations</p>
                          </div>
                        </button>
                        
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center px-6 py-3 text-gray-700 hover:bg-gray-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center mr-3 group-hover:bg-gray-200 transition-colors">
                            <Settings className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="text-left">
                            <p className="font-medium">Paramètres</p>
                            <p className="text-xs text-gray-500">Préférences et sécurité</p>
                          </div>
                        </button>
                        
                        <div className="border-t border-gray-100 my-2"></div>
                        
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            handleLogout();
                          }}
                          className="w-full flex items-center px-6 py-3 text-red-600 hover:bg-red-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center mr-3 group-hover:bg-red-200 transition-colors">
                            <LogOut className="w-5 h-5 text-red-600" />
                          </div>
                          <div className="text-left">
                            <p className="font-medium">Se déconnecter</p>
                            <p className="text-xs text-red-500">Fermer votre session</p>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => keycloak.login()}
                  className="bg-white/20 hover:bg-white/30 text-white font-semibold px-6 py-2 rounded-xl transition-all duration-300 backdrop-blur-md border border-white/20 flex items-center space-x-2 group"
                >
                  <User className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Se connecter</span>
                </button>
              )}

              {/* Menu mobile button */}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden flex items-center justify-center w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/20"
              >
                {showMobileMenu ? (
                  <X className="w-5 h-5 text-white" />
                ) : (
                  <Menu className="w-5 h-5 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Ligne décorative animée */}
        <div className="h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
      </nav>

      {/* Menu mobile */}
      {showMobileMenu && (
        <div className="lg:hidden fixed inset-x-0 top-16 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-200 shadow-lg">
          <div className="px-4 py-6 space-y-2">
            {navigationLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setShowMobileMenu(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  isActive(link.path) || (link.path === '/tableau-de-bord' && isActive('/'))
                    ? 'bg-orange-100 text-orange-600 shadow-sm' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Overlay pour fermer les menus */}
      {(showUserMenu || showMobileMenu) && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
          onClick={() => {
            setShowUserMenu(false);
            setShowMobileMenu(false);
          }}
        ></div>
      )}
    </>
  );
};

export default Navbar;