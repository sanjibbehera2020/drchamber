'use client';

import { BarChart3, Package, FileText, DollarSign, TrendingUp, AlertTriangle, Download, Stethoscope } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const INR_CONVERSION_RATE = 83.0; // 1 USD = 83 INR (placeholder)

interface ReportStats {
  totalRevenue: string;
  totalInvoices: number;
  totalPatients: number;
  lowStockItems: number;
  salesTrends: { month: string; monthlySales: number }[];
  topProducts: { product_name: string; totalSold: number; revenue: number }[];
}

export default function Reports() {
  const [reportStats, setReportStats] = useState<ReportStats | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportStats = async () => {
      try {
        const res = await fetch('/api/reports');
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setReportStats(data);
      } catch (error) {
        console.error("Failed to fetch report stats:", error);
        setErrorMsg("Failed to load report data.");
      }
    };
    fetchReportStats();
  }, []);

  const handleExport = () => {
    if (!reportStats) return;

    let csvContent = 'Report Type,Value\n';
    csvContent += `Total Revenue,${(parseFloat(reportStats.totalRevenue) * INR_CONVERSION_RATE).toFixed(2)}\n`;
    csvContent += `Total Invoices,${reportStats.totalInvoices}\n`;
    csvContent += `Total Patients,${reportStats.totalPatients}\n`;
    csvContent += `Low Stock Items,${reportStats.lowStockItems}\n`;

    csvContent += '\nSales Trends\n';
    csvContent += 'Month,Monthly Sales\n';
    reportStats.salesTrends.forEach(trend => {
      csvContent += `${trend.month},${(trend.monthlySales * INR_CONVERSION_RATE).toFixed(2)}\n`;
    });

    csvContent += '\nTop Products\n';
    csvContent += 'Product Name,Units Sold,Revenue\n';
    reportStats.topProducts.forEach(product => {
      csvContent += `${product.product_name},${product.totalSold},${(product.revenue * INR_CONVERSION_RATE).toFixed(2)}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'reports.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!reportStats) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <p className="text-gray-500">Loading reports...</p>
      </div>
    );
  }

  const chartData = {
    labels: reportStats.salesTrends.map(trend => trend.month),
    datasets: [
      {
        label: 'Monthly Sales',
        data: reportStats.salesTrends.map(trend => trend.monthlySales),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly Sales Trends',
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += `₹${(context.parsed.y * INR_CONVERSION_RATE).toFixed(2)}`;
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Month',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Sales (₹)',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {errorMsg && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded-lg text-center font-semibold">{errorMsg}</div>
      )}
      <aside className="w-64 bg-white shadow-lg">
        <nav className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-blue-600">Dr. Chamber</h2>
          <ul className="space-y-2">
            <li><a href="/dashboard" className="flex items-center p-3 rounded-lg hover:bg-gray-100"><BarChart3 className="mr-3" size={20} />Dashboard</a></li>
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg hover:bg-gray-100"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100"><FileText className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>
      <div className="flex-1">
        <header className="bg-white shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-700 mt-1">Comprehensive insights into your medical business</p>
        </header>
        <main className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>Last 30 days</option>
                <option>Last 3 months</option>
                <option>Last year</option>
              </select>
              <button
                onClick={handleExport}
                className="flex items-center bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Download className="mr-2" size={16} />
                Export
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">₹{(parseFloat(reportStats.totalRevenue) * INR_CONVERSION_RATE).toFixed(2)}</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <TrendingUp className="mr-1" size={14} />
                    +12% from last month
                  </p>
                </div>
                <DollarSign className="text-green-500" size={32} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Invoices</p>
                  <p className="text-2xl font-bold text-gray-900">{reportStats.totalInvoices}</p>
                  <p className="text-sm text-blue-600 flex items-center">
                    <TrendingUp className="mr-1" size={14} />
                    +8% from last month
                  </p>
                </div>
                <FileText className="text-blue-500" size={32} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Patients</p>
                  <p className="text-2xl font-bold text-gray-900">{reportStats.totalPatients}</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <TrendingUp className="mr-1" size={14} />
                    +5% from last month
                  </p>
                </div>
                <FileText className="text-purple-500" size={32} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Low Stock Alerts</p>
                  <p className="text-2xl font-bold text-gray-900">{reportStats.lowStockItems}</p>
                  <p className="text-sm text-red-600 flex items-center">
                    <AlertTriangle className="mr-1" size={14} />
                    Requires attention
                  </p>
                </div>
                <AlertTriangle className="text-red-500" size={32} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Sales Trends</h3>
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center p-4">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Top Products</h3>
              <div className="space-y-4">
                {reportStats.topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Package className="text-blue-500 mr-3" size={24} />
                      <div>
                        <p className="font-medium text-gray-900">{product.product_name}</p>
                        <p className="text-sm text-gray-600">Sold: {product.totalSold} units</p>
                      </div>
                    </div>
                    <p className="font-semibold text-gray-900">₹{(product.revenue * INR_CONVERSION_RATE).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
