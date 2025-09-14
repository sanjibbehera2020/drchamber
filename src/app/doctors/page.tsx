'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Package, FileText, Plus, Edit, Trash2, Search, User, X, Save, Stethoscope } from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  speciality: string;
  charges?: number;
  email: string;
  phone: string;
}

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    speciality: '',
    charges: '' as string | number,
    email: '',
    phone: '',
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    speciality: '',
    charges: '',
    email: '',
    phone: '',
  });

  const [refreshDoctors, setRefreshDoctors] = useState(false);

  // Load doctors from API on component mount
  useEffect(() => {
    fetch('/api/doctors')
      .then(res => res.json())
      .then(data => setDoctors(data));
  }, [refreshDoctors]);

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.speciality.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddDoctor = () => {
    setEditingDoctor(null);
    setFormData({ name: '', speciality: '', charges: '', email: '', phone: '' });
    setFormErrors({ name: '', speciality: '', charges: '', email: '', phone: '' });
    setShowModal(true);
  };

  const handleEditDoctor = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      speciality: doctor.speciality,
      charges: doctor.charges !== undefined && doctor.charges !== null ? doctor.charges : '',
      email: doctor.email,
      phone: doctor.phone,
    });
    setFormErrors({ name: '', speciality: '', charges: '', email: '', phone: '' });
    setShowModal(true);
  };

  const handleDeleteDoctor = async (id: string) => {
    if (confirm('Are you sure you want to delete this doctor?')) {
      const res = await fetch(`/api/doctors?id=${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        setDoctors(doctors.filter(d => d.id !== id));
        setRefreshDoctors(prev => !prev);
      } else {
        setErrorMsg(result.error || 'Failed to delete doctor');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const newFormErrors = { name: '', speciality: '', charges: '', email: '', phone: '' };
    let hasErrors = false;

    if (!formData.name) {
      newFormErrors.name = 'Name is required';
      hasErrors = true;
    }
    if (!formData.speciality) {
      newFormErrors.speciality = 'Speciality is required';
      hasErrors = true;
    }
    if (formData.charges && isNaN(Number(formData.charges))) {
      newFormErrors.charges = 'Charges must be a number';
      hasErrors = true;
    }
    if (!formData.email) {
      newFormErrors.email = 'Email is required';
      hasErrors = true;
    }
    if (!formData.phone) {
      newFormErrors.phone = 'Phone is required';
      hasErrors = true;
    } else if (!/^[0-9]{10}$/.test(formData.phone as string)) {
      newFormErrors.phone = 'Phone number must be 10 digits';
      hasErrors = true;
    }

    setFormErrors(newFormErrors);

    if (hasErrors) {
      return;
    }

    // Check for duplicate entries (only for new doctors)
    if (!editingDoctor) {
      if (doctors.some(d => d.name.toLowerCase() === formData.name.toLowerCase())) {
        newFormErrors.name = 'A doctor with this name already exists.';
        hasErrors = true;
      }
      if (doctors.some(d => d.email.toLowerCase() === formData.email.toLowerCase())) {
        newFormErrors.email = 'A doctor with this email already exists.';
        hasErrors = true;
      }
      if (doctors.some(d => d.phone === formData.phone)) {
        newFormErrors.phone = 'A doctor with this phone number already exists.';
        hasErrors = true;
      }

      setFormErrors(newFormErrors);
      if (hasErrors) {
        return;
      }
    }

    const payload = {
      name: formData.name,
      speciality: formData.speciality,
      charges: formData.charges === '' ? null : Number(formData.charges),
      email: formData.email,
      phone: formData.phone,
    };

    if (editingDoctor) {
      const res = await fetch(`/api/doctors?id=${editingDoctor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success) {
        setRefreshDoctors(prev => !prev);
      } else {
        setErrorMsg(result.error || 'Failed to update doctor');
        return;
      }
    } else {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success && result.doctor) {
        setRefreshDoctors(prev => !prev);
      } else {
        setErrorMsg(result.error || 'Failed to add doctor');
        return;
      }
    }
    setShowModal(false);
    setFormData({ name: '', speciality: '', charges: '', email: '', phone: '' });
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
            <li><a href="/dashboard" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Dashboard</a></li>
            <li><a href="/inventory" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><Package className="mr-3" size={20} />Inventory</a></li>
            <li><a href="/invoices" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><FileText className="mr-3" size={20} />Invoices</a></li>
            <li><a href="/patients" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><User className="mr-3" size={20} />Patients</a></li>
            <li><a href="/doctors" className="flex items-center p-3 rounded-lg bg-blue-100 text-blue-700 font-medium"><Stethoscope className="mr-3" size={20} />Doctors</a></li>
            <li><a href="/reports" className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors"><BarChart3 className="mr-3" size={20} />Reports</a></li>
          </ul>
        </nav>
      </aside>

      <div className="flex-1 relative z-0">
        <header className="bg-white shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Doctor Management</h1>
          <p className="text-gray-700 mt-1">Manage doctor profiles and specialities</p>
        </header>

        <main className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search doctors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <button
              onClick={handleAddDoctor}
              className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105"
            >
              <Plus className="mr-2" size={20} />
              Add New Doctor
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">Doctors ({filteredDoctors.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Speciality</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Charges</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Contact</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDoctors.map((doctor, index) => (
                    <tr key={doctor.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="p-4 text-gray-900 font-medium">{doctor.name}</td>
                      <td className="p-4 text-gray-600">{doctor.speciality}</td>
                      <td className="p-4 text-gray-600">{doctor.charges !== undefined && doctor.charges !== null ? `$${parseFloat(doctor.charges as any).toFixed(2)}` : 'N/A'}</td>
                      <td className="p-4 text-gray-600">{doctor.email}</td>
                      <td className="p-4 text-gray-900">{doctor.phone}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleEditDoctor(doctor)}
                          className="text-blue-500 hover:text-blue-700 mr-3 transition-colors transform hover:scale-110"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doctor.id)}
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
        <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-[9999] animate-fade-in">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 animate-slide-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Speciality</label>
                <input
                  type="text"
                  value={formData.speciality}
                  onChange={(e) => setFormData({...formData, speciality: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                {formErrors.speciality && <p className="text-red-500 text-xs mt-1">{formErrors.speciality}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Charges</label>
                <input
                  type="number"
                  value={formData.charges}
                  onChange={(e) => setFormData({...formData, charges: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {formErrors.charges && <p className="text-red-500 text-xs mt-1">{formErrors.charges}</p>}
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
                  {editingDoctor ? 'Update' : 'Save'} Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
