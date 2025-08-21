import React, { useState, useEffect } from 'react';
import { User, Building, CreditCard, DollarSign, Calendar, Info, Search, X, ChevronLeft, ChevronRight, MapPin, Clock, Hash, Eye, EyeOff } from 'lucide-react';
import { useKeycloak } from '@react-keycloak/web';
const Account = () => {
  const { keycloak } = useKeycloak();
  const [accounts, setAccounts] = useState([]);
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiInfo, setApiInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [accountsPerPage] = useState(4);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'open', 'closed'
  const [filterType, setFilterType] = useState('all'); // 'all', 'particulier', 'entreprise'
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountDetails, setAccountDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchAccounts = async () => {
      try { 
        const response = await fetch('http://localhost:8888/ACCOUNTLIST/api/banking/accounts/all', {
          headers: {
            'Authorization': `Bearer ${keycloak.token}`,
            'Content-Type': 'application/json',
          }
        });
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        const data = await response.json();
        
        console.log('Données reçues:', data);
        
        setAccounts(data.accounts || []);
        setFilteredAccounts(data.accounts || []);
        setApiInfo({
          note: data.note,
          retrievedAccounts: data.retrievedAccounts,
          totalAccounts: data.totalAccounts,
          format: data.format,
          description: data.description,
          timestamp: data.timestamp,
          statistics: data.statistics,
          dataSource: data.dataSource,
          language: data.language,
          serviceVersion: data.serviceVersion,
          responseId: data.responseId,
          statusCode: data.statusCode
        });
      } catch (err) {
        console.error('Erreur:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  // Effet pour filtrer les comptes
  useEffect(() => {
    let filtered = accounts;

    // Filtre par recherche
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(account =>
        account.accountNumber?.toLowerCase().includes(term) ||
        account.customerName?.toLowerCase().includes(term) ||
        account.title?.toLowerCase().includes(term) ||
        account.customerCode?.toLowerCase().includes(term) ||
        account.iban?.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (filterStatus !== 'all') {
      filtered = filtered.filter(account => {
        if (filterStatus === 'open') return account.status === 'O';
        if (filterStatus === 'closed') return account.status === 'F';
        return true;
      });
    }

    // Filtre par type de client
    if (filterType !== 'all') {
      filtered = filtered.filter(account => {
        if (filterType === 'particulier') return account.customerType === '1';
        if (filterType === 'entreprise') return account.customerType === '2';
        return true;
      });
    }

    setFilteredAccounts(filtered);
    setCurrentPage(1);
  }, [searchTerm, accounts, filterStatus, filterType]);

  // Calculer les comptes pour la page actuelle
  const indexOfLastAccount = currentPage * accountsPerPage;
  const indexOfFirstAccount = indexOfLastAccount - accountsPerPage;
  const currentAccounts = filteredAccounts.slice(indexOfFirstAccount, indexOfLastAccount);
  const totalPages = Math.ceil(filteredAccounts.length / accountsPerPage);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  const fetchAccountDetails = async (account) => {
    setDetailsLoading(true);
    setDetailsError(null);
    setSelectedAccount(account);
    
    try {
      const response = await fetch(`http://localhost:8888/ACCOUNTDETAILS/api/banking/account-detail/${account.branch.code}-${account.currency.numericCode}-${account.accountNumber}`, {
        headers: {
          'Authorization': `Bearer ${keycloak.token}`,
          'Content-Type': 'application/json',
        }
      });
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      const data = await response.json();
      setAccountDetails(data);
      setShowDetails(true);
    } catch (err) {
      console.error('Erreur lors de la récupération des détails:', err);
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedAccount(null);
    setAccountDetails(null);
    setDetailsError(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'XOF') => {
    if (amount === null || amount === undefined) return 'Non spécifié';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString('fr-FR');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'O': return 'text-green-600 bg-green-100';
      case 'F': return 'text-red-600 bg-red-100';
      default: return 'atext-gray-600 bg-gray-100';
    }
  };

  const getAccountIcon = (customerType) => {
    return customerType === '1' 
      ? <User className="text-blue-600" size={20} />
      : <Building className="text-green-600" size={20} />;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des comptes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg max-w-md text-center">
          <strong>Erreur:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête avec informations API */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">
              <CreditCard className="inline-block mr-2 text-blue-600" />
              Comptes Bancaires
            </h1>
          </div>
          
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
                  <p className="text-sm text-gray-600">Comptes récupérés</p>
                  <p className="font-medium text-gray-900">{apiInfo.retrievedAccounts}/{apiInfo.totalAccounts}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Source de données</p>
                  <p className="font-medium text-gray-900">{apiInfo.dataSource}</p>
                </div>
                <div className="bg-yellow-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Timestamp</p>
                  <p className="font-medium text-gray-900">{apiInfo.timestamp}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="bg-indigo-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Response ID</p>
                  <p className="font-medium text-gray-900">{apiInfo.responseId}</p>
                </div>
                <div className="bg-cyan-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Status Code</p>
                  <p className="font-medium text-gray-900">{apiInfo.statusCode}</p>
                </div>
                <div className="bg-pink-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Version Service</p>
                  <p className="font-medium text-gray-900">{apiInfo.serviceVersion}</p>
                </div>
              </div>
              
              {apiInfo.statistics && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Statistiques</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-indigo-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Comptes Particuliers</p>
                      <p className="font-medium text-gray-900">{apiInfo.statistics.particuliers}</p>
                    </div>
                    <div className="bg-cyan-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Comptes Entreprises</p>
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

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Recherche */}
              <div className="lg:col-span-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher par numéro, nom, IBAN..."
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
              
              {/* Filtre par statut */}
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="open">Comptes ouverts</option>
                  <option value="closed">Comptes fermés</option>
                </select>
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
            </div>
            
            {/* Compteurs */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {filteredAccounts.length} compte{filteredAccounts.length > 1 ? 's' : ''} 
                {(searchTerm || filterStatus !== 'all' || filterType !== 'all') && 
                  ` (filtré${filteredAccounts.length > 1 ? 's' : ''} sur ${accounts.length})`}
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

        {/* Liste des comptes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {currentAccounts.map((account) => (
            <div key={account.accountNumber} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* En-tête du compte */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-4 border-b">
                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    {getAccountIcon(account.customerType)}
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {account.title}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <span className="mr-4">N° {account.accountNumber}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(account.status)}`}>
                          {account.statusDescription}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(account.balance, account.currency.alphaCode)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {account.currency.designation}
                    </div>
                  </div>
                </div>
              </div>

              {/* Corps du compte */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Informations client */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                      {getAccountIcon(account.customerType)}
                      <span className="ml-2">Informations client</span>
                    </h4>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nom:</span>
                        <span className="font-medium">{account.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code client:</span>
                        <span className="font-medium">{account.customerCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium">{account.customerTypeDescription}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Chargé clientèle:</span>
                        <span className="font-medium">{account.customerOfficer.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code chargé:</span>
                        <span className="font-medium">{account.customerOfficer.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Agence:</span>
                        <span className="font-medium">{account.branch.designation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code agence:</span>
                        <span className="font-medium">{account.branch.code}</span>
                      </div>
                    </div>
                  </div>

                  {/* Détails du compte */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">
                      <CreditCard className="inline mr-2 text-purple-600" size={20} />
                      Détails du compte
                    </h4>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">IBAN:</span>
                        <span className="font-medium font-mono text-sm">{account.iban}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Produit:</span>
                        <span className="font-medium">{account.product.designation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code produit:</span>
                        <span className="font-medium">{account.product.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type compte:</span>
                        <span className="font-medium">{account.accountType.designation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code type:</span>
                        <span className="font-medium">{account.accountType.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Classe comptable:</span>
                        <span className="font-medium">{account.accountClass}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Clé de contrôle:</span>
                        <span className="font-medium">{account.checkKey}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Informations supplémentaires */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    <Calendar className="inline mr-2 text-orange-600" size={20} />
                    Informations temporelles et techniques
                  </h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Date d'ouverture</p>
                      <p className="font-medium">{formatDate(account.openingDate)}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Dernière mise à jour</p>
                      <p className="font-medium">{formatDate(account.lastUpdate)}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Date de localisation</p>
                      <p className="font-medium">{formatDate(account.dateLocation)}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Profil actif</p>
                      <p className="font-medium">{account.activeProfile.designation}</p>
                    </div>
                  </div>
                </div>

                {/* Informations de devise et catégorie */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    <DollarSign className="inline mr-2 text-green-600" size={20} />
                    Devise et classification
                  </h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code devise:</span>
                        <span className="font-medium">{account.currency.alphaCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code numérique:</span>
                        <span className="font-medium">{account.currency.numericCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Désignation devise:</span>
                        <span className="font-medium">{account.currency.designation}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Catégorie compte:</span>
                        <span className="font-medium">{account.accountCategory}</span>
                      </div>
                      {account.suffix && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Suffixe:</span>
                          <span className="font-medium">{account.suffix}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">Code profil actif:</span>
                        <span className="font-medium">{account.activeProfile.code}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Informations techniques avancées */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">
                    <Hash className="inline mr-2 text-indigo-600" size={20} />
                    Informations techniques
                  </h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Référence externe:</span>
                        <span className="font-medium">{account.externalReference || 'Aucune'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Identifiant national:</span>
                        <span className="font-medium">{account.nationalIdentifier || 'Aucun'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Chiffre de contrôle déclaré:</span>
                        <span className="font-medium">{account.checkDigitDeclared || 'Aucun'}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Attribut produit:</span>
                        <span className="font-medium">{account.product.attribute}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Index de début:</span>
                        <span className="font-medium">{account.pagingInformation.startingIndex}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Index de fin:</span>
                        <span className="font-medium">{account.pagingInformation.endingIndex}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bouton pour voir les détails */}
                <div className="mt-6 pt-6 border-t">
                  <button
                    onClick={() => fetchAccountDetails(account)}
                    disabled={detailsLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    {detailsLoading && selectedAccount?.accountNumber === account.accountNumber ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Chargement des détails...
                      </>
                    ) : (
                      <>
                        <Eye className="mr-2" size={16} />
                        Voir les détails complets
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal des détails du compte */}
        {showDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              {/* En-tête de la modal */}
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Détails complets du compte {selectedAccount?.accountNumber}
                </h2>
                <button
                  onClick={closeDetails}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Contenu de la modal */}
              <div className="p-6">
                {detailsError ? (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-700 font-medium">Erreur lors du chargement des détails</p>
                    <p className="text-red-600 text-sm mt-1">{detailsError}</p>
                    <button
                      onClick={() => fetchAccountDetails(selectedAccount)}
                      className="mt-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
                    >
                      Réessayer
                    </button>
                  </div>
                ) : accountDetails ? (
                  <div className="space-y-6">
                    {/* Informations de base */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <CreditCard className="mr-2 text-blue-600" size={20} />
                        Informations de base
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Numéro de compte</p>
                          <p className="font-medium text-gray-900">{accountDetails.basicInfo?.accountNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation</p>
                          <p className="font-medium text-gray-900">{accountDetails.basicInfo?.accountDesignation}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Clé de compte</p>
                          <p className="font-medium text-gray-900">{accountDetails.basicInfo?.accountKey}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Suffixe</p>
                          <p className="font-medium text-gray-900">{accountDetails.basicInfo?.accountSuffix}</p>
                        </div>
                      </div>
                    </div>

                    {/* Produit et Type de Compte */}
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Building className="mr-2 text-teal-600" size={20} />
                        Produit et Type de compte
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Code produit</p>
                          <p className="font-medium text-gray-900">{accountDetails.product?.code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation produit</p>
                          <p className="font-medium text-gray-900">{accountDetails.product?.designation}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Code type compte</p>
                          <p className="font-medium text-gray-900">{accountDetails.accountType?.code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation type compte</p>
                          <p className="font-medium text-gray-900">{accountDetails.accountType?.designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Classe comptable */}
                    <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-rose-600" size={20} />
                        Classe comptable
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Code classe comptable</p>
                          <p className="font-medium text-gray-900">{accountDetails.accountClass?.code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation classe comptable</p>
                          <p className="font-medium text-gray-900">{accountDetails.accountClass?.designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Agence */}
                    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <MapPin className="mr-2 text-amber-600" size={20} />
                        Agence
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Code agence</p>
                          <p className="font-medium text-gray-900">{accountDetails.branch?.code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation agence</p>
                          <p className="font-medium text-gray-900">{accountDetails.branch?.designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Devise */}
                    <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <DollarSign className="mr-2 text-emerald-600" size={20} />
                        Devise
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Code alpha devise</p>
                          <p className="font-medium text-gray-900">{accountDetails.currency?.alphaCode}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Code numérique devise</p>
                          <p className="font-medium text-gray-900">{accountDetails.currency?.numericCode}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Désignation devise</p>
                          <p className="font-medium text-gray-900">{accountDetails.currency?.designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Informations sur les chèques */}
                    {accountDetails.chequeInformation && (
                      <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                          <CreditCard className="mr-2 text-violet-600" size={20} />
                          Informations chèques
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Type de carnet par défaut</p>
                            <p className="font-medium text-gray-900">{accountDetails.chequeInformation?.defaultBookType || 'Non spécifié'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Chiffre de contrôle déclaré</p>
                            <p className="font-medium text-gray-900">{accountDetails.chequeInformation?.checkDigitDeclared || 'Non spécifié'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Fonds indisponibles */}
                    <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-red-600" size={20} />
                        Fonds indisponibles
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Fonds indisponibles crédit direct</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.unavailableDirectCreditFunds, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fonds indisponibles sans crédit direct</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.unavailableFundsWithoutDirectCredit, accountDetails.currency?.alphaCode)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Soldes */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <DollarSign className="mr-2 text-green-600" size={20} />
                        Soldes
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Solde comptable</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.accountingBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Solde disponible</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.availableBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Solde indicatif</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.indicativeBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Solde historique</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.historyBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Solde date de valeur</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.valueDateBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Solde calcul intérêts</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.balances?.interestCalculationBalance, accountDetails.currency?.alphaCode)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Mouvements */}
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-purple-600" size={20} />
                        Mouvements
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Chiffre d'affaires débit</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.movements?.debitTurnovers, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Chiffre d'affaires crédit</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.movements?.creditTurnovers, accountDetails.currency?.alphaCode)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Limites */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-orange-600" size={20} />
                        Limites et plafonds
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Plafond crédit direct</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.limits?.directCreditCeiling, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Limite découvert 1</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.limits?.overdraftLimit1, accountDetails.currency?.alphaCode)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Seuil récommande chèques</p>
                          <p className="font-medium text-gray-900">{formatCurrency(accountDetails.limits?.thresholdForReorderingCheques, accountDetails.currency?.alphaCode)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Paramètres de gestion */}
                    <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-cyan-600" size={20} />
                        Paramètres de gestion
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Fréquence calcul intérêts débit</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.frequencyOfDebitInterestCalculation}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fréquence calcul intérêts crédit</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.frequencyOfCreditInterestCalculation}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Transfert recouvrement</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.transferToDebtRecoveryProcedure}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Ouverture temporaire</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.temporaryOpening}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nantissement compte</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.accountPledging}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Code transfert temps réel</p>
                          <p className="font-medium text-gray-900">{accountDetails.managementParameters?.realTimeTransferCode || 'Aucun'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Statut */}
                    <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-gray-600" size={20} />
                        Statut du compte
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Compte joint</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.jointAccount ? 'Oui' : 'Non'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Taxable</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.taxable ? 'Oui' : 'Non'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fermeture en cours</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.pendingClosure ? 'Oui' : 'Non'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fermé</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.closed ? 'Oui' : 'Non'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Ne pas purger</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.notToBePurged ? 'Oui' : 'Non'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Code relevé</p>
                          <p className="font-medium text-gray-900">{accountDetails.status?.statementCode}</p>
                        </div>
                      </div>
                    </div>

                    {/* Informations client */}
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <User className="mr-2 text-indigo-600" size={20} />
                        Informations client
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Nom affiché</p>
                          <p className="font-medium text-gray-900">{accountDetails.customer?.displayedName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Numéro client</p>
                          <p className="font-medium text-gray-900">{accountDetails.customer?.customerNumber}</p>
                        </div>
                      </div>
                    </div>

                    {/* Utilisateur initiateur */}
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <User className="mr-2 text-yellow-600" size={20} />
                        Utilisateur initiateur
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Code</p>
                          <p className="font-medium text-gray-900">{accountDetails.userWhoInitiated?.code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nom</p>
                          <p className="font-medium text-gray-900">{accountDetails.userWhoInitiated?.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Niveau de forçage</p>
                          <p className="font-medium text-gray-900">{accountDetails.userWhoInitiated?.forcingLevel}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Langue</p>
                          <p className="font-medium text-gray-900">{accountDetails.userWhoInitiated?.language?.designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Calendar className="mr-2 text-green-600" size={20} />
                        Dates importantes
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Date d'ouverture</p>
                          <p className="font-medium text-gray-900">{formatDate(accountDetails.dates?.openingDate)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Informations techniques */}
                    <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Hash className="mr-2 text-slate-600" size={20} />
                        Informations techniques
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Response ID</p>
                          <p className="font-medium text-gray-900">{accountDetails.responseId}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Status Code</p>
                          <p className="font-medium text-gray-900">{accountDetails.statusCode}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Version Service</p>
                          <p className="font-medium text-gray-900">{accountDetails.serviceVersion}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Timestamp</p>
                          <p className="font-medium text-gray-900">{accountDetails.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-center items-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Chargement des détails...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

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

        {/* Message si aucun compte trouvé */}
        {filteredAccounts.length === 0 && !loading && (
          <div className="text-center py-12">
            {searchTerm || filterStatus !== 'all' || filterType !== 'all' ? (
              <div>
                <Search className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun résultat trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Aucun compte ne correspond à vos critères de recherche
                </p>
                <button
                  onClick={() => {
                    clearSearch();
                    setFilterStatus('all');
                    setFilterType('all');
                  }}
                  className="mt-3 text-blue-600 hover:text-blue-500 text-sm font-medium"
                >
                  Effacer tous les filtres
                </button>
              </div>
            ) : (
              <div>
                <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun compte trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">Aucun compte n'a été récupéré de l'API.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Account;