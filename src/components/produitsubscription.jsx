import React, { useState, useEffect } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { 
  User, 
  Building, 
  CreditCard, 
  DollarSign, 
  Calendar, 
  Info, 
  Search, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Clock, 
  Hash, 
  Eye, 
  EyeOff,
  TrendingUp,
  TrendingDown,
  Package,
  FileText,
  PieChart,
  Users
} from 'lucide-react';

const PRODUITS = () => {
  const { keycloak } = useKeycloak();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'particulier', 'entreprise'
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'active', 'closed'
  const [currentPage, setCurrentPage] = useState(1);
  const [clientsPerPage] = useState(6);

  useEffect(() => {
    fetchAllCustomers();
  }, []);

  const fetchAllCustomers = async () => {
    try {
      const response = await fetch('http://localhost:8888/PRODUCTSUBSCRIPTION/api/banking/product-subscriptions/customers/all', {
        headers: {
          'Authorization': `Bearer ${keycloak.token}`,
          'Content-Type': 'application/json',
        }
      });
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error('Erreur:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les clients
  const filteredCustomers = data?.customers?.filter(customerData => {
    const customer = customerData.customer;
    const searchMatch = !searchTerm || 
      customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customerNumber.includes(searchTerm) ||
      customer.officer.toLowerCase().includes(searchTerm.toLowerCase());

    const typeMatch = filterType === 'all' || 
      (filterType === 'particulier' && customer.clientType === 'PARTICULIER') ||
      (filterType === 'entreprise' && customer.clientType === 'ENTREPRISE');

    const statusMatch = filterStatus === 'all' ||
      (filterStatus === 'active' && customerData.statistics.activeProducts > 0) ||
      (filterStatus === 'closed' && customerData.statistics.activeProducts === 0);

    return searchMatch && typeMatch && statusMatch;
  }) || [];

  // Pagination
  const indexOfLastClient = currentPage * clientsPerPage;
  const indexOfFirstClient = indexOfLastClient - clientsPerPage;
  const currentClients = filteredCustomers.slice(indexOfFirstClient, indexOfLastClient);
  const totalPages = Math.ceil(filteredCustomers.length / clientsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return 'Non défini';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getClientIcon = (clientType) => {
    return clientType === 'PARTICULIER' 
      ? <User className="text-blue-600" size={20} />
      : <Building className="text-green-600" size={20} />;
  };

  const getProductIcon = (productType) => {
    switch (productType) {
      case 'ACCOUNT PRODUCT':
        return <CreditCard className="text-blue-500" size={16} />;
      case 'SERVICE PRODUCT':
        return <Package className="text-green-500" size={16} />;
      case 'FILE PRODUCT':
        return <FileText className="text-purple-500" size={16} />;
      default:
        return <Hash className="text-gray-500" size={16} />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <TrendingUp size={12} className="mr-1" />
            Actif
          </span>
        );
      case 'CLOSED':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <TrendingDown size={12} className="mr-1" />
            Fermé
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Inconnu
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des produits...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg max-w-md text-center">
          <strong>Erreur:</strong> {error}
          <button 
            onClick={fetchAllCustomers}
            className="mt-3 block w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Users className="mr-3 text-blue-600" size={32} />
                Produits & Clients
              </h1>
              <p className="text-gray-600 mt-2">
                Gestion complète des produits bancaires par client
              </p>
            </div>
          </div>

          {/* Statistiques globales */}
          {data?.statistics && (
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <PieChart className="mr-2 text-indigo-600" size={20} />
                Statistiques Globales
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <Users className="text-blue-600" size={24} />
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Total Clients</p>
                      <p className="text-2xl font-bold text-blue-600">{data.totalCustomers}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <User className="text-green-600" size={24} />
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Particuliers</p>
                      <p className="text-2xl font-bold text-green-600">{data.statistics.totalParticuliers}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <Building className="text-purple-600" size={24} />
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Entreprises</p>
                      <p className="text-2xl font-bold text-purple-600">{data.statistics.totalEntreprises}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="text-emerald-600" size={24} />
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Produits Actifs</p>
                      <p className="text-2xl font-bold text-emerald-600">{data.statistics.totalActiveProducts}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <TrendingDown className="text-red-600" size={24} />
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">Produits Fermés</p>
                      <p className="text-2xl font-bold text-red-600">{data.statistics.totalClosedProducts}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Répartition par type de produit */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="text-lg font-medium text-gray-800 mb-3">Répartition par Type de Produit</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(data.statistics.productsByType).map(([type, count]) => (
                    <div key={type} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          {getProductIcon(type)}
                          <span className="ml-2 text-sm font-medium text-gray-700">{type}</span>
                        </div>
                        <span className="text-lg font-bold text-gray-900">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Filtres et recherche */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {/* Recherche */}
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher par nom, numéro client, chargé..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Filtre par type */}
              <div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les types</option>
                  <option value="particulier">Particuliers</option>
                  <option value="entreprise">Entreprises</option>
                </select>
              </div>

              {/* Filtre par statut */}
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Clients actifs</option>
                  <option value="closed">Clients inactifs</option>
                </select>
              </div>
            </div>

            {/* Compteurs */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {filteredCustomers.length} client{filteredCustomers.length > 1 ? 's' : ''} trouvé{filteredCustomers.length > 1 ? 's' : ''}
                {(searchTerm || filterType !== 'all' || filterStatus !== 'all') && 
                  ` (filtré${filteredCustomers.length > 1 ? 's' : ''} sur ${data?.totalCustomers || 0})`}
              </span>
              
              {totalPages > 1 && (
                <span className="text-sm text-gray-600">
                  Page {currentPage} sur {totalPages}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Liste des clients */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {currentClients.map((customerData) => {
            const { customer, products, statistics } = customerData;
            
            return (
              <div key={customer.customerNumber} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* En-tête client */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      {getClientIcon(customer.clientType)}
                      <div className="ml-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {customer.customerName}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <span className="mr-4">N° {customer.customerNumber}</span>
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {customer.clientType}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        {statistics.totalProducts}
                      </div>
                      <div className="text-sm text-gray-500">
                        Produit{statistics.totalProducts > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Informations client */}
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Détails client */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center">
                        <Info className="mr-2 text-blue-600" size={18} />
                        Informations Client
                      </h4>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Profil:</span>
                          <span className="font-medium">{customer.profile}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">{customer.clientType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Code type:</span>
                          <span className="font-medium">{customer.customerType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Chargé clientèle:</span>
                          <span className="font-medium">{customer.officer}</span>
                        </div>
                      </div>
                    </div>

                    {/* Statistiques client */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center">
                        <PieChart className="mr-2 text-green-600" size={18} />
                        Statistiques
                      </h4>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total produits:</span>
                          <span className="font-bold text-blue-600">{statistics.totalProducts}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Produits actifs:</span>
                          <span className="font-bold text-green-600">{statistics.activeProducts}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Produits fermés:</span>
                          <span className="font-bold text-red-600">{statistics.closedProducts}</span>
                        </div>
                      </div>

                      {/* Répartition par type */}
                      <div className="mt-4">
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Par type:</h5>
                        <div className="space-y-1">
                          {Object.entries(statistics.productsByType).map(([type, count]) => (
                            <div key={type} className="flex justify-between text-sm">
                              <div className="flex items-center">
                                {getProductIcon(type)}
                                <span className="ml-1 text-gray-600">{type}:</span>
                              </div>
                              <span className="font-medium">{count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Liste des produits */}
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <Package className="mr-2 text-purple-600" size={18} />
                      Produits Souscrits ({products.length})
                    </h4>
                    
                    <div className="space-y-3">
                      {products.map((product, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start">
                              {getProductIcon(product.productType)}
                              <div className="ml-3">
                                <h5 className="font-semibold text-gray-900">{product.productName}</h5>
                                <div className="text-sm text-gray-600 space-y-1 mt-1">
                                  <div>Code: {product.productCode} | N° {product.accountNumber}</div>
                                  <div>Agence: {product.branchCode} | Devise: {product.currency}</div>
                                  <div>Référence: {product.reference}</div>
                                  {product.startDate && (
                                    <div>Début: {formatDate(product.startDate)}</div>
                                  )}
                                  {product.endDate && (
                                    <div>Fin: {formatDate(product.endDate)}</div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                              {getStatusBadge(product.status)}
                              <span className="text-xs text-gray-500 mt-1">{product.productType}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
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
                  
                  if (totalPages <= 7) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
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
                  
                  if (
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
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
                onClick={() => setCurrentPage(currentPage + 1)}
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

        {/* Message si aucun résultat */}
        {filteredCustomers.length === 0 && !loading && (
          <div className="text-center py-12">
            <Search className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun client trouvé</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucun client ne correspond à vos critères de recherche
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
                setFilterStatus('all');
              }}
              className="mt-3 text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              Effacer tous les filtres
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PRODUITS;