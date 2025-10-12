"use client";
import React, { useState, useEffect } from "react";
import { Edit, Trash2, FileText, Plus, X, Save, BarChart3, Package, Search, User, Stethoscope } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  expiration_date?: string;
  lot_no?: string;
}

interface Transaction {
  id: string;
  product_id: string; // Changed from product to product_id
  product_name: string; // Added to store the product name for display
  product_type: 'in' | 'out'; // Changed from productType to type, and restricted values
  quantity: number;
  notes: string;
  date: string;
}

// Prices are stored in INR now; no client-side USD conversion.

const InventoryPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshProducts, setRefreshProducts] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(Array.isArray(data) ? data.map((d: unknown) => {
        const r = d as Record<string, unknown>;
        return {
          id: String(r.id ?? ''),
          name: String(r.name ?? ''),
          sku: String(r.sku ?? ''),
          quantity: Number(r.quantity ?? 0),
          price: Number(r.price ?? 0),
          expiration_date: typeof r.expiration_date === 'string' ? r.expiration_date : undefined,
          lot_no: typeof r.lot_no === 'string' ? r.lot_no : undefined,
        } as Product;
      }) : [])); // Ensure price is a number
  }, [refreshProducts]); // Added refreshProducts to dependency array
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshTransactions, setRefreshTransactions] = useState(false);

  useEffect(() => {
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => setTransactions(Array.isArray(data) ? data.map((t: unknown) => {
        const r = t as Record<string, unknown>;
        return {
          id: String(r.id ?? ''),
          product_id: String(r.product_id ?? ''),
          product_name: String(r.product_name ?? ''),
          product_type: (r.product_type as 'in' | 'out') || 'in',
          quantity: Number(r.quantity ?? 0),
          notes: String(r.notes ?? ''),
          date: String(r.date ?? ''),
        } as Transaction;
      }) : [])); // Ensure data is an array
  }, [refreshTransactions]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null); // New state for editing transaction
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    quantity: "",
    price: "",
    expiration_date: "",
    lot_no: ""
  });
  const [formErrors, setFormErrors] = useState({
    name: "",
    sku: "",
    quantity: "",
    price: "",
  });
  const [txForm, setTxForm] = useState({
    product: "", // Keep product for dropdown selection
    product_type: "" as 'in' | 'out', // Changed from productType to type
    quantity: "",
    notes: ""
  });

  const [txFormErrors, setTxFormErrors] = useState({
    product: "",
    product_type: "", // Changed from productType to type
    quantity: "",
  });

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({ name: "", sku: "", quantity: "", price: "", expiration_date: "", lot_no: "" });
    setFormErrors({ name: "", sku: "", quantity: "", price: "" }); // Clear errors
    setShowModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      quantity: product.quantity.toString(),
      price: product.price.toString(),
      expiration_date: product.expiration_date || "",
      lot_no: product.lot_no || ""
    });
    setFormErrors({ name: "", sku: "", quantity: "", price: "" }); // Clear errors
    setShowModal(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        setProducts(products.filter(p => p.id !== id));
        setRefreshProducts(prev => !prev); // Toggle refreshProducts
      } else {
        setErrorMsg(result.error || 'Failed to delete product');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const newFormErrors = {
      name: "",
      sku: "",
      quantity: "",
      price: "",
    };
    let hasErrors = false;

    if (!formData.name) {
      newFormErrors.name = "Product Name is required";
      hasErrors = true;
    }
    if (!formData.sku) {
      newFormErrors.sku = "SKU is required";
      hasErrors = true;
    }
    if (!formData.quantity || isNaN(parseInt(formData.quantity))) {
      newFormErrors.quantity = "Quantity is required and must be a number";
      hasErrors = true;
    } else if (parseInt(formData.quantity) < 0) {
      newFormErrors.quantity = "Quantity cannot be negative";
      hasErrors = true;
    }
    if (!formData.price || isNaN(parseFloat(formData.price))) {
      newFormErrors.price = "Price is required and must be a number";
      hasErrors = true;
    } else if (parseFloat(formData.price) < 0) {
      newFormErrors.price = "Price cannot be negative";
      hasErrors = true;
    }

    setFormErrors(newFormErrors);

    if (hasErrors) {
      return;
    }

    // Check for duplicate entries (only for new products)
    if (!editingProduct) {
      if (products.some(p => p.name.toLowerCase() === formData.name.toLowerCase())) {
        newFormErrors.name = 'A product with this name already exists.';
        hasErrors = true;
      }
      if (products.some(p => p.sku.toLowerCase() === formData.sku.toLowerCase())) {
        newFormErrors.sku = 'A product with this SKU already exists.';
        hasErrors = true;
      }

      setFormErrors(newFormErrors);
      if (hasErrors) {
        return;
      }
    }

    const payload = {
      name: formData.name,
      sku: formData.sku,
      quantity: parseInt(formData.quantity),
      price: parseFloat(formData.price), // Stored directly as INR
      expiration_date: formData.expiration_date,
      lot_no: formData.lot_no
    };
    if (editingProduct) {
      const res = await fetch(`/api/products?id=${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success) {
        setProducts(products.map(p => (p.id === editingProduct.id ? { ...p, ...payload as Product } : p)));
        setRefreshProducts(prev => !prev); // Toggle refreshProducts
      } else {
        setErrorMsg(result.error || 'Failed to update product');
        return;
      }
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
        if (result.success && result.product) {
        setProducts(prev => [...prev, { ...result.product, price: Number(result.product.price) || 0 }]);
        setRefreshProducts(prev => !prev); // Toggle refreshProducts
      } else {
        setErrorMsg(result.error || 'Failed to add product');
        return;
      }
    }
    setShowModal(false);
    setFormData({ name: "", sku: "", quantity: "", price: "", expiration_date: "", lot_no: "" });
  };

  const handleTxChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTxForm({ ...txForm, [e.target.name]: e.target.value });
  };

  // handleAddTransaction not needed since UI directly toggles tx modal; removed to satisfy lint

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setTxForm({
      product: transaction.product_name,
      product_type: transaction.product_type,
      quantity: transaction.quantity.toString(),
      notes: transaction.notes || ""
    });
    setTxFormErrors({ product: "", product_type: "", quantity: "" }); // Clear errors when editing transaction
    setShowTxModal(true);
  };

  const handleTxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const newTxFormErrors = {
      product: "",
      product_type: "",
      quantity: "",
    };
    let hasTxErrors = false;

    if (!txForm.product_type) {
      newTxFormErrors.product_type = 'Type is required';
      hasTxErrors = true;
    }
    const quantityValue = parseInt(txForm.quantity);
    if (isNaN(quantityValue) || quantityValue <= 0) {
      newTxFormErrors.quantity = 'Quantity must be a positive number';
      hasTxErrors = true;
    }

    setTxFormErrors(newTxFormErrors);

    if (hasTxErrors) {
      return;
    }

    const productToUpdate = products.find(p => p.name === txForm.product);
    if (!productToUpdate) {
      setTxFormErrors(prev => ({ ...prev, product: 'Selected product not found.' }));
      return;
    }

    if (!productToUpdate.name) {
      setTxFormErrors(prev => ({ ...prev, product: 'Product name cannot be empty.' }));
      return;
    }

    let finalNewQuantity = productToUpdate.quantity;
    let oldQuantity = 0;
    let oldType: 'in' | 'out' = 'in';

    if (editingTransaction) {
      // Revert previous transaction's quantity change from product's stock
      oldQuantity = editingTransaction.quantity;
      oldType = editingTransaction.product_type;

      if (oldType === 'in') {
        finalNewQuantity -= oldQuantity;
      } else {
        finalNewQuantity += oldQuantity;
      }
    }

    if (txForm.product_type === 'out') {
      finalNewQuantity -= quantityValue;
    } else {
      finalNewQuantity += quantityValue;
    }

    if (finalNewQuantity < 0) {
      setTxFormErrors(prev => ({ ...prev, quantity: 'Insufficient stock for this transaction.' }));
      return;
    }

    try {
      // 1. Update product quantity in products table
      const productRes = await fetch(`/api/products?id=${productToUpdate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: finalNewQuantity })
      });
      const productResult = await productRes.json();

      if (!productResult.success) {
        setErrorMsg(productResult.error || 'Failed to update product quantity.');
        return;
      }

      const transactionPayload = {
        product_id: productToUpdate.id,
        product_name: productToUpdate.name,
        product_type: txForm.product_type,
        quantity: quantityValue,
        notes: txForm.notes,
        date: new Date().toISOString().split('T')[0],
      };

      if (editingTransaction) {
        // Update existing transaction
        const txRes = await fetch(`/api/transactions?id=${editingTransaction.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transactionPayload)
        });
        const txResult = await txRes.json();

        if (!txResult.success) {
          setErrorMsg(txResult.error || 'Failed to update transaction.');
          return;
        }
      } else {
        // Insert new transaction
        const txRes = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transactionPayload)
        });
        const txResult = await txRes.json();

        if (!txResult.success) {
          setErrorMsg(txResult.error || 'Failed to record transaction.');
          return;
        }
      }

      setRefreshProducts(prev => !prev); // Refresh product list
      setRefreshTransactions(prev => !prev); // Refresh transaction list
      setShowTxModal(false);
      setTxForm({ product: "", product_type: "in", quantity: "", notes: "" });
      setEditingTransaction(null); // Clear editing transaction state
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : String(error));
      console.error("Transaction submission error:", error);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      const txToDelete = transactions.find(tx => tx.id === id);
      if (!txToDelete) {
        setErrorMsg('Transaction not found.');
        return;
      }

      const productToUpdate = products.find(p => p.id === txToDelete.product_id);
      if (!productToUpdate) {
        setErrorMsg('Product associated with transaction not found.');
        return;
      }

      let newQuantity = productToUpdate.quantity;
      if (txToDelete.product_type === 'in') {
        newQuantity -= txToDelete.quantity;
      } else { // 'out'
        newQuantity += txToDelete.quantity;
      }

      if (newQuantity < 0) {
        setErrorMsg('Invalid quantity after deletion.');
        return;
      }

      try {
        const res = await fetch(`/api/products?id=${productToUpdate.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity: newQuantity })
        });
        const result = await res.json();

        if (!result.success) {
          setErrorMsg(result.error || 'Failed to update product quantity after transaction deletion.');
          return;
        }
      } catch {
        setErrorMsg('Error updating product quantity after transaction deletion.');
        return;
      }

      try {
        const txRes = await fetch(`/api/transactions?id=${id}`, {
          method: 'DELETE',
        });
        const txResult = await txRes.json();

        if (!txResult.success) {
          setErrorMsg(txResult.error || 'Failed to delete transaction.');
          return;
        }
      } catch (error) {
        setErrorMsg(error instanceof Error ? error.message : String(error));
        console.error("Transaction deletion error:", error);
        return;
      }

      setTransactions(transactions.filter(tx => tx.id !== id));
      setRefreshProducts(prev => !prev); // Refresh product list
      setRefreshTransactions(prev => !prev); // Refresh transaction list
    }
  };

  const downloadCSV = () => {
    if (!transactions.length) {
      alert("No transactions to export.");
      return;
    }

    const headers = ["ID", "Product Name", "Type", "Quantity", "Notes", "Date"];
    const rows = transactions.map(tx => [
      tx.id,
      tx.product_name,
      tx.product_type,
      tx.quantity,
      tx.notes,
      tx.date,
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'transaction_history.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const downloadProductsCSV = () => {
    if (!products.length) {
      alert("No products to export.");
      return;
    }

    const headers = ["ID", "Name", "SKU", "Quantity", "Price", "Expiration Date", "Lot No"];
    const rows = products.map(product => [
      product.id,
      product.name,
      product.sku,
      product.quantity,
      (product.price).toFixed(2),
      product.expiration_date || 'N/A',
      product.lot_no || 'N/A',
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'product_list.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setErrorMsg("No file selected.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim() !== '');
      if (lines.length === 0) {
        setErrorMsg("CSV file is empty.");
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim());
      const requiredHeaders = ["name", "sku", "quantity", "price", "expiration_date", "lot_no"];
      const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));

      if (missingHeaders.length > 0) {
        setErrorMsg(`Missing required CSV headers: ${missingHeaders.join(', ')}. Please ensure the CSV contains all required fields.`);
        return;
      }

      const productsToUpload: Omit<Product, 'id'>[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        if (values.length !== headers.length) {
          setErrorMsg(`Row ${i + 1} has an incorrect number of columns. Expected ${headers.length}, got ${values.length}.`);
          return;
        }

        const product: Record<string, string> = {};
        headers.forEach((header, index) => {
          product[header] = values[index];
        });

        if (!product.name || !product.sku || isNaN(parseInt(product.quantity)) || isNaN(parseFloat(product.price))) {
          setErrorMsg(`Invalid data in row ${i + 1}. Please ensure name, sku, quantity (number), and price (number) are provided and valid.`);
          return;
        }

        productsToUpload.push({
          name: product.name,
          sku: product.sku,
          quantity: parseInt(product.quantity),
          price: parseFloat(product.price), // Stored directly as INR
          expiration_date: product.expiration_date || undefined,
          lot_no: product.lot_no || undefined,
        });
      }

      if (productsToUpload.length === 0) {
        setErrorMsg("No valid products found in the CSV to upload.");
        return;
      }

      try {
        const res = await fetch('/api/products/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productsToUpload)
        });
        const result = await res.json();

        if (result.success) {
          alert(`${result.count} products uploaded successfully!`);
          setRefreshProducts(prev => !prev); // Refresh product list
        } else {
          setErrorMsg(result.error || 'Failed to upload products.');
        }
      } catch (error) {
        setErrorMsg(error instanceof Error ? error.message : String(error));
        console.error("Bulk upload error:", error);
      }
    };
    reader.readAsText(file);
  };

  const downloadSampleCSV = () => {
    const headers = ["name", "sku", "quantity", "price", "expiration_date", "lot_no"];
    const sampleData = [
      "Bandage,BNDG001,100,5.99,2024-12-31,LT789",
      "Antiseptic Solution,ANTSOL002,50,12.50,2025-06-15,LT123",
      "Pain Reliever,PNREL003,200,8.75,2023-11-01,LT456",
      "Gloves (Sterile),GLVS004,150,15.00,2024-09-30,LT987",
      "Thermometer (Digital),THRM005,30,25.00,,LT010",
    ];

    let csvContent = headers.join(',') + '\n';
    sampleData.forEach(row => {
      csvContent += row + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'products_sample.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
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
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><User className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>
      <div className="flex-1">
        <header className="bg-white shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-700 mt-1">Manage your medical products and stock levels</p>
        </header>
        <main className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105 cursor-pointer">
                Upload Products CSV
                <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
              </label>
              <button
                onClick={downloadSampleCSV}
                className="flex items-center bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <Package className="mr-2" size={20} />
                Download Sample CSV
              </button>
              <button
                onClick={handleAddProduct}
                className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <Plus className="mr-2" size={20} />
                Add New Product
              </button>
              <button
                onClick={() => setShowTxModal(true)}
                className="flex items-center bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                <FileText className="mr-2" size={20} />
                Record Transaction
              </button>
            </div>
          </div>
          {/* Transaction History */}
          <div className="bg-white rounded-xl shadow p-4 mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Transaction History</h2>
              <button onClick={downloadCSV} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700">Download CSV</button>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 text-left">Product</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-left">Qty</th>
                  <th className="p-2 text-left">Notes</th>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan={6} className="text-center p-4 text-gray-500">No transactions yet.</td></tr>
                ) : (
                  transactions.map(tx => (
                    <tr key={tx.id} className="border-b">
                      <td className="p-2">{tx.product_name}</td>
                      <td className="p-2">{tx.product_type === 'in' ? 'In' : 'Out'}</td>
                      <td className="p-2">{tx.quantity}</td>
                      <td className="p-2">{tx.notes}</td>
                      <td className="p-2 text-xs text-gray-500">{tx.date}</td>
                      <td className="p-2 flex gap-2">
                        <button
                          onClick={() => handleEditTransaction(tx)}
                          className="text-blue-500 hover:text-blue-700 transition-colors transform hover:scale-110"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteTransaction(tx.id)}
                          className="text-red-500 hover:text-red-700 transition-colors transform hover:scale-110"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Products Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in mt-8">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-800">Products ({filteredProducts.length})</h3>
              <button onClick={downloadProductsCSV} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700">Download CSV</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left p-4 font-semibold text-gray-700">SKU</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Quantity</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Price</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Expiration Date</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Lot No#</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, index) => (
                    <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="p-4 text-gray-900 font-medium">{product.name}</td>
                      <td className="p-4 text-gray-600">{product.sku}</td>
                      <td className="p-4 text-gray-900">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.quantity < 10 ? 'bg-red-100 text-red-800' :
                          product.quantity < 50 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {product.quantity}
                        </span>
                      </td>
                      <td className="p-4 text-gray-900 font-semibold">₹{(product.price).toFixed(2)}</td>
                      <td className="p-4 text-gray-600">{product.expiration_date || 'N/A'}</td>
                      <td className="p-4 text-gray-600">{product.lot_no || 'N/A'}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="text-blue-500 hover:text-blue-700 mr-3 transition-colors transform hover:scale-110"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-500 hover:text-red-700 transition-colors transform hover:scale-110"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Transaction Modal */}
          {showTxModal && (
            <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[9999] animate-fade-in"> {/* Added top-0, left-0, w-full, h-full, and increased z-index */}
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 animate-slide-up">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-800">
                    {editingTransaction ? "Edit Transaction" : "Record Transaction"}
                  </h3>
                  <button
                    onClick={() => setShowTxModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleTxSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                    <select name="product" value={txForm.product} onChange={handleTxChange} className="w-full px-3 py-2 border rounded-lg" required>
                      <option value="">Select Product</option>
                      {products.map((p, i) => (
                        <option key={i} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                    {txFormErrors.product && <p className="text-red-500 text-xs mt-1">{txFormErrors.product}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select name="product_type" value={txForm.product_type} onChange={handleTxChange} className="w-full px-3 py-2 border rounded-lg" required>
                      <option value="">Select Type</option>
                      <option value="in">In</option>
                      <option value="out">Out</option>
                    </select>
                    {txFormErrors.product_type && <p className="text-red-500 text-xs mt-1">{txFormErrors.product_type}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input name="quantity" type="number" min="1" value={txForm.quantity} onChange={handleTxChange} className="w-full px-3 py-2 border rounded-lg" required />
                    {txFormErrors.quantity && <p className="text-red-500 text-xs mt-1">{txFormErrors.quantity}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea name="notes" value={txForm.notes} onChange={handleTxChange} className="w-full px-3 py-2 border rounded-lg" rows={2} />
                  </div>
                  <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700">
                    {editingTransaction ? "Update Transaction" : "Record Transaction"}
                  </button>
                </form>
              </div>
            </div>
          )}
          {/* Product Modal */}
          {showModal && (
            <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[9999] animate-fade-in"> {/* Added top-0, left-0, w-full, h-full, and increased z-index */}
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 animate-slide-up">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-800">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                    {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={e => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                    {formErrors.sku && <p className="text-red-500 text-xs mt-1">{formErrors.sku}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={formData.quantity}
                        onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        min="0"
                      />
                      {formErrors.quantity && <p className="text-red-500 text-xs mt-1">{formErrors.quantity}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        min="0"
                      />
                      {formErrors.price && <p className="text-red-500 text-xs mt-1">{formErrors.price}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
                      <input
                        type="date"
                        value={formData.expiration_date}
                        onChange={e => setFormData({ ...formData, expiration_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lot No#</label>
                      <input
                        type="text"
                        value={formData.lot_no}
                        onChange={e => setFormData({ ...formData, lot_no: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
                    >
                      <Save className="mr-2" size={16} />
                      {editingProduct ? "Update" : "Save"} Product
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default InventoryPage;
