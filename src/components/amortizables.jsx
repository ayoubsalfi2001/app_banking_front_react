import React, { useState, useEffect } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { 
  User, 
  Building, 
  DollarSign, 
  Calendar, 
  CreditCard, 
  Info, 
  Search, 
  X, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  Clock,
  Hash,
  Percent,
  FileText,
  MapPin,
  Eye,
  ChevronDown,
  ChevronUp,
  Loader,
  AlertCircle,
  Target,
  TrendingDown,
  Banknote
} from 'lucide-react';

const AMORTIZABLE = () => {
  const { keycloak } = useKeycloak();
  const [loans, setLoans] = useState([]);
  const [filteredLoans, setFilteredLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiInfo, setApiInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loansPerPage] = useState(3);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  
  // États pour les détails
  const [expandedLoan, setExpandedLoan] = useState(null);
  const [loanDetails, setLoanDetails] = useState({});
  const [loadingDetails, setLoadingDetails] = useState({});

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await fetch('http://localhost:8888/AMORTIZABLE/api/loans/all', {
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
        
        setLoans(data.loans || []);
        setFilteredLoans(data.loans || []);
        setApiInfo({
          totalCustomers: data.totalCustomers,
          totalLoans: data.totalLoans,
          service: data.service,
          version: data.version,
          timestamp: data.timestamp
        });
      } catch (err) {
        console.error('Erreur:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLoans();
  }, []);

  // Fonction pour récupérer les détails d'un prêt
  const fetchLoanDetails = async (loan) => {
    const loanId = `${loan.creditIdentifier?.branch?.code}-${loan.creditIdentifier?.fileNumber}-${loan.creditIdentifier?.amendmentNumber}`;
    
    if (loanDetails[loanId]) {
      // Si les détails sont déjà chargés, on les affiche
      setExpandedLoan(expandedLoan === loanId ? null : loanId);
      return;
    }

    setLoadingDetails(prev => ({ ...prev, [loanId]: true }));
    
    try {
      const branchCode = loan.creditIdentifier?.branch?.code;
      const fileNumber = loan.creditIdentifier?.fileNumber;
      const amendmentNumber = loan.creditIdentifier?.amendmentNumber;
      
      const response = await fetch(
        `http://localhost:8888/AMORTIZABLEDETAIL/api/banking/amortizable-details/${branchCode}/${fileNumber}/${amendmentNumber}`,
        {
          headers: {
            'Authorization': `Bearer ${keycloak.token}`,
            'Content-Type': 'application/json',
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const detailsData = await response.json();
      
      setLoanDetails(prev => ({
        ...prev,
        [loanId]: detailsData
      }));
      
      setExpandedLoan(loanId);
      
    } catch (err) {
      console.error('Erreur lors du chargement des détails:', err);
      setLoanDetails(prev => ({
        ...prev,
        [loanId]: { error: err.message }
      }));
    } finally {
      setLoadingDetails(prev => ({ ...prev, [loanId]: false }));
    }
  };

  // Effet pour filtrer les prêts
  useEffect(() => {
    let filtered = loans;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(loan =>
        loan.customer?.customer?.customerNumber?.toLowerCase().includes(term) ||
        loan.customer?.customer?.displayedName?.toLowerCase().includes(term) ||
        loan.creditIdentifier?.fileNumber?.toLowerCase().includes(term) ||
        loan.loanType?.label?.toLowerCase().includes(term) ||
        loan.creditIdentifier?.branch?.designation?.toLowerCase().includes(term)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(loan => loan.state === filterStatus);
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(loan => {
        if (filterType === 'particulier') return loan.customer?.customerType === '1';
        if (filterType === 'entreprise') return loan.customer?.customerType === '2';
        return true;
      });
    }

    setFilteredLoans(filtered);
    setCurrentPage(1);
  }, [searchTerm, loans, filterStatus, filterType]);

  // Calculer les prêts pour la page actuelle
  const indexOfLastLoan = currentPage * loansPerPage;
  const indexOfFirstLoan = indexOfLastLoan - loansPerPage;
  const currentLoans = filteredLoans.slice(indexOfFirstLoan, indexOfLastLoan);
  const totalPages = Math.ceil(filteredLoans.length / loansPerPage);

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
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'MAD') => {
    if (amount === null || amount === undefined) return 'Non spécifié';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString('fr-FR');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'VA': return 'text-green-700 bg-green-100 border-green-200';
      case 'TR': return 'text-blue-700 bg-blue-100 border-blue-200';
      case 'EN': return 'text-red-700 bg-red-100 border-red-200';
      case 'SU': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'VA': return 'Valide';
      case 'TR': return 'Terminé';
      case 'EN': return 'En difficulté';
      case 'SU': return 'Suspendu';
      default: return 'Inconnu';
    }
  };

  const getCustomerIcon = (customerType) => {
    return customerType === '1' 
      ? <User className="text-blue-600" size={20} />
      : <Building className="text-green-600" size={20} />;
  };

  const getLoanTypeIcon = (loanTypeCode) => {
    switch (loanTypeCode) {
      case '104': return <DollarSign className="text-purple-600" size={16} />;
      case '105': return <Building className="text-blue-600" size={16} />;
      case '106': return <CreditCard className="text-green-600" size={16} />;
      default: return <FileText className="text-gray-600" size={16} />;
    }
  };

  // Fonction pour rendre les détails d'un prêt
  const renderLoanDetails = (loan) => {
    const loanId = `${loan.creditIdentifier?.branch?.code}-${loan.creditIdentifier?.fileNumber}-${loan.creditIdentifier?.amendmentNumber}`;
    const details = loanDetails[loanId];
    
    if (!details) return null;
    
    if (details.error) {
      return (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center text-red-700">
            <AlertCircle className="mr-2" size={20} />
            <span className="font-medium">Erreur lors du chargement des détails</span>
          </div>
          <p className="text-red-600 text-sm mt-2">{details.error}</p>
        </div>
      );
    }

    return (
      <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-8">
        <h4 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Eye className="mr-3 text-blue-600" size={24} />
          Détails Complets du Prêt
        </h4>

        {/* Métadonnées */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Info className="mr-2 text-blue-600" size={18} />
            Métadonnées
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Version du service</p>
              <p className="font-medium text-gray-900">{details.metadata?.serviceVersion}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">ID de réponse</p>
              <p className="font-medium text-gray-900">{details.metadata?.responseId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Code de statut</p>
              <p className="font-medium text-gray-900">{details.metadata?.statusCode}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Horodatage</p>
              <p className="font-medium text-gray-900">{formatTimestamp(details.metadata?.timestamp)}</p>
            </div>
          </div>
        </div>

        {/* Montants détaillés */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Banknote className="mr-2 text-green-600" size={18} />
            Montants Détaillés
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Montant du prêt</p>
              <p className="font-bold text-green-600 text-2xl">
                {formatCurrency(details.amounts?.loanAmount, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Mensualité constante</p>
              <p className="font-bold text-blue-600 text-2xl">
                {formatCurrency(details.amounts?.constantInstallmentAmount, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Frais</p>
              <p className="font-bold text-purple-600 text-2xl">
                {formatCurrency(details.fees?.feesAmount, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Taux d'origine</p>
              <p className="font-bold text-orange-600 text-2xl">
                {details.amounts?.fileRates?.originOrFixRate}%
              </p>
            </div>
          </div>
        </div>

        {/* Capital et intérêts */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <TrendingDown className="mr-2 text-red-600" size={18} />
            Capital et Intérêts
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-red-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Remboursement cumulé du capital</p>
              <p className="font-bold text-red-600 text-2xl">
                {formatCurrency(details.capital?.cumulativeRepayment, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Intérêts cumulés</p>
              <p className="font-bold text-yellow-600 text-2xl">
                {formatCurrency(details.interest?.cumulativeInterest, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Taux d'intérêt</p>
              <p className="font-bold text-indigo-600 text-2xl">
                {details.interest?.interestRate}%
              </p>
            </div>
          </div>
        </div>

        {/* Échéancier */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Calendar className="mr-2 text-purple-600" size={18} />
            Échéancier
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Total échéances</p>
              <p className="font-bold text-purple-600 text-3xl">{details.schedule?.totalInstallmentsNumber}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Échéances restantes</p>
              <p className="font-bold text-green-600 text-3xl">{details.schedule?.installmentsNumber}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Dernière échéance déclenchée</p>
              <p className="font-bold text-blue-600 text-3xl">{details.schedule?.lastTriggeredInstallment}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Périodicité</p>
              <p className="font-bold text-orange-600 text-2xl">
                {details.schedule?.periodicityUnit === 'M' ? 'Mensuelle' : details.schedule?.periodicityUnit}
              </p>
            </div>
          </div>
        </div>

        {/* Dates importantes */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Clock className="mr-2 text-teal-600" size={18} />
            Dates Importantes
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-teal-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Date d'établissement</p>
              <p className="font-medium text-gray-900 text-lg">{formatDate(details.dates?.establishmentDate)}</p>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Première échéance</p>
              <p className="font-medium text-gray-900 text-lg">{formatDate(details.dates?.firstInstallmentDate)}</p>
            </div>
            <div className="bg-sky-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Dernière échéance</p>
              <p className="font-medium text-gray-900 text-lg">{formatDate(details.dates?.lastInstallmentDate)}</p>
            </div>
          </div>
        </div>

        {/* Déblocage des fonds */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Target className="mr-2 text-emerald-600" size={18} />
            Déblocage des Fonds
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Déblocages cumulés</p>
              <p className="font-bold text-emerald-600 text-2xl">
                {formatCurrency(details.fundsReleases?.cumulativeFundsReleases, details.fileCurrency?.alphaCode)}
              </p>
            </div>
            <div className="bg-lime-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Date du dernier déblocage</p>
              <p className="font-medium text-gray-900 text-lg">{formatDate(details.fundsReleases?.lastFundsReleaseDate)}</p>
            </div>
          </div>
        </div>

        {/* Taux et pourcentages */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Percent className="mr-2 text-pink-600" size={18} />
            Taux et Pourcentages
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-pink-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Taux Annuel Effectif Global (TEG)</p>
              <p className="font-bold text-pink-600 text-3xl">
                {details.annualPercentageRate?.annualPercentageRate}%
              </p>
            </div>
            <div className="bg-rose-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Taux d'intérêt</p>
              <p className="font-bold text-rose-600 text-3xl">
                {details.interest?.interestRate}%
              </p>
            </div>
          </div>
        </div>

        {/* Informations client détaillées */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <User className="mr-2 text-violet-600" size={18} />
            Client et Utilisateur
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h6 className="font-medium text-gray-700 mb-2">Informations Client</h6>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Nom affiché</p>
                  <p className="font-medium text-gray-900">{details.customer?.displayedName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Numéro client</p>
                  <p className="font-medium text-gray-900">{details.customer?.customerNumber}</p>
                </div>
              </div>
            </div>
            <div>
              <h6 className="font-medium text-gray-700 mb-2">Utilisateur Gestionnaire</h6>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Nom</p>
                  <p className="font-medium text-gray-900">{details.user?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Code</p>
                  <p className="font-medium text-gray-900">{details.user?.code}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statut du dossier */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h5 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <AlertCircle className="mr-2 text-amber-600" size={18} />
            Statut du Dossier
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Statut du dossier</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(details.status?.fileStatus)}`}>
                {getStatusLabel(details.status?.fileStatus)}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Grade actuel</p>
              <p className="font-medium text-gray-900">
                {details.status?.fileGrade?.currentFileGrade?.designation} 
                <span className="text-gray-500 ml-2">({details.status?.fileGrade?.currentFileGrade?.code})</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des prêts amortissables...</p>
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
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            <TrendingUp className="inline-block mr-2 text-blue-600" />
            Prêts Amortissables - Détails Complets
          </h1>
          
          {apiInfo && (
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center mb-4">
                <Info className="text-blue-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-800">Informations API</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Service</p>
                  <p className="font-medium text-gray-900">{apiInfo.service}</p>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Total Prêts</p>
                  <p className="font-medium text-gray-900">{apiInfo.totalLoans}</p>
                </div>
                <div className="bg-purple-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Total Clients</p>
                  <p className="font-medium text-gray-900">{apiInfo.totalCustomers}</p>
                </div>
                <div className="bg-orange-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Version</p>
                  <p className="font-medium text-gray-900">{apiInfo.version}</p>
                </div>
                <div className="bg-yellow-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Timestamp</p>
                  <p className="font-medium text-gray-900">{formatTimestamp(apiInfo.timestamp)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher par client, numéro dossier, type prêt..."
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
              
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="VA">Valides</option>
                  <option value="TR">Terminés</option>
                  <option value="EN">En difficulté</option>
                  <option value="SU">Suspendus</option>
                </select>
              </div>
              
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
            
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {filteredLoans.length} prêt{filteredLoans.length > 1 ? 's' : ''} trouvé{filteredLoans.length > 1 ? 's' : ''}
                {(searchTerm || filterStatus !== 'all' || filterType !== 'all') && 
                  ` (filtré${filteredLoans.length > 1 ? 's' : ''} sur ${loans.length})`}
              </span>
              
              {totalPages > 1 && (
                <span className="text-sm text-gray-600">
                  Page {currentPage} sur {totalPages}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Liste des prêts avec TOUS les détails */}
        <div className="space-y-12">
          {currentLoans.map((loan, index) => {
            const loanId = `${loan.creditIdentifier?.branch?.code}-${loan.creditIdentifier?.fileNumber}-${loan.creditIdentifier?.amendmentNumber}`;
            const isExpanded = expandedLoan === loanId;
            const isLoadingDetails = loadingDetails[loanId];
            
            return (
              <div key={index} className="bg-white rounded-lg shadow-lg border-2 border-gray-200 overflow-hidden mb-8">
                {/* En-tête du prêt */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-6 border-b-2 border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      {getCustomerIcon(loan.customer?.customerType)}
                      <div className="ml-3">
                        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                          {getLoanTypeIcon(loan.loanType?.code)}
                          <span className="ml-2">{loan.loanType?.label}</span>
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <span className="mr-4">N° Dossier: {loan.creditIdentifier?.fileNumber}</span>
                          <span className="mr-4">Code: {loan.loanType?.code}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(loan.state)}`}>
                            {getStatusLabel(loan.state)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(loan.outstandingCapital?.amount, loan.currency?.alphaCode)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Capital restant dû
                      </div>
                    </div>
                  </div>
                </div>

                {/* Corps du prêt - TOUS LES DÉTAILS */}
                <div className="p-8">
                  
                  {/* Informations générales */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <FileText className="mr-2 text-blue-600" size={20} />
                      Informations générales
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">N° Amendement</p>
                        <p className="font-medium text-gray-900">{loan.creditIdentifier?.amendmentNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">N° Ordre</p>
                        <p className="font-medium text-gray-900">{loan.creditIdentifier?.orderNumber || 'Aucun'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Périodicité</p>
                        <p className="font-medium text-gray-900">{loan.installmentPeriods === 'M' ? 'Mensuelle' : loan.installmentPeriods}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Statut</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(loan.state)}`}>
                          {getStatusLabel(loan.state)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Montants et devise */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <DollarSign className="mr-2 text-green-600" size={20} />
                      Montants et devise
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">Montant initial</p>
                        <p className="font-bold text-gray-900 text-2xl">
                          {formatCurrency(loan.amount?.amount1, loan.currency?.alphaCode)}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">Capital restant dû</p>
                        <p className="font-bold text-green-600 text-2xl">
                          {formatCurrency(loan.outstandingCapital?.amount, loan.currency?.alphaCode)}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">Montant impayé</p>
                        <p className="font-bold text-red-600 text-2xl">
                          {formatCurrency(loan.unpaidAmount?.amount, loan.currency?.alphaCode)}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-gray-600">Devise</p>
                        <p className="font-medium text-gray-900">{loan.currency?.designation}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Code devise</p>
                        <p className="font-medium text-gray-900">{loan.currency?.alphaCode}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Code numérique</p>
                        <p className="font-medium text-gray-900">{loan.currency?.numericCode}</p>
                      </div>
                    </div>
                  </div>

                  {/* Durée et taux */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <Percent className="mr-2 text-purple-600" size={20} />
                      Durée et taux
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                        <p className="text-sm text-gray-600">Durée totale</p>
                        <p className="font-bold text-purple-600 text-3xl">{loan.monthsDuration?.number1}</p>
                        <p className="text-sm text-gray-500">mois</p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                        <p className="text-sm text-gray-600">Échéances restantes</p>
                        <p className="font-bold text-blue-600 text-3xl">{loan.numberRemainingInstallments}</p>
                        <p className="text-sm text-gray-500">restantes</p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                        <p className="text-sm text-gray-600">Taux d'intérêt</p>
                        <p className="font-bold text-green-600 text-3xl">{loan.creditRate?.interestRate}</p>
                        <p className="text-sm text-gray-500">%</p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                        <p className="text-sm text-gray-600">TEG</p>
                        <p className="font-bold text-red-600 text-3xl">{loan.creditRate?.teg}</p>
                        <p className="text-sm text-gray-500">%</p>
                      </div>
                    </div>
                  </div>

                  {/* Dates importantes */}
                  <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <Calendar className="mr-2 text-orange-600" size={20} />
                      Dates importantes
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">Date d'établissement</p>
                        <p className="font-medium text-gray-900 text-lg">{formatDate(loan.establishmentDate?.date1)}</p>
                        <p className="text-xs text-gray-500 mt-1">Comparateur: {loan.establishmentDate?.comparator}</p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">Date dernière échéance</p>
                        <p className="font-medium text-gray-900 text-lg">{formatDate(loan.lastInstallmentDate?.date1)}</p>
                        <p className="text-xs text-gray-500 mt-1">Comparateur: {loan.lastInstallmentDate?.comparator}</p>
                      </div>
                    </div>
                  </div>

                  {/* Agence */}
                  <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <MapPin className="mr-2 text-teal-600" size={20} />
                      Agence
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Nom agence</p>
                        <p className="font-medium text-gray-900 text-lg">{loan.creditIdentifier?.branch?.designation}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Code agence</p>
                        <p className="font-medium text-gray-900 text-lg">{loan.creditIdentifier?.branch?.code}</p>
                      </div>
                    </div>
                  </div>

                  {/* Informations client complètes */}
                  <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      {getCustomerIcon(loan.customer?.customerType)}
                      <span className="ml-2">Informations client complètes</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Nom affiché</p>
                        <p className="font-medium text-gray-900">{loan.customer?.customer?.displayedName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Numéro client</p>
                        <p className="font-medium text-gray-900">{loan.customer?.customer?.customerNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Type client</p>
                        <p className="font-medium text-gray-900">
                          {loan.customer?.customerType === '1' ? 'Particulier' : 'Entreprise'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Profil actif</p>
                        <p className="font-medium text-gray-900">{loan.customer?.activeProfile?.designation}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Code profil</p>
                        <p className="font-medium text-gray-900">{loan.customer?.activeProfile?.code}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Chargé de clientèle</p>
                        <p className="font-medium text-gray-900">{loan.customer?.customerOfficer?.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Code chargé</p>
                        <p className="font-medium text-gray-900">{loan.customer?.customerOfficer?.code}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Identifiant national</p>
                        <p className="font-medium text-gray-900">{loan.customer?.nationalIdentifier || 'Non renseigné'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Détails techniques */}
                  <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <Hash className="mr-2 text-gray-600" size={20} />
                      Détails techniques
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Comparateur durée</p>
                        <p className="font-medium text-gray-900">{loan.monthsDuration?.comparator}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Comparateur montant</p>
                        <p className="font-medium text-gray-900">{loan.amount?.comparator}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Nombre de décimales</p>
                        <p className="font-medium text-gray-900">{loan.currency?.numberOfDecimals}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bouton pour afficher les détails */}
                  <div className="flex justify-center mb-6">
                    <button
                      onClick={() => fetchLoanDetails(loan)}
                      disabled={isLoadingDetails}
                      className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all ${
                        isLoadingDetails
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : isExpanded
                          ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-300'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-300'
                      }`}
                    >
                      {isLoadingDetails ? (
                        <>
                          <Loader className="animate-spin mr-2" size={20} />
                          Chargement des détails...
                        </>
                      ) : (
                        <>
                          <Eye className="mr-2" size={20} />
                          {isExpanded ? 'Masquer les détails' : 'Voir les détails complets'}
                          {isExpanded ? <ChevronUp className="ml-2" size={20} /> : <ChevronDown className="ml-2" size={20} />}
                        </>
                      )}
                    </button>
                  </div>

                  {/* Affichage des détails si expanded */}
                  {isExpanded && renderLoanDetails(loan)}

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

        {/* Message si aucun prêt trouvé */}
        {filteredLoans.length === 0 && !loading && (
          <div className="text-center py-12">
            {searchTerm || filterStatus !== 'all' || filterType !== 'all' ? (
              <div>
                <Search className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun résultat trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Aucun prêt ne correspond à vos critères de recherche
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
                <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun prêt trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">Aucun prêt n'a été récupéré de l'API.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AMORTIZABLE;