import React, { useState, useEffect } from 'react';
import { User, Building, Phone, MapPin, Calendar, CreditCard, Info, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useKeycloak } from '@react-keycloak/web';

const CLIENT = () => {
  const { keycloak } = useKeycloak();
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiInfo, setApiInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [customersPerPage] = useState(5);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        if (!keycloak.authenticated) {
          setError('Utilisateur non authentifié');
          setLoading(false);
          return;
        }

        const response = await fetch('http://localhost:8888/CUSTOMER/api/banking/customers/all', {
          headers: {
            'Authorization': `Bearer ${keycloak.token}`,
            'Content-Type': 'application/json',
          }
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        setCustomers(data.customers || []);
        setFilteredCustomers(data.customers || []);
        setApiInfo({
          note: data.note,
          retrievedCustomers: data.retrievedCustomers,
          totalCustomers: data.totalCustomers,
          format: data.format,
          description: data.description,
          timestamp: data.timestamp,
          statistics: data.statistics
        });
      } catch (err) {
        console.error('Erreur lors de la récupération des clients:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (keycloak.authenticated) {
      fetchCustomers();
    }
  }, [keycloak.authenticated, keycloak.token]);

  // Effet pour filtrer les clients
  useEffect(() => {
    const filtered = customers.filter(customer =>
      (customer.customerCode && customer.customerCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (customer.nameToReturn && customer.nameToReturn.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (customer.lastname && customer.lastname.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (customer.firstname && customer.firstname.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredCustomers(filtered);
    setCurrentPage(1);
  }, [searchTerm, customers]);

  // Calculer les clients pour la page actuelle
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);
  const totalPages = Math.ceil(filteredCustomers.length / customersPerPage);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Date invalide';
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Non spécifié';
    try {
      return new Date(timestamp).toLocaleString('fr-FR');
    } catch (error) {
      return 'Date invalide';
    }
  };

  // Vérifier si l'utilisateur est authentifié
  if (!keycloak.authenticated) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Vous devez être connecté pour accéder à cette page.</p>
          <button
            onClick={() => keycloak.login()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md">
          <strong>Erreur:</strong> {error}
          <div className="mt-2">
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 mr-2"
            >
              Réessayer
            </button>
            <button
              onClick={() => keycloak.logout()}
              className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête avec informations API */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            <Building className="inline-block mr-2 text-blue-600" />
            Clients Bancaires
          </h1>
          
          {apiInfo && (
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center mb-4">
                <Info className="text-blue-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-800">Informations API</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="font-medium text-gray-900">{apiInfo.description}</p>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Clients récupérés</p>
                  <p className="font-medium text-gray-900">{apiInfo.retrievedCustomers}/{apiInfo.totalCustomers}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Format</p>
                  <p className="font-medium text-gray-900">{apiInfo.format}</p>
                </div>
                <div className="bg-yellow-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Timestamp</p>
                  <p className="font-medium text-gray-900">{formatTimestamp(apiInfo.timestamp)}</p>
                </div>
              </div>
              
              {apiInfo.statistics && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Statistiques</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-indigo-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Particuliers</p>
                      <p className="font-medium text-gray-900">{apiInfo.statistics.particuliers}</p>
                    </div>
                    <div className="bg-cyan-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Entreprises</p>
                      <p className="font-medium text-gray-900">{apiInfo.statistics.entreprises}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 italic">{apiInfo.note}</p>
              </div>
            </div>
          )}

          {/* Barre de recherche et contrôles */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher par code client, nom ou prénom..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {searchTerm && (
                    <button
                      onClick={clearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {filteredCustomers.length} client{filteredCustomers.length > 1 ? 's' : ''} 
                  {searchTerm && ` (filtré${filteredCustomers.length > 1 ? 's' : ''} sur ${customers.length})`}
                </span>
                
                {/* Indicateur de page */}
                {totalPages > 1 && (
                  <span className="text-sm text-gray-600">
                    Page {currentPage} sur {totalPages}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Liste des clients */}
        <div className="space-y-6">
          {currentCustomers.map((customer) => (
            <div key={customer.customerCode} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* En-tête du client */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {customer.customerType === "1" ? (
                      <User className="text-blue-600 mr-3" size={24} />
                    ) : (
                      <Building className="text-green-600 mr-3" size={24} />
                    )}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {customer.nameToReturn || `${customer.firstname || ''} ${customer.lastname || ''}`.trim()}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="mr-4">Code: {customer.customerCode}</span>
                        <span className="mr-4">Type: {customer.customerType === "1" ? "Particulier" : "Entreprise"}</span>
                        <span>Version: {customer.serviceVersion}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Response ID: {customer.responseId}</p>
                    <p className="text-sm text-gray-500">Status: {customer.statusCode}</p>
                    <p className="text-sm text-gray-500">{customer.timestamp}</p>
                  </div>
                </div>
              </div>

              {/* Corps du client */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Informations personnelles */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                      <User className="inline mr-2 text-blue-600" size={20} />
                      Informations personnelles
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Titre:</span>
                        <span className="font-medium">{customer.title?.designation || 'Non spécifié'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Prénom:</span>
                        <span className="font-medium">{customer.firstname || 'Non spécifié'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nom:</span>
                        <span className="font-medium">{customer.lastname || 'Non spécifié'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nationalité:</span>
                        <span className="font-medium">{customer.nationality?.designation || 'Non spécifié'}</span>
                      </div>
                      {customer.birth && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Date de naissance:</span>
                            <span className="font-medium">{formatDate(customer.birth.birthDate)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Lieu de naissance:</span>
                            <span className="font-medium">{customer.birth.birthCity || 'Non spécifié'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Sexe:</span>
                            <span className="font-medium">{customer.birth.sex === 'M' ? 'Masculin' : customer.birth.sex === 'F' ? 'Féminin' : 'Non spécifié'}</span>
                          </div>
                        </>
                      )}
                      {customer.familyStatus && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Statut familial:</span>
                          <span className="font-medium">{customer.familyStatus.designation}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Informations de contact */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                      <Phone className="inline mr-2 text-green-600" size={20} />
                      Contact
                    </h4>
                    
                    {customer.phoneNumbers && customer.phoneNumbers.length > 0 && (
                      <div>
                        <h5 className="font-medium text-gray-700 mb-2">Téléphones</h5>
                        {customer.phoneNumbers.map((phone, index) => (
                          <div key={index} className="flex justify-between mb-1">
                            <span className="text-gray-600">{phone.type}:</span>
                            <span className="font-medium">{phone.number}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {customer.addresses && customer.addresses.length > 0 && (
                      <div>
                        <h5 className="font-medium text-gray-700 mb-2">
                          <MapPin className="inline mr-1 text-red-600" size={16} />
                          Adresses
                        </h5>
                        {customer.addresses.map((address, index) => (
                          <div key={index} className="bg-gray-50 p-3 rounded mb-2">
                            <div className="space-y-1">
                              <p className="font-medium">{address.line1}</p>
                              {address.line2 && <p className="text-gray-600">{address.line2}</p>}
                              <p className="text-gray-600">
                                {address.city} - {address.county} - {address.region}
                              </p>
                              <p className="text-gray-600">Code postal: {address.postalCode}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Informations bancaires */}
                <div className="mt-6 pt-6 border-t">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Profil et agence */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                        <Building className="inline mr-2 text-purple-600" size={20} />
                        Informations bancaires
                      </h4>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Profil actif:</span>
                          <span className="font-medium">{customer.activeProfile?.designation || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Code profil:</span>
                          <span className="font-medium">{customer.activeProfile?.code || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Agence:</span>
                          <span className="font-medium">{customer.generalAttributes?.branch?.designation || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Code agence:</span>
                          <span className="font-medium">{customer.generalAttributes?.branch?.code || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Chargé de clientèle:</span>
                          <span className="font-medium">{customer.generalAttributes?.customerOfficer?.name || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Code chargé:</span>
                          <span className="font-medium">{customer.generalAttributes?.customerOfficer?.code || 'Non spécifié'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Client taxable:</span>
                          <span className="font-medium">
                            {customer.generalAttributes?.taxableCustomer ? 'Oui' : 'Non'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pièce d'identité */}
                    {customer.idPaper && (
                      <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                          <CreditCard className="inline mr-2 text-orange-600" size={20} />
                          Pièce d'identité
                        </h4>
                        
                        <div className="grid grid-cols-1 gap-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Type:</span>
                            <span className="font-medium">{customer.idPaper.type}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Numéro:</span>
                            <span className="font-medium">{customer.idPaper.number}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Date de délivrance:</span>
                            <span className="font-medium">{formatDate(customer.idPaper.deliveryDate)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Date d'expiration:</span>
                            <span className="font-medium">{formatDate(customer.idPaper.validityDate)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                <ChevronLeft size={16} className="mr-1" />
                Précédent
              </button>

              {/* Numéros de page */}
              <div className="flex space-x-1">
                {[...Array(totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  const isCurrentPage = pageNumber === currentPage;
                  
                  // Afficher toutes les pages si moins de 7 pages
                  if (totalPages <= 7) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-3 py-2 rounded-lg ${
                          isCurrentPage
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  }
                  
                  // Logic pour les pages nombreuses
                  if (
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-3 py-2 rounded-lg ${
                          isCurrentPage
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  }
                  
                  // Afficher "..." pour les espaces
                  if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                    return (
                      <span key={pageNumber} className="px-3 py-2 text-gray-500">
                        ...
                      </span>
                    );
                  }
                  
                  return null;
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                Suivant
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
          </div>
        )}

        {/* Message si aucun client trouvé */}
        {filteredCustomers.length === 0 && !loading && (
          <div className="text-center py-12">
            {searchTerm ? (
              <div>
                <Search className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun résultat trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Aucun client ne correspond à votre recherche "{searchTerm}"
                </p>
                <button
                  onClick={clearSearch}
                  className="mt-3 text-blue-600 hover:text-blue-500 text-sm font-medium"
                >
                  Effacer la recherche
                </button>
              </div>
            ) : (
              <div>
                <Building className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun client trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">Aucun client n'a été récupéré de l'API.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CLIENT;