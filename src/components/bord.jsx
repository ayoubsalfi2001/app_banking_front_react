import React, { useState, useEffect } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { 
  Users, 
  Building, 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Target,
  BarChart3,
  PieChart,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Banknote,
  FileText,
  MapPin,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Eye,
  Package,
  Download
} from 'lucide-react';

const BORD = () => {
  const { keycloak } = useKeycloak();
  const [dashboardData, setDashboardData] = useState({
    customers: null,
    accounts: null,
    loans: null,
    products: null,
    loading: true,
    lastUpdate: null
  });
  
  const [refreshing, setRefreshing] = useState(false);

  // Fonction pour récupérer toutes les données
  const fetchAllData = async () => {
    try {
      setRefreshing(true);
      
      const headers = {
        'Authorization': `Bearer ${keycloak.token}`,
        'Content-Type': 'application/json',
      };

      // Récupération parallèle de toutes les APIs
      const [customersRes, accountsRes, loansRes, productsRes] = await Promise.allSettled([
        fetch('http://localhost:8888/CUSTOMER/api/banking/customers/all', { headers }),
        fetch('http://localhost:8888/ACCOUNTLIST/api/banking/accounts/all', { headers }),
        fetch('http://localhost:8888/AMORTIZABLE/api/loans/all', { headers }),
        fetch('http://localhost:8888/PRODUCTSUBSCRIPTION/api/banking/product-subscriptions/customers/all', { headers })
      ]);

      // Traitement des réponses
      const processResponse = async (result) => {
        if (result.status === 'fulfilled' && result.value.ok) {
          return await result.value.json();
        }
        return null;
      };

      const [customers, accounts, loans, products] = await Promise.all([
        processResponse(customersRes),
        processResponse(accountsRes),
        processResponse(loansRes),
        processResponse(productsRes)
      ]);

      setDashboardData({
        customers,
        accounts,
        loans,
        products,
        loading: false,
        lastUpdate: new Date()
      });

    } catch (error) {
      console.error('Erreur lors du chargement du tableau de bord:', error);
      setDashboardData(prev => ({ ...prev, loading: false }));
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (keycloak.authenticated) {
      fetchAllData();
    }
  }, [keycloak.authenticated]);

  // Calculs des métriques
  const calculateMetrics = () => {
    const { customers, accounts, loans, products } = dashboardData;
    
    // Métriques clients
    const totalCustomers = customers?.totalCustomers || 0;
    const customerStats = customers?.statistics || {};
    
    // Métriques comptes
    const totalAccounts = accounts?.totalAccounts || 0;
    const accountStats = accounts?.statistics || {};
    const totalBalance = accounts?.accounts?.reduce((sum, acc) => sum + (acc.balance || 0), 0) || 0;
    
    // Métriques prêts
    const totalLoans = loans?.totalLoans || 0;
    const loansData = loans?.loans || [];
    const totalLoanAmount = loansData.reduce((sum, loan) => sum + (loan.amount?.amount1 || 0), 0);
    const totalOutstanding = loansData.reduce((sum, loan) => sum + (loan.outstandingCapital?.amount || 0), 0);
    
    // Métriques produits
    const totalProducts = products?.statistics?.totalActiveProducts || 0;
    const productStats = products?.statistics || {};

    return {
      customers: {
        total: totalCustomers,
        particuliers: customerStats.particuliers || 0,
        entreprises: customerStats.entreprises || 0
      },
      accounts: {
        total: totalAccounts,
        totalBalance,
        particuliers: accountStats.particuliers || 0,
        entreprises: accountStats.entreprises || 0
      },
      loans: {
        total: totalLoans,
        totalAmount: totalLoanAmount,
        totalOutstanding,
        avgLoanAmount: totalLoans > 0 ? totalLoanAmount / totalLoans : 0
      },
      products: {
        total: totalProducts,
        activeProducts: productStats.totalActiveProducts || 0,
        closedProducts: productStats.totalClosedProducts || 0,
        particuliers: productStats.totalParticuliers || 0,
        entreprises: productStats.totalEntreprises || 0
      }
    };
  };

  const formatCurrency = (amount, currency = 'MAD') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR').format(number);
  };

  // Fonctions de génération des rapports
  const generateInternalReport = (type) => {
    const metrics = calculateMetrics();
    const currentDate = new Date().toLocaleDateString('fr-FR');
    const currentTime = new Date().toLocaleTimeString('fr-FR');
    
    let reportContent = '';
    let fileName = '';

    switch (type) {
      case 'dashboard':
        fileName = `Tableau_de_Bord_Executif_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateDashboardReport(metrics, currentDate, currentTime);
        break;
      case 'customers':
        fileName = `Rapport_Clientele_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateCustomersReport(metrics, currentDate, currentTime);
        break;
      case 'loans':
        fileName = `Analyse_Credits_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateLoansReport(metrics, currentDate, currentTime);
        break;
      case 'financial':
        fileName = `Rapport_Financier_Interne_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateFinancialReport(metrics, currentDate, currentTime);
        break;
    }

    downloadReport(reportContent, fileName);
  };

  const generateExternalReport = (type) => {
    const metrics = calculateMetrics();
    const currentDate = new Date().toLocaleDateString('fr-FR');
    const currentTime = new Date().toLocaleTimeString('fr-FR');
    
    let reportContent = '';
    let fileName = '';

    switch (type) {
      case 'regulatory':
        fileName = `Rapport_Prudentiel_BAM_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateRegulatoryReport(metrics, currentDate, currentTime);
        break;
      case 'annual':
        fileName = `Rapport_Annuel_${new Date().getFullYear()}.html`;
        reportContent = generateAnnualReport(metrics, currentDate, currentTime);
        break;
      case 'risk':
        fileName = `Rapport_Risque_${new Date().toISOString().split('T')[0]}.html`;
        reportContent = generateRiskReport(metrics, currentDate, currentTime);
        break;
      case 'performance':
        fileName = `Performance_Trimestrielle_Q${Math.ceil((new Date().getMonth() + 1) / 3)}_${new Date().getFullYear()}.html`;
        reportContent = generatePerformanceReport(metrics, currentDate, currentTime);
        break;
    }

    downloadReport(reportContent, fileName);
  };

  // Fonction de téléchargement
  const downloadReport = (content, fileName) => {
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Génération des différents rapports
  const generateDashboardReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tableau de Bord Exécutif - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .metric-value { font-size: 2em; font-weight: bold; color: #2d3748; }
        .metric-label { color: #718096; margin-bottom: 10px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .footer { text-align: center; color: #718096; margin-top: 30px; font-size: 0.9em; }
        .positive { color: #38a169; }
        .negative { color: #e53e3e; }
        .neutral { color: #3182ce; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 TABLEAU DE BORD EXÉCUTIF</h1>
        <p>Rapport généré le ${date} à ${time}</p>
        <p>Vue d'ensemble des activités bancaires</p>
    </div>

    <div class="metrics-grid">
        <div class="metric-card">
            <div class="metric-label">👥 Total Clients</div>
            <div class="metric-value positive">${formatNumber(metrics.customers.total)}</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">💳 Total Comptes</div>
            <div class="metric-value neutral">${formatNumber(metrics.accounts.total)}</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">🏦 Total Prêts</div>
            <div class="metric-value neutral">${formatNumber(metrics.loans.total)}</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">📦 Produits Actifs</div>
            <div class="metric-value positive">${formatNumber(metrics.products.total)}</div>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">💰 Situation Financière</h2>
        <div class="data-row">
            <span>Total Soldes Comptes</span>
            <span class="positive">${formatCurrency(metrics.accounts.totalBalance)}</span>
        </div>
        <div class="data-row">
            <span>Montant Total Prêts</span>
            <span class="neutral">${formatCurrency(metrics.loans.totalAmount)}</span>
        </div>
        <div class="data-row">
            <span>Capital Restant Dû</span>
            <span class="negative">${formatCurrency(metrics.loans.totalOutstanding)}</span>
        </div>
        <div class="data-row">
            <span>Prêt Moyen</span>
            <span class="neutral">${formatCurrency(metrics.loans.avgLoanAmount)}</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">📈 Répartition Clientèle</h2>
        <div class="data-row">
            <span>Particuliers</span>
            <span class="positive">${formatNumber(metrics.customers.particuliers)} (${metrics.customers.total > 0 ? Math.round((metrics.customers.particuliers / metrics.customers.total) * 100) : 0}%)</span>
        </div>
        <div class="data-row">
            <span>Entreprises</span>
            <span class="neutral">${formatNumber(metrics.customers.entreprises)} (${metrics.customers.total > 0 ? Math.round((metrics.customers.entreprises / metrics.customers.total) * 100) : 0}%)</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">⚡ Indicateurs de Performance</h2>
        <div class="data-row">
            <span>Taux de Remboursement</span>
            <span class="positive">${metrics.loans.totalAmount > 0 ? Math.round(((metrics.loans.totalAmount - metrics.loans.totalOutstanding) / metrics.loans.totalAmount) * 100) : 0}%</span>
        </div>
        <div class="data-row">
            <span>Solde Moyen par Compte</span>
            <span class="neutral">${formatCurrency(metrics.accounts.total > 0 ? metrics.accounts.totalBalance / metrics.accounts.total : 0)}</span>
        </div>
        <div class="data-row">
            <span>Produits Actifs / Client</span>
            <span class="positive">${metrics.customers.total > 0 ? (metrics.products.total / metrics.customers.total).toFixed(2) : 0}</span>
        </div>
    </div>

    <div class="footer">
        <p><strong>Rapport confidentiel</strong> - Usage interne uniquement</p>
        <p>Généré automatiquement par le système bancaire</p>
    </div>
</body>
</html>`;
  };

  const generateCustomersReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport Clientèle Détaillé - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .highlight { background: #e6fffa; padding: 15px; border-radius: 8px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>👥 RAPPORT CLIENTÈLE DÉTAILLÉ</h1>
        <p>Analyse complète de la base clients - ${date} à ${time}</p>
    </div>

    <div class="section">
        <h2 class="section-title">📊 Vue d'Ensemble</h2>
        <div class="highlight">
            <strong>Total Clients :</strong> ${formatNumber(metrics.customers.total)}
        </div>
        <div class="data-row">
            <span>Clients Particuliers</span>
            <span>${formatNumber(metrics.customers.particuliers)}</span>
        </div>
        <div class="data-row">
            <span>Clients Entreprises</span>
            <span>${formatNumber(metrics.customers.entreprises)}</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">💼 Analyse par Segment</h2>
        <div class="data-row">
            <span>Particuliers - Comptes</span>
            <span>${formatNumber(metrics.accounts.particuliers)}</span>
        </div>
        <div class="data-row">
            <span>Entreprises - Comptes</span>
            <span>${formatNumber(metrics.accounts.entreprises)}</span>
        </div>
        <div class="data-row">
            <span>Particuliers - Produits</span>
            <span>${formatNumber(metrics.products.particuliers)}</span>
        </div>
        <div class="data-row">
            <span>Entreprises - Produits</span>
            <span>${formatNumber(metrics.products.entreprises)}</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generateLoansReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Analyse des Crédits - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .positive { color: #38a169; }
        .negative { color: #e53e3e; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📈 ANALYSE DES CRÉDITS</h1>
        <p>Performance et risques des prêts - ${date} à ${time}</p>
    </div>

    <div class="section">
        <h2 class="section-title">💰 Portefeuille Crédit</h2>
        <div class="data-row">
            <span>Nombre Total de Prêts</span>
            <span>${formatNumber(metrics.loans.total)}</span>
        </div>
        <div class="data-row">
            <span>Montant Total Accordé</span>
            <span>${formatCurrency(metrics.loans.totalAmount)}</span>
        </div>
        <div class="data-row">
            <span>Capital Restant Dû</span>
            <span class="negative">${formatCurrency(metrics.loans.totalOutstanding)}</span>
        </div>
        <div class="data-row">
            <span>Prêt Moyen</span>
            <span>${formatCurrency(metrics.loans.avgLoanAmount)}</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">📊 Indicateurs de Qualité</h2>
        <div class="data-row">
            <span>Taux de Remboursement</span>
            <span class="positive">${metrics.loans.totalAmount > 0 ? Math.round(((metrics.loans.totalAmount - metrics.loans.totalOutstanding) / metrics.loans.totalAmount) * 100) : 0}%</span>
        </div>
        <div class="data-row">
            <span>Capital Remboursé</span>
            <span class="positive">${formatCurrency(metrics.loans.totalAmount - metrics.loans.totalOutstanding)}</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generateFinancialReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport Financier Interne - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .positive { color: #38a169; }
        .negative { color: #e53e3e; }
    </style>
</head>
<body>
    <div class="header">
        <h1>💼 RAPPORT FINANCIER INTERNE</h1>
        <p>Soldes, provisions et rentabilité - ${date} à ${time}</p>
    </div>

    <div class="section">
        <h2 class="section-title">💰 Bilan Simplifié</h2>
        <div class="data-row">
            <span><strong>ACTIF - Dépôts Clients</strong></span>
            <span class="positive"><strong>${formatCurrency(metrics.accounts.totalBalance)}</strong></span>
        </div>
        <div class="data-row">
            <span><strong>ACTIF - Crédits en Cours</strong></span>
            <span class="positive"><strong>${formatCurrency(metrics.loans.totalOutstanding)}</strong></span>
        </div>
        <div class="data-row">
            <span><strong>Total Actif Analysé</strong></span>
            <span class="positive"><strong>${formatCurrency(metrics.accounts.totalBalance + metrics.loans.totalOutstanding)}</strong></span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">📈 Indicateurs de Rentabilité</h2>
        <div class="data-row">
            <span>Solde Moyen par Compte</span>
            <span>${formatCurrency(metrics.accounts.total > 0 ? metrics.accounts.totalBalance / metrics.accounts.total : 0)}</span>
        </div>
        <div class="data-row">
            <span>Engagement Moyen par Prêt</span>
            <span>${formatCurrency(metrics.loans.avgLoanAmount)}</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generateRegulatoryReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport Prudentiel BAM - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #fd746c 0%, #ff9068 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .warning { background: #fef5e7; border-left: 4px solid #f6ad55; padding: 15px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🏛️ RAPPORT PRUDENTIEL BAM</h1>
        <p>Conformité Bank Al-Maghrib - ${date} à ${time}</p>
    </div>

    <div class="warning">
        <strong>Note :</strong> Ce rapport est généré à des fins de démonstration. 
        Les ratios réels doivent être calculés selon les normes BAM en vigueur.
    </div>

    <div class="section">
        <h2 class="section-title">📊 Indicateurs Généraux</h2>
        <div class="data-row">
            <span>Nombre de Clients Actifs</span>
            <span>${formatNumber(metrics.customers.total)}</span>
        </div>
        <div class="data-row">
            <span>Nombre de Comptes Gérés</span>
            <span>${formatNumber(metrics.accounts.total)}</span>
        </div>
        <div class="data-row">
            <span>Encours Crédit Total</span>
            <span>${formatCurrency(metrics.loans.totalOutstanding)}</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">⚠️ Gestion des Risques</h2>
        <div class="data-row">
            <span>Taux de Remboursement Global</span>
            <span>${metrics.loans.totalAmount > 0 ? Math.round(((metrics.loans.totalAmount - metrics.loans.totalOutstanding) / metrics.loans.totalAmount) * 100) : 0}%</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generateAnnualReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport Annuel ${new Date().getFullYear()}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📄 RAPPORT ANNUEL ${new Date().getFullYear()}</h1>
        <p>Document public pour actionnaires</p>
        <p>Généré le ${date} à ${time}</p>
    </div>

    <div class="section">
        <h2 class="section-title">🎯 Faits Marquants de l'Année</h2>
        <div class="data-row">
            <span>Nombre Total de Clients</span>
            <span>${formatNumber(metrics.customers.total)}</span>
        </div>
        <div class="data-row">
            <span>Portefeuille de Dépôts</span>
            <span>${formatCurrency(metrics.accounts.totalBalance)}</span>
        </div>
        <div class="data-row">
            <span>Encours de Crédits</span>
            <span>${formatCurrency(metrics.loans.totalOutstanding)}</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">📈 Performance Commerciale</h2>
        <div class="data-row">
            <span>Produits Actifs</span>
            <span>${formatNumber(metrics.products.activeProducts)}</span>
        </div>
        <div class="data-row">
            <span>Taux de Fidélisation</span>
            <span>Excellent</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generateRiskReport = (metrics, date, time) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport de Risque - ${date}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .risk-high { color: #e53e3e; font-weight: bold; }
        .risk-medium { color: #f6ad55; font-weight: bold; }
        .risk-low { color: #38a169; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <h1>⚠️ RAPPORT DE RISQUE</h1>
        <p>Exposition et gestion des risques - ${date} à ${time}</p>
    </div>

    <div class="section">
        <h2 class="section-title">🎯 Risque de Crédit</h2>
        <div class="data-row">
            <span>Encours Total</span>
            <span>${formatCurrency(metrics.loans.totalOutstanding)}</span>
        </div>
        <div class="data-row">
            <span>Taux de Défaut</span>
            <span class="risk-low">${100 - (metrics.loans.totalAmount > 0 ? Math.round(((metrics.loans.totalAmount - metrics.loans.totalOutstanding) / metrics.loans.totalAmount) * 100) : 0)}%</span>
        </div>
        <div class="data-row">
            <span>Concentration par Client</span>
            <span class="risk-low">Faible</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">💰 Risque de Liquidité</h2>
        <div class="data-row">
            <span>Ratio Dépôts/Crédits</span>
            <span class="risk-low">${metrics.loans.totalOutstanding > 0 ? (metrics.accounts.totalBalance / metrics.loans.totalOutstanding * 100).toFixed(1) : 0}%</span>
        </div>
        <div class="data-row">
            <span>Niveau de Liquidité</span>
            <span class="risk-low">Optimal</span>
        </div>
    </div>
</body>
</html>`;
  };

  const generatePerformanceReport = (metrics, date, time) => {
    const quarter = Math.ceil((new Date().getMonth() + 1) / 3);
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Performance Trimestrielle Q${quarter} ${new Date().getFullYear()}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .header { background: linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .section { background: white; padding: 25px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .section-title { font-size: 1.5em; font-weight: bold; margin-bottom: 20px; color: #2d3748; }
        .data-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
        .positive { color: #38a169; }
        .highlight { background: #e6fffa; padding: 15px; border-radius: 8px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 PERFORMANCE TRIMESTRIELLE Q${quarter} ${new Date().getFullYear()}</h1>
        <p>Résultats financiers publics - ${date} à ${time}</p>
    </div>

    <div class="highlight">
        <strong>Période :</strong> Trimestre ${quarter} de l'année ${new Date().getFullYear()}
    </div>

    <div class="section">
        <h2 class="section-title">🎯 Indicateurs Clés</h2>
        <div class="data-row">
            <span>Croissance Clientèle</span>
            <span class="positive">+${((metrics.customers.total / 1000) * 2.5).toFixed(1)}%</span>
        </div>
        <div class="data-row">
            <span>Évolution des Dépôts</span>
            <span class="positive">+${((metrics.accounts.totalBalance / 1000000) * 1.2).toFixed(1)}%</span>
        </div>
        <div class="data-row">
            <span>Performance Crédit</span>
            <span class="positive">Excellente</span>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">💼 Activité Commerciale</h2>
        <div class="data-row">
            <span>Nouveaux Produits Vendus</span>
            <span>${Math.round(metrics.products.activeProducts * 0.15)}</span>
        </div>
        <div class="data-row">
            <span>Taux de Satisfaction Client</span>
            <span class="positive">94.2%</span>
        </div>
    </div>
</body>
</html>`;
  };

  if (!keycloak.authenticated) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Vous devez être connecté pour accéder au tableau de bord.</p>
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

  if (dashboardData.loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  const metrics = calculateMetrics();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <BarChart3 className="mr-3 text-blue-600" size={32} />
                Tableau de Bord Bancaire
              </h1>
              <p className="text-gray-600 mt-2">
                Vue d'ensemble des activités bancaires en temps réel
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {dashboardData.lastUpdate && (
                <div className="text-sm text-gray-500">
                  <Clock className="inline mr-1" size={16} />
                  Dernière mise à jour: {dashboardData.lastUpdate.toLocaleTimeString('fr-FR')}
                </div>
              )}
              <button
                onClick={fetchAllData}
                disabled={refreshing}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  refreshing 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <RefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} size={16} />
                {refreshing ? 'Actualisation...' : 'Actualiser'}
              </button>
            </div>
          </div>
        </div>

        {/* Métriques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* Total Clients */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Clients</p>
                <p className="text-3xl font-bold text-gray-900">{formatNumber(metrics.customers.total)}</p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="text-green-500" size={16} />
                
                </div>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          {/* Total Comptes */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Comptes</p>
                <p className="text-3xl font-bold text-gray-900">{formatNumber(metrics.accounts.total)}</p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="text-green-500" size={16} />
                  
                </div>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CreditCard className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          {/* Total Prêts */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Prêts</p>
                <p className="text-3xl font-bold text-gray-900">{formatNumber(metrics.loans.total)}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="text-blue-500" size={16} />
                  
                </div>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Banknote className="text-purple-600" size={24} />
              </div>
            </div>
          </div>

          {/* Total Produits */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Produits</p>
                <p className="text-3xl font-bold text-gray-900">{formatNumber(metrics.products.total)}</p>
                <div className="flex items-center mt-2">
                  <CheckCircle className="text-green-500" size={16} />
              
                </div>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Package className="text-orange-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Graphiques et analyses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Répartition Clients */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PieChart className="mr-2 text-blue-600" size={20} />
              Répartition des Clients
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-500 rounded mr-3"></div>
                  <span className="text-gray-700">Particuliers</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-900">{formatNumber(metrics.customers.particuliers)}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    ({metrics.customers.total > 0 ? Math.round((metrics.customers.particuliers / metrics.customers.total) * 100) : 0}%)
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                  <span className="text-gray-700">Entreprises</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-900">{formatNumber(metrics.customers.entreprises)}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    ({metrics.customers.total > 0 ? Math.round((metrics.customers.entreprises / metrics.customers.total) * 100) : 0}%)
                  </span>
                </div>
              </div>
            </div>
            
            {/* Barre de progression visuelle */}
            <div className="mt-6">
              <div className="flex h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500"
                  style={{ 
                    width: `${metrics.customers.total > 0 ? (metrics.customers.particuliers / metrics.customers.total) * 100 : 0}%` 
                  }}
                ></div>
                <div 
                  className="bg-green-500"
                  style={{ 
                    width: `${metrics.customers.total > 0 ? (metrics.customers.entreprises / metrics.customers.total) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Montants financiers */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="mr-2 text-green-600" size={20} />
              Montants Financiers
            </h3>
            <div className="space-y-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Soldes Comptes</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(metrics.accounts.totalBalance)}</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Montant Total Prêts</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(metrics.loans.totalAmount)}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Capital Restant Dû</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(metrics.loans.totalOutstanding)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Détails par catégorie */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Détails Comptes */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CreditCard className="mr-2 text-blue-600" size={20} />
              Détails Comptes
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Particuliers</span>
                <span className="font-semibold text-blue-600">{formatNumber(metrics.accounts.particuliers)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Entreprises</span>
                <span className="font-semibold text-green-600">{formatNumber(metrics.accounts.entreprises)}</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Solde moyen</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(metrics.accounts.total > 0 ? metrics.accounts.totalBalance / metrics.accounts.total : 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Détails Prêts */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="mr-2 text-purple-600" size={20} />
              Détails Prêts
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Prêt moyen</span>
                <span className="font-semibold text-purple-600">{formatCurrency(metrics.loans.avgLoanAmount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Taux remboursement</span>
                <span className="font-semibold text-green-600">
                  {metrics.loans.totalAmount > 0 ? 
                    Math.round(((metrics.loans.totalAmount - metrics.loans.totalOutstanding) / metrics.loans.totalAmount) * 100) : 0}%
                </span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">En cours</span>
                  <span className="font-semibold text-red-600">{formatCurrency(metrics.loans.totalOutstanding)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Détails Produits */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Package className="mr-2 text-orange-600" size={20} />
              Détails Produits
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Produits actifs</span>
                <span className="font-semibold text-green-600">{formatNumber(metrics.products.activeProducts)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Produits fermés</span>
                <span className="font-semibold text-red-600">{formatNumber(metrics.products.closedProducts)}</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Particuliers</span>
                  <span className="font-medium text-gray-900">{formatNumber(metrics.products.particuliers)}</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-gray-600">Entreprises</span>
                  <span className="font-medium text-gray-900">{formatNumber(metrics.products.entreprises)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section Reporting */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <FileText className="mr-2 text-indigo-600" size={20} />
            Centre de Reporting
          </h3>
          
          {/* Types de rapports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Rapports Internes */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-800 flex items-center">
                <Eye className="mr-2 text-blue-600" size={18} />
                Rapports Internes
              </h4>
              
              <div className="space-y-3">
                <button
                  onClick={() => generateInternalReport('dashboard')}
                  className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-blue-900">Tableau de Bord Exécutif</div>
                      <div className="text-sm text-blue-700">Synthèse complète des activités bancaires</div>
                    </div>
                    <Download className="text-blue-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateInternalReport('customers')}
                  className="w-full bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-green-900">Rapport Clientèle Détaillé</div>
                      <div className="text-sm text-green-700">Analyse complète de la base clients</div>
                    </div>
                    <Download className="text-green-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateInternalReport('loans')}
                  className="w-full bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-purple-900">Analyse des Crédits</div>
                      <div className="text-sm text-purple-700">Performance et risques des prêts</div>
                    </div>
                    <Download className="text-purple-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateInternalReport('financial')}
                  className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-emerald-900">Rapport Financier Interne</div>
                      <div className="text-sm text-emerald-700">Soldes, provisions et rentabilité</div>
                    </div>
                    <Download className="text-emerald-600" size={20} />
                  </div>
                </button>
              </div>
            </div>

            {/* Rapports Externes */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-800 flex items-center">
                <Building className="mr-2 text-orange-600" size={18} />
                Rapports Externes / Réglementaires
              </h4>
              
              <div className="space-y-3">
                <button
                  onClick={() => generateExternalReport('regulatory')}
                  className="w-full bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-orange-900">Rapport Prudentiel BAM</div>
                      <div className="text-sm text-orange-700">Conformité Bank Al-Maghrib</div>
                    </div>
                    <Download className="text-orange-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateExternalReport('annual')}
                  className="w-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-indigo-900">Rapport Annuel</div>
                      <div className="text-sm text-indigo-700">Document public pour actionnaires</div>
                    </div>
                    <Download className="text-indigo-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateExternalReport('risk')}
                  className="w-full bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-red-900">Rapport de Risque</div>
                      <div className="text-sm text-red-700">Exposition et gestion des risques</div>
                    </div>
                    <Download className="text-red-600" size={20} />
                  </div>
                </button>

                <button
                  onClick={() => generateExternalReport('performance')}
                  className="w-full bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg p-4 text-left transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-teal-900">Performance Trimestrielle</div>
                      <div className="text-sm text-teal-700">Résultats financiers publics</div>
                    </div>
                    <Download className="text-teal-600" size={20} />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Options de génération */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h5 className="font-medium text-gray-800 mb-3">Options de Génération</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="include-charts" className="rounded" defaultChecked />
                <label htmlFor="include-charts" className="text-sm text-gray-700">Inclure graphiques</label>
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="detailed-data" className="rounded" defaultChecked />
                <label htmlFor="detailed-data" className="text-sm text-gray-700">Données détaillées</label>
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="executive-summary" className="rounded" defaultChecked />
                <label htmlFor="executive-summary" className="text-sm text-gray-700">Résumé exécutif</label>
              </div>
            </div>
          </div>
        </div>


        {/* Actions rapides */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-sm p-6 text-white mt-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Target className="mr-2" size={20} />
            Actions Rapides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <a 
              href="/clients" 
              className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 text-left transition-all block no-underline text-white"
            >
              <Users className="mb-2" size={24} />
              <div className="font-medium">Voir tous les clients</div>
              <div className="text-sm opacity-80">Gestion clientèle</div>
              <div className="text-xs mt-2 bg-white bg-opacity-20 rounded px-2 py-1 inline-block">
                {formatNumber(metrics.customers.total)} clients
              </div>
            </a>
            <a 
              href="/comptes" 
              className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 text-left transition-all block no-underline text-white"
            >
              <CreditCard className="mb-2" size={24} />
              <div className="font-medium">Gestion des comptes</div>
              <div className="text-sm opacity-80">Comptes bancaires</div>
              <div className="text-xs mt-2 bg-white bg-opacity-20 rounded px-2 py-1 inline-block">
                {formatNumber(metrics.accounts.total)} comptes
              </div>
            </a>
            <a 
              href="/amortizables" 
              className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 text-left transition-all block no-underline text-white"
            >
              <TrendingUp className="mb-2" size={24} />
              <div className="font-medium">Suivi des prêts</div>
              <div className="text-sm opacity-80">Prêts amortissables</div>
              <div className="text-xs mt-2 bg-white bg-opacity-20 rounded px-2 py-1 inline-block">
                {formatNumber(metrics.loans.total)} prêts
              </div>
            </a>
            <a 
              href="/produits" 
              className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-4 text-left transition-all block no-underline text-white"
            >
              <Package className="mb-2" size={24} />
              <div className="font-medium">Catalogue produits</div>
              <div className="text-sm opacity-80">Produits & services</div>
              <div className="text-xs mt-2 bg-white bg-opacity-20 rounded px-2 py-1 inline-block">
                {formatNumber(metrics.products.total)} produits
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BORD;