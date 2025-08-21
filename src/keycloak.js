import Keycloak from 'keycloak-js';

// Créer une instance unique avec protection contre la double initialisation
let keycloakInstance = null;
let isInitializing = false;
let isInitialized = false;

const createKeycloakInstance = () => {
  if (!keycloakInstance) {
    keycloakInstance = new Keycloak({
      url: 'http://localhost:8080/',
      realm: 'Bcp-realm',
      clientId: 'client-amplitude',
    });

    // Override de la méthode init pour éviter la double initialisation
    const originalInit = keycloakInstance.init.bind(keycloakInstance);
    
    keycloakInstance.init = function(initOptions) {
      if (isInitialized) {
        console.warn('Keycloak déjà initialisé, retour de l\'état actuel');
        return Promise.resolve(this.authenticated);
      }
      
      if (isInitializing) {
        console.warn('Keycloak en cours d\'initialisation, attente...');
        return new Promise((resolve) => {
          const checkInitialized = () => {
            if (isInitialized) {
              resolve(this.authenticated);
            } else {
              setTimeout(checkInitialized, 100);
            }
          };
          checkInitialized();
        });
      }

      isInitializing = true;
      
      return originalInit(initOptions)
        .then((authenticated) => {
          isInitialized = true;
          isInitializing = false;
          console.log('Keycloak initialisé avec succès, authentifié:', authenticated);
          return authenticated;
        })
        .catch((error) => {
          isInitializing = false;
          console.error('Erreur lors de l\'initialisation de Keycloak:', error);
          throw error;
        });
    };
  }
  
  return keycloakInstance;
};

export default createKeycloakInstance();