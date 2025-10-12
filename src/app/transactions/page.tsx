"use client";
import { useState, useEffect } from "react";
import { BarChart3, Package, FileText, User, Stethoscope } from "lucide-react";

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

// Prices are stored in INR in the database. No conversion required here.

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [form, setForm] = useState({
    product: "",
    product_type: "in" as 'in' | 'out',
    quantity: "",
    notes: ""
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTransactions, setRefreshTransactions] = useState(false);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch('/api/transactions');
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setTransactions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch transactions:", error);
        setErrorMsg("Failed to load transactions.");
      }
    };
    fetchTransactions();
  }, [refreshTransactions]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setErrorMsg("Failed to load products for transactions.");
      }
    };
    fetchProducts();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!form.product || !form.product_type || !form.quantity) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    const quantityValue = parseInt(form.quantity);
    if (isNaN(quantityValue) || quantityValue <= 0) {
      setErrorMsg("Quantity must be a positive number.");
      return;
    }

    const productToUpdate = products.find(p => p.name === form.product);
    if (!productToUpdate) {
      setErrorMsg("Selected product not found.");
      return;
    }

    let finalNewQuantity = productToUpdate.quantity;
    if (form.product_type === 'out') {
      finalNewQuantity -= quantityValue;
    } else {
      finalNewQuantity += quantityValue;
    }

    if (finalNewQuantity < 0) {
      setErrorMsg("Insufficient stock for this transaction.");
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

      // 2. Insert new transaction
      const transactionPayload = {
        product_id: productToUpdate.id,
        product_name: productToUpdate.name,
        product_type: form.product_type,
        quantity: quantityValue,
        notes: form.notes,
        date: new Date().toISOString().split('T')[0],
      };

      const txRes = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionPayload)
      });
      const txResult = await txRes.json();

      if (txResult.success) {
        setRefreshTransactions(prev => !prev); // Refresh transaction list
        setForm({ product: "", product_type: "in", quantity: "", notes: "" }); // Reset form
      } else {
        setErrorMsg(txResult.error || 'Failed to record transaction.');
      }
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : String(error));
      console.error("Transaction submission error:", error);
    }
  };

  const downloadCSV = () => {
    if (!transactions.length) {
      alert("No transactions to export.");
      return;
    }

    const header = "Product Name,Product Type,Quantity,Notes,Date\n";
    const rows = transactions.map(t =>
      `"${t.product_name}","${t.product_type === 'in' ? 'In' : 'Out'}",${t.quantity},"${t.notes}","${t.date}"`
    ).join("\n");
    const csv = header + rows;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transaction-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg">
        <nav className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-blue-600">Doctor Care (DRC)</h2>
          <ul className="space-y-2">
            <li><a href="/dashboard" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Dashboard</a></li>
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><User className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>
      <div className="max-w-3xl mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6 text-blue-700">Transactions</h1>
        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 mb-4 rounded-lg text-center font-semibold">{errorMsg}</div>
        )}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow mb-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
            <select name="product" value={form.product} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required>
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Type</label>
            <select name="product_type" value={form.product_type} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required>
              <option value="in">In</option>
              <option value="out">Out</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
            <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" rows={2} />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700">Record Transaction</button>
        </form>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Transaction History</h2>
          <button onClick={downloadCSV} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700">Download CSV</button>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-left">Product Name</th>
                <th className="p-2 text-left">Type</th>
                <th className="p-2 text-left">Qty</th>
                <th className="p-2 text-left">Notes</th>
                <th className="p-2 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr><td colSpan={5} className="text-center p-4 text-gray-500">No transactions yet.</td></tr>
              ) : (
                transactions.map(tx => (
                  <tr key={tx.id} className="border-b">
                    <td className="p-2">{tx.product_name}</td>
                    <td className="p-2">{tx.product_type === 'in' ? 'In' : 'Out'}</td>
                    <td className="p-2">{tx.quantity}</td>
                    <td className="p-2">{tx.notes}</td>
                    <td className="p-2 text-xs text-gray-500">{tx.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
