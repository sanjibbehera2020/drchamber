'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Package, FileText, Plus, Edit, Trash2, Search, User, X, Save, Stethoscope } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob?: string; // Changed from address to dob
  address?: string;
  date_of_entry?: string;
}

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '', // Changed from address to dob
    address: '',
    date_of_entry: '',
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    date_of_entry: '',
  });

  const [refreshPatients, setRefreshPatients] = useState(false);

  // Load patients from API on component mount
  useEffect(() => {
    fetch('/api/patients')
      .then(res => res.json())
      .then(data => setPatients(data));
  }, [refreshPatients]); // Added refreshPatients to dependency array

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPatient = () => {
    setEditingPatient(null);
    setFormData({ name: '', email: '', phone: '', dob: '', address: '', date_of_entry: new Date().toISOString().split('T')[0] }); // Changed from address to dob, added address and date_of_entry
    setFormErrors({ name: '', email: '', phone: '', address: '', date_of_entry: '' }); // Clear errors when opening modal
    setShowModal(true);
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      dob: patient.dob || '', // Changed from address to dob
      address: patient.address || '',
      date_of_entry: patient.date_of_entry || new Date().toISOString().split('T')[0],
    });
    setFormErrors({ name: '', email: '', phone: '', address: '', date_of_entry: '' }); // Clear errors when opening modal
    setShowModal(true);
  };

  const handleDeletePatient = async (id: string) => {
    if (confirm('Are you sure you want to delete this patient?')) {
      const res = await fetch(`/api/patients?id=${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        setPatients(patients.filter(p => p.id !== id));
        setRefreshPatients(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to delete patient');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
  const newFormErrors = { name: '', email: '', phone: '', address: '', date_of_entry: '' };
    let hasErrors = false;

    if (!formData.name) {
      newFormErrors.name = 'Name is required';
      hasErrors = true;
    }
    if (!formData.email) {
      newFormErrors.email = 'Email is required';
      hasErrors = true;
    }
    if (!formData.phone) {
      newFormErrors.phone = 'Phone is required';
      hasErrors = true;
    } else if (!/^[0-9]{10}$/.test(formData.phone)) { // Added phone number validation
      newFormErrors.phone = 'Phone number must be 10 digits';
      hasErrors = true;
    }

    setFormErrors(newFormErrors);

    if (hasErrors) {
      return;
    }

    // Check for duplicate entries (only for new patients)
    if (!editingPatient) {
      if (patients.some(p => p.name.toLowerCase() === formData.name.toLowerCase())) {
        newFormErrors.name = 'A patient with this name already exists.';
        hasErrors = true;
      }
      if (patients.some(p => p.email.toLowerCase() === formData.email.toLowerCase())) {
        newFormErrors.email = 'A patient with this email already exists.';
        hasErrors = true;
      }
      if (patients.some(p => p.phone === formData.phone)) {
        newFormErrors.phone = 'A patient with this phone number already exists.';
        hasErrors = true;
      }

      setFormErrors(newFormErrors);
      if (hasErrors) {
        return;
      }
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      dob: formData.dob, // Changed from address to dob
      address: formData.address,
      date_of_entry: formData.date_of_entry,
    };
    if (editingPatient) {
      const res = await fetch(`/api/patients?id=${editingPatient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success) {
        setRefreshPatients(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to update patient');
        return;
      }
    } else {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success && result.patient) {
        setRefreshPatients(prev => !prev); // Trigger refresh
      } else {
        setErrorMsg(result.error || 'Failed to add patient');
        return;
      }
    }
    setShowModal(false);
    setFormData({ name: '', email: '', phone: '', dob: '', address: '', date_of_entry: '', }); // Changed from address to dob, added address and date_of_entry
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
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><User className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>

      <div className="flex-1 relative z-0"> {/* Added relative z-0 to ensure proper stacking context */}
        <header className="bg-white shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Patient Management</h1>
          <p className="text-gray-700 mt-1">Manage patient profiles and medical records</p>
        </header>

        <main className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <button
              onClick={handleAddPatient}
              className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
            >
              <Plus className="mr-2" size={20} />
              Add New Patient
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">Patients ({filteredPatients.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-700">Name</th><th className="text-left p-4 font-semibold text-gray-700">Contact</th><th className="text-left p-4 font-semibold text-gray-700">Phone</th><th className="text-left p-4 font-semibold text-gray-700">Date of Birth</th><th className="text-left p-4 font-semibold text-gray-700">Address</th><th className="text-left p-4 font-semibold text-gray-700">Date of Entry</th><th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((patient, index) => (
                    <tr key={patient.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="p-4 text-gray-900 font-medium">{patient.name}</td>
                      <td className="p-4 text-gray-600">{patient.email}</td>
                      <td className="p-4 text-gray-900">{patient.phone}</td>
                      <td className="p-4 text-gray-600">{patient.dob}</td>{/* Changed from patient.address to patient.dob */}
                      <td className="p-4 text-gray-600">{patient.address}</td>
                      <td className="p-4 text-gray-600">{patient.date_of_entry}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleEditPatient(patient)}
                          className="text-blue-500 hover:text-blue-700 mr-3 transition-colors transform hover:scale-110"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeletePatient(patient.id)}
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
        </main>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[9999] animate-fade-in"> {/* Added top-0, left-0, w-full, h-full, and increased z-index */}
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 animate-slide-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                {editingPatient ? 'Edit Patient' : 'Add New Patient'}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label> {/* Changed from Address to Date of Birth */}
                <input
                  type="date" // Changed from textarea to input type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({...formData, dob: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {formErrors.address && <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Entry</label>
                <input
                  type="date"
                  value={formData.date_of_entry}
                  onChange={(e) => setFormData({...formData, date_of_entry: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {formErrors.date_of_entry && <p className="text-red-500 text-xs mt-1">{formErrors.date_of_entry}</p>}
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
                  {editingPatient ? 'Update' : 'Save'} Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
