'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Package, FileText, Plus, Edit, Trash2, Search, X, Save, Download, Stethoscope, Printer } from 'lucide-react';

interface InvoiceItem {
  id?: string;
  product_id?: string;
  doctor_id?: string;
  item_name: string;
  quantity: number;
  price: number;
  item_type: 'medicine' | 'doctor_service';
  product_name?: string; // For display purposes
  doctor_name?: string; // For display purposes
}

interface Invoice {
  id: string;
  invoice_id_string: string;
  patient_id: string; // Changed from patientName to patientId
  date: string;
  total: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  items: InvoiceItem[]; // Added for itemized details
}

interface Patient {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
}

interface Doctor {
  id: string;
  name: string;
  charges: number;
}

// Prices are stored in INR in the database. Do not convert on the client.

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]); // New state for patients
  const [products, setProducts] = useState<Product[]>([]); // New state for products
  const [doctors, setDoctors] = useState<Doctor[]>([]); // New state for doctors
  const [formData, setFormData] = useState({
    invoiceId: '',
    patientId: '', // Changed from patientName to patientId
    date: '',
    amount: '', // Will be calculated, but kept for initial form state
    status: 'Pending' as 'Paid' | 'Pending' | 'Overdue',
  });

  const [itemForm, setItemForm] = useState<Omit<InvoiceItem, 'id' | 'product_name' | 'doctor_name'>>({
    item_name: '',
    quantity: 1,
    price: 1,
    item_type: 'medicine',
    product_id: '',
    doctor_id: '',
  });
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);

  const [formErrors, setFormErrors] = useState({
    invoiceId: '',
    patientId: '',
    date: '',
    amount: '',
    items: '',
  });

  const [refreshInvoices, setRefreshInvoices] = useState(false);

  useEffect(() => {
    fetch('/api/invoices')
      .then(res => res.json())
      .then(data => setInvoices(Array.isArray(data) ? data : []));
  }, [refreshInvoices]);

  useEffect(() => {
    fetch('/api/patients')
      .then(res => res.json())
      .then(data => setPatients(Array.isArray(data) ? data : []));
  }, []);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(Array.isArray(data) ? data.map((d: unknown) => {
        const r = d as Record<string, unknown>;
        return {
          id: String(r.id ?? ''),
          name: String(r.name ?? ''),
          price: Number(r.price ?? 0),
        } as Product;
      }) : []));
  }, []);

  useEffect(() => {
    fetch('/api/doctors')
      .then(res => res.json())
      .then(data => setDoctors(Array.isArray(data) ? data.map((d: unknown) => {
        const r = d as Record<string, unknown>;
        return {
          id: String(r.id ?? ''),
          name: String(r.name ?? ''),
          charges: Number(r.charges ?? 0),
        } as Doctor;
      }) : []));
  }, []);

  const filteredInvoices = invoices.filter(invoice => {
    const invoiceId = invoice.invoice_id_string || '';
    const patient = patients.find(p => p.id === invoice.patient_id);
    const patientName = patient ? patient.name : '';
    return (
      invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patientName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleAddInvoice = () => {
    setEditingInvoice(null);
    setFormData({
      invoiceId: `INV${String(invoices.length + 1).padStart(3, '0')}`,
      patientId: '', // Clear patientId for new invoice
      date: new Date().toISOString().split('T')[0],
      amount: '',
      status: 'Pending'
    });
    setInvoiceItems([]); // Clear items for new invoice
    setItemForm({
      item_name: '',
      quantity: 1,
      price: 1,
      item_type: 'medicine',
      product_id: '',
      doctor_id: '',
    });
    setFormErrors({ invoiceId: '', patientId: '', date: '', amount: '', items: '' }); // Clear errors
    setShowModal(true);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      invoiceId: invoice.invoice_id_string,
      patientId: invoice.patient_id,
      date: invoice.date,
      amount: (parseFloat(invoice.total?.toString() || '0')).toFixed(2),
      status: invoice.status
    });
    setInvoiceItems(invoice.items.map(item => ({
      ...item,
      price: Number(item.price) || 0 // Ensure price is a number
    })));
    setItemForm({
      item_name: '',
      quantity: 1,
      price: 1,
      item_type: 'medicine',
      product_id: '',
      doctor_id: '',
    });
    setFormErrors({ invoiceId: '', patientId: '', date: '', amount: '', items: '' }); // Clear errors
    setShowModal(true);
  };

  const handleDeleteInvoice = async (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      const res = await fetch(`/api/invoices?id=${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        setInvoices(invoices.filter(inv => inv.id !== id));
        setRefreshInvoices(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to delete invoice');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const newFormErrors = {
      invoiceId: '',
      patientId: '',
      date: '',
      amount: '',
      items: '',
    };
    let hasErrors = false;

    if (!formData.invoiceId) {
      newFormErrors.invoiceId = 'Invoice ID is required';
      hasErrors = true;
    }
    if (!formData.patientId) {
      newFormErrors.patientId = 'Patient is required';
      hasErrors = true;
    }
    if (!formData.date) {
      newFormErrors.date = 'Date is required';
      hasErrors = true;
    }
    if (invoiceItems.length === 0) {
      newFormErrors.items = 'At least one item is required for the invoice';
      hasErrors = true;
    }

    setFormErrors(newFormErrors);

    if (hasErrors) {
      return;
    }

    const payload = {
      invoice_id_string: formData.invoiceId,
      patient_id: formData.patientId, // Changed to patient_id to match API
      date: formData.date,
      status: formData.status,
        items: invoiceItems.map(item => ({
        product_id: item.product_id || null,
        doctor_id: item.doctor_id || null,
        item_name: item.item_name,
        quantity: item.quantity,
        // price is sent in INR and stored as INR in the DB
        price: item.price,
        item_type: item.item_type,
      })),
    };

    // Calculate total for display purposes (not sent to API directly anymore)
    // calculatedTotalDisplay intentionally unused (kept for debugging); prefix with _ to satisfy linter
    const _calculatedTotalDisplay = invoiceItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

    if (editingInvoice) {
      const res = await fetch(`/api/invoices?id=${editingInvoice.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success) {
        setRefreshInvoices(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to update invoice');
        return;
      }
    } else {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success && result.invoice) {
        setRefreshInvoices(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to add invoice');
        return;
      }
    }
    setShowModal(false);
    setFormData({ invoiceId: '', patientId: '', date: '', amount: '', status: 'Pending' });
    if (!editingInvoice) {
      setInvoiceItems([]);
    }
  };

  const handleAddItem = () => {
    const { quantity, item_type, product_id, doctor_id } = itemForm;
    let effectiveItemName: string = '';
    let effectivePrice: number = 0;

    // Explicitly derive item_name and price to ensure consistency with selected product/doctor
    if (item_type === 'medicine' && product_id) {
      const selectedProduct = products.find(p => String(p.id) === String(product_id));
      effectiveItemName = selectedProduct?.name || '';
      effectivePrice = selectedProduct?.price && selectedProduct.price > 0 ? selectedProduct.price : 1; // Ensure price is positive
    } else if (item_type === 'doctor_service' && doctor_id) {
      const selectedDoctor = doctors.find(d => String(d.id) === String(doctor_id));
      effectiveItemName = selectedDoctor?.name || '';
      effectivePrice = selectedDoctor?.charges && selectedDoctor.charges > 0 ? selectedDoctor.charges : 1; // Ensure price is positive
    } else {
      // Fallback to itemForm values if no specific product/doctor is selected (though ideally this shouldn't happen with proper selection)
      effectiveItemName = itemForm.item_name; 
      effectivePrice = itemForm.price; 
    }

    if (item_type === 'medicine' && !product_id) {
      setErrorMsg('Please select a medicine.');
      return;
    }
    if (item_type === 'doctor_service' && !doctor_id) {
      setErrorMsg('Please select a doctor service.');
      return;
    }
    // Use derivedItemName and derivedPrice for validation
    if (!effectiveItemName || isNaN(quantity) || quantity <= 0 || isNaN(effectivePrice) || effectivePrice <= 0) {
      setErrorMsg('Please fill in all item fields correctly (name, quantity, price must be positive).');
      return;
    }

    setInvoiceItems(prevItems => [
      ...prevItems,
      { 
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // More unique ID
        product_id: product_id || undefined,
        doctor_id: doctor_id || undefined,
        item_name: effectiveItemName, // Use derived name
        quantity: quantity,
        price: effectivePrice, // Use derived price
        item_type: item_type,
        product_name: item_type === 'medicine' ? products.find(p => p.id === product_id)?.name : undefined,
        doctor_name: item_type === 'doctor_service' ? doctors.find(d => d.id === doctor_id)?.name : undefined,
      }
    ]);
    setItemForm({
      item_name: '',
      quantity: 1,
      price: 1, // Keep price positive by default
      item_type: 'medicine',
      product_id: '',
      doctor_id: '',
    });
    setErrorMsg(null);
  };

  const handleRemoveItem = (id: string | undefined) => {
    if (id) {
      setInvoiceItems(prevItems => prevItems.filter(item => item.id !== id));
    }
  };

  const handleItemFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setItemForm(prev => {
      let newForm = { ...prev, [name]: value };

      if (name === 'item_type') {
        newForm = { ...prev, item_type: value as 'medicine' | 'doctor_service', product_id: '', doctor_id: '', item_name: '', price: 1, quantity: 1 };
      } else if (name === 'product_id') {
        const selectedProduct = products.find(p => String(p.id) === String(value));
        const effectivePrice = selectedProduct?.price && selectedProduct.price > 0 ? selectedProduct.price : 1; // Ensure price is positive
        newForm = { ...prev, product_id: value, item_name: selectedProduct?.name || '', price: effectivePrice, doctor_id: '' };
      } else if (name === 'doctor_id') {
        const selectedDoctor = doctors.find(d => String(d.id) === String(value));
        const effectivePrice = selectedDoctor?.charges && selectedDoctor.charges > 0 ? selectedDoctor.charges : 1; // Ensure price is positive
        newForm = { ...prev, doctor_id: value, item_name: selectedDoctor?.name || '', price: effectivePrice, product_id: '' };
      } else if (name === 'quantity') {
        newForm = { ...prev, [name]: parseInt(value) || 0 };
      } else if (name === 'price') {
        newForm = { ...prev, [name]: parseFloat(value) || 0 };
      }
      return newForm;
    });
  };

  const downloadInvoicesCSV = () => {
    if (!invoices.length) {
      alert("No invoices to export.");
      return;
    }

    const headers = ["ID", "Invoice ID String", "Patient ID", "Date", "Total", "Status", "Item Name", "Item Type", "Quantity", "Item Price"];
    let csvContent = headers.join(',') + '\n';

  invoices.forEach(invoice => {
      if (invoice.items && invoice.items.length > 0) {
        invoice.items.forEach(item => {
          const row = [
            invoice.id,
            invoice.invoice_id_string,
            invoice.patient_id,
            invoice.date,
            (parseFloat(invoice.total?.toString() || '0')).toFixed(2),
            invoice.status,
            item.item_name,
            item.item_type,
            item.quantity,
            (parseFloat(item.price?.toString() || '0')).toFixed(2),
          ];
          csvContent += row.map(field => `"${field}"`).join(',') + '\n';
        });
      } else {
        // Handle invoices with no items, or old invoices without item data
        const row = [
          invoice.id,
          invoice.invoice_id_string,
          invoice.patient_id,
          invoice.date,
          (parseFloat(invoice.total?.toString() || '0')).toFixed(2),
          invoice.status,
          'N/A', 'N/A', 'N/A', 'N/A' // Placeholder for item details
        ];
        csvContent += row.map(field => `"${field}"`).join(',') + '\n';
      }
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'invoices_list.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Status color helper
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    const patient = patients.find(p => p.id === invoice.patient_id);
    const patientName = patient ? patient.name : 'N/A';

    let itemsHtml = '';
    if (invoice.items && invoice.items.length > 0) {
      itemsHtml = `
        <h4 style="margin-top: 20px; margin-bottom: 10px; font-size: 1.1rem; font-weight: bold;">Itemized Details:</h4>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Item Name</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Type</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Quantity</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Price (₹)</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">${item.item_name}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${item.item_type === 'medicine' ? 'Medicine' : 'Doctor Service'}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${(Number(item.price ?? 0)).toFixed(2)}</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${(Number(item.quantity ?? 0) * Number(item.price ?? 0)).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: auto; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="https://dr-care.org/wp-content/uploads/2025/08/drc_logo.png" alt="Doctor Care (DRC) Logo" style="max-height: 80px; margin-bottom: 10px;" />
          <h1 style="color: #333; margin: 0;">Doctor Care (DRC) Invoice</h1>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
          <div>
            <p style="margin: 0;"><strong>Invoice ID:</strong> ${invoice.invoice_id_string}</p>
            <p style="margin: 0;"><strong>Date:</strong> ${invoice.date}</p>
            <p style="margin: 0;"><strong>Status:</strong> ${invoice.status}</p>
          </div>
          <div>
            <p style="margin: 0;"><strong>Patient Name:</strong> ${patientName}</p>
            <p style="margin: 0;"><strong>Patient ID:</strong> ${invoice.patient_id}</p>
          </div>
        </div>
        ${itemsHtml}
        <div style="text-align: right; margin-top: 30px; font-size: 1.2rem; font-weight: bold; border-top: 1px solid #eee; padding-top: 10px;">
          Total Amount: ₹${(parseFloat(invoice.total?.toString() || '0')).toFixed(2)}
        </div>
        <div style="text-align: center; margin-top: 50px; font-size: 0.8rem; color: #777;">
          Thank you for your business!
        </div>
      </div>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Invoice</title>');
      printWindow.document.write('<style>');
      printWindow.document.write('body { font-family: Arial, sans-serif; margin: 0; padding: 0; }');
      printWindow.document.write('table { width: 100%; border-collapse: collapse; }');
      printWindow.document.write('th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }');
      printWindow.document.write('th { background-color: #f2f2f2; }');
      printWindow.document.write('.invoice-header, .invoice-details { display: flex; justify-content: space-between; margin-bottom: 20px; }');
      printWindow.document.write('.text-right { text-align: right; }');
      printWindow.document.write('</style>');
      printWindow.document.write('</head><body>');
      printWindow.document.write(printContent);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    } else {
      alert('Please allow pop-ups for printing.');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {errorMsg && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded-lg text-center font-semibold">{errorMsg}</div>
      )}
      <aside className="w-64 bg-white shadow-lg">
        <nav className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-blue-600">Doctor Care (DRC)</h2>
          <ul className="space-y-2">
            <li><a href="/dashboard" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Dashboard</a></li>
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>

      <div className="flex-1">
        <header className="bg-white shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Invoice Management</h1>
          <p className="text-gray-700 mt-1">Create and manage professional invoices</p>
        </header>

        <main className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleAddInvoice}
                className="flex items-center bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <Plus className="mr-2" size={20} />
                Create New Invoice
              </button>
              <button
                onClick={downloadInvoicesCSV}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <Download className="mr-2" size={20} />
                Download Invoices CSV
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">Invoices ({filteredInvoices.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-700">Invoice ID</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Patient</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Date</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Total Amount</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice, index) => (
                    <tr key={invoice.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="p-4 text-gray-900 font-medium">{invoice.invoice_id_string}</td>
                      <td className="p-4 text-gray-900">{patients.find(p => p.id === invoice.patient_id)?.name || 'N/A'}</td>
                      <td className="p-4 text-gray-600">{invoice.date}</td>
                      <td className="p-4 text-gray-900 font-semibold">₹{(parseFloat(invoice.total?.toString() || '0')).toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditInvoice(invoice)}
                            className="text-blue-500 hover:text-blue-700 transition-colors transform hover:scale-110"
                            title="Edit Invoice"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this invoice?')) {
                                handleDeleteInvoice(invoice.id);
                              }
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors transform hover:scale-110"
                            title="Delete Invoice"
                          >
                            <Trash2 size={18} />
                          </button>
                          <button
                            onClick={() => handlePrintInvoice(invoice)}
                            className="text-gray-500 hover:text-gray-700 transition-colors transform hover:scale-110"
                            title="Print Invoice"
                          >
                            <Printer size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Itemized details (for expanded view or print preview) */}
            {editingInvoice && showModal && (
              <div className="mt-4 border-t border-gray-200 pt-4">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">Invoice Items:</h4>
                <ul className="space-y-2">
                  {invoiceItems.map((item, itemIndex) => (
                    <li key={item.id || itemIndex} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                      <span>{item.item_name} ({item.quantity} x ₹{(item.price).toFixed(2)})</span>
                      <span className="font-medium">₹{(item.quantity * item.price).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[9999] animate-fade-in">
          <div className="bg-white rounded-xl w-full max-w-2xl mx-4 animate-slide-up max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">
                {editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleSubmit} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Invoice ID</label>
                    <input
                      type="text"
                      value={formData.invoiceId}
                      onChange={(e) => setFormData({...formData, invoiceId: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                      {... (editingInvoice && { readOnly: true, className: "w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed" })}
                    />
                    {formErrors.invoiceId && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.invoiceId}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Patient</label>
                    <select
                      value={formData.patientId}
                      onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Patient</option>
                      {patients.map(patient => (
                        <option key={patient.id} value={patient.id}>{patient.name}</option>
                      ))}
                    </select>
                    {formErrors.patientId && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.patientId}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                    {formErrors.date && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.date}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as 'Paid' | 'Pending' | 'Overdue'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                {/* Itemized Invoice Section */}
                <div className="border rounded-lg p-4 bg-gray-50">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">Add/Edit Items</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Type</label>
                      <select
                        name="item_type"
                        value={itemForm.item_type}
                        onChange={handleItemFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="medicine">Medicine</option>
                        <option value="doctor_service">Doctor Service</option>
                      </select>
                    </div>
                    {itemForm.item_type === 'medicine' ? (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                        <select
                          name="product_id"
                          value={itemForm.product_id}
                          onChange={handleItemFormChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select Product</option>
                          {products.map(product => (
                            <option key={product.id} value={String(product.id)}>{product.name} (₹{product.price.toFixed(2)})</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                        <select
                          name="doctor_id"
                          value={itemForm.doctor_id}
                          onChange={handleItemFormChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select Doctor</option>
                          {doctors.map(doctor => (
                            <option key={doctor.id} value={String(doctor.id)}>{doctor.name} (₹{doctor.charges.toFixed(2)})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        name="quantity"
                        value={itemForm.quantity}
                        onChange={handleItemFormChange}
                        min="1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); handleAddItem(); return false; }}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add Item
                  </button>

                  {formErrors.items && (
                    <p className="text-red-500 text-xs mt-2 text-center">{formErrors.items}</p>
                  )}

                  {/* Display current items in invoice */}
                  {invoiceItems.length > 0 && (
                    <div className="mt-4">
                      <h5 className="text-md font-semibold text-gray-700 mb-2">Current Items:</h5>
                      <ul className="space-y-2">
                        {invoiceItems.map((item, index) => (
                          <li key={item.id || index} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                            <span>
                              {item.item_name} ({item.quantity} x ₹{(item.price).toFixed(2)}) - Type: {item.item_type === 'medicine' ? 'Medicine' : 'Doctor Service'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-500 hover:text-red-700 ml-3"
                            >
                              <X size={16} />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className="text-right mt-4 text-lg font-bold text-gray-900">
                        Total: ₹{(invoiceItems.reduce((sum, item) => sum + item.quantity * item.price, 0)).toFixed(2)}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="flex justify-end space-x-3 p-6 pt-4 border-t border-gray-200 bg-white">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                className="flex items-center bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <Save className="mr-2" size={16} />
                {editingInvoice ? 'Update' : 'Create'} Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
