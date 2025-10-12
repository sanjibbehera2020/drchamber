'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, Package, FileText, DollarSign, Plus, FilePlus, Users, AlertTriangle, Stethoscope, LogOut } from 'lucide-react';
import Chatbot from '../../../src/components/Chatbot';
import { useAuth } from '../../context/AuthContext';

// Prices are stored in INR now; no client-side USD conversion.

export default function Dashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalInvoices: 0,
    totalRevenue: 0,
    totalPatients: 0,
    lowStockItems: 0,
    pendingInvoices: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      const fetchDashboardStats = async () => {
        try {
          const res = await fetch('/api/dashboard');
          const data = await res.json();
          setStats(data);
        } catch (error) {
          console.error("Failed to fetch dashboard stats:", error);
        }
      };
      fetchDashboardStats();
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg">
        <nav className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-blue-600">Doctor Care (DRC)</h2>
          <ul className="space-y-2">
            <li><a href="/dashboard" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><BarChart3 className="mr-3" size={20} />Dashboard</a></li>
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Users className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>

      <div className="flex-1">
        <header className="bg-white shadow-sm p-6 flex justify-between items-center">
           <div>
             <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
             <p className="text-gray-700 mt-1">
               Welcome{user?.email ? `, ${user.email}` : ''} to Doctor Care (DRC) - Your Medical Management System
             </p>
           </div>
           <button
             onClick={handleLogout}
             className="flex items-center bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
           >
             <LogOut className="mr-2" size={20} />
             Logout
           </button>
         </header>

        <main className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
              <div className="flex items-center">
                <Package className="text-blue-500 mr-4" size={32} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">Total Products</h3>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalProducts ?? 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center">
                <FileText className="text-green-500 mr-4" size={32} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">Total Invoices</h3>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalInvoices ?? 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <div className="flex items-center">
                <DollarSign className="text-yellow-500 mr-4" size={32} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">Total Revenue</h3>
                  <p className="text-3xl font-bold text-gray-900">₹{(Number(stats.totalRevenue) ?? 0).toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center">
                <Users className="text-purple-500 mr-4" size={32} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">Total Patients</h3>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalPatients ?? 0}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '400ms' }}>
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertTriangle className="text-red-500 mr-3" size={20} />
                    <span className="text-gray-700">Low Stock Items</span>
                  </div>
                  <span className="font-bold text-red-600">{stats.lowStockItems ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="text-orange-500 mr-3" size={20} />
                    <span className="text-gray-700">Pending Invoices</span>
                  </div>
                  <span className="font-bold text-orange-600">{stats.pendingInvoices ?? 0}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '500ms' }}>
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span>New patient registered</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  <span>Invoice INV003 created</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  <span>Product stock updated</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '600ms' }}>
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a href="/inventory" className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-4 rounded-lg font-medium transition-all transform hover:scale-105">
                <Plus className="mr-2" size={20} />
                Add Product
              </a>
              <a href="/invoices" className="flex items-center justify-center bg-green-500 hover:bg-green-600 text-white px-6 py-4 rounded-lg font-medium transition-all transform hover:scale-105">
                <FilePlus className="mr-2" size={20} />
                Create Invoice
              </a>
              <a href="/patients" className="flex items-center justify-center bg-purple-500 hover:bg-purple-600 text-white px-6 py-4 rounded-lg font-medium transition-all transform hover:scale-105">
                <Users className="mr-2" size={20} />
                Add Patient
              </a>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in" style={{ animationDelay: '700ms' }}>
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">Chatbot Assistant</h2>
            <div className="h-96">
              <Chatbot />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
