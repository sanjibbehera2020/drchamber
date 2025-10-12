
"use client";
// ...existing code...
import Chatbot from "../components/Chatbot";
import { useState } from "react";

// Floating chatbot button and window
function ChatbotLauncher() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* Floating Button */}
      <button
        className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-full shadow-lg p-4 flex items-center gap-2 animate-bounce hover:scale-110 transition-all"
        onClick={() => setOpen(true)}
        aria-label="Open Chatbot"
      >
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="14" fill="#fff"/><path d="M8 14c0-3.314 2.686-6 6-6s6 2.686 6 6-2.686 6-6 6-6-2.686-6-6zm6-4a4 4 0 100 8 4 4 0 000-8z" fill="#1976d2"/></svg>
        <span className="font-bold">Chat</span>
      </button>
      {/* Chatbot Window */}
      {open && (
        <div className="fixed bottom-24 right-8 z-50 bg-white rounded-xl shadow-2xl border border-blue-200 animate-slide-in flex flex-col" style={{ width: 360, height: 500 }}>
          <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-t-xl">
            <span className="font-bold">Doctor Care AI Assistant</span>
            <button onClick={() => setOpen(false)} className="text-white hover:text-gray-200 text-lg font-bold">×</button>
          </div>
          <div className="flex-1 p-2 overflow-y-auto">
            <Chatbot />
          </div>
        </div>
      )}
    </>
  );
}

// Doctor Care logo image
function DrCareLogo({ size = 48 }: { size?: number }) {
  return (
    <img
      src="https://dr-care.org/wp-content/uploads/2025/08/drc_logo.png"
      alt="Doctor Care (DRC) Logo"
      width={size}
      height={size}
      className="object-contain"
    />
  );
}


export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col font-sans">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <DrCareLogo size={44} />
            <span className="text-2xl font-bold text-blue-800 tracking-tight">Doctor Care</span>
          </div>
          <nav className="hidden md:flex gap-8 text-gray-700 font-medium">
            <a href="#features" className="hover:text-blue-700 transition">Features</a>
            <a href="#benefits" className="hover:text-blue-700 transition">Benefits</a>
            <a href="#contact" className="hover:text-blue-700 transition">Contact</a>
          </nav>
          <a href="/login" className="bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold shadow hover:bg-blue-800 transition">Login</a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center py-20 bg-gradient-to-r from-blue-700/90 to-purple-600/80 text-white relative">
        <div className="absolute inset-0 pointer-events-none">
          {/* Subtle background pattern or image can go here */}
        </div>
        <div className="relative z-10 max-w-3xl mx-auto text-center animate-fade-in">
          <DrCareLogo size={64} />
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 drop-shadow-lg mt-4">Affordable Rehabilitation Centers in Bhubaneswar</h1>
          <p className="text-xl md:text-2xl mb-8 font-medium text-white/90">Affordable rehabilitation centers in Bhubaneswar offering expert care, personalized treatment plans, and support for lasting recovery.</p>
          <a href="/login" className="inline-block bg-white text-blue-700 px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:bg-blue-50 transition-all transform hover:scale-105">Login</a>
          <div className="mt-8 flex flex-wrap justify-center gap-6">
            <div className="bg-white/90 rounded-xl px-6 py-4 shadow flex items-center gap-3">
              <span className="font-semibold text-blue-700">Inventory Management</span>
            </div>
            <div className="bg-white/90 rounded-xl px-6 py-4 shadow flex items-center gap-3">
              <span className="font-semibold text-purple-700">Invoice Automation</span>
            </div>
            <div className="bg-white/90 rounded-xl px-6 py-4 shadow flex items-center gap-3">
              <span className="font-semibold text-green-700">Patient Profiles</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-10 text-blue-800">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-blue-50 rounded-xl p-8 shadow hover:shadow-lg transition">
              <h3 className="text-xl font-bold mb-3 text-blue-700">Real-Time Inventory</h3>
              <p className="text-gray-700 mb-4">Track products, manage stock, and receive low stock alerts instantly.</p>
              <a href="/inventory" className="text-blue-700 font-semibold hover:underline">View Inventory →</a>
            </div>
            <div className="bg-purple-50 rounded-xl p-8 shadow hover:shadow-lg transition">
              <h3 className="text-xl font-bold mb-3 text-purple-700">Automated Invoicing</h3>
              <p className="text-gray-700 mb-4">Create, send, and manage invoices with seamless payment tracking.</p>
              <a href="/invoices" className="text-purple-700 font-semibold hover:underline">View Invoices →</a>
            </div>
            <div className="bg-green-50 rounded-xl p-8 shadow hover:shadow-lg transition">
              <h3 className="text-xl font-bold mb-3 text-green-700">Patient Management</h3>
              <p className="text-gray-700 mb-4">Maintain patient profiles, history, and communication in one place.</p>
              <a href="/patients" className="text-green-700 font-semibold hover:underline">View Patients →</a>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gradient-to-r from-blue-100 via-purple-50 to-green-100">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-10 text-gray-900">Why Choose Doctor Care?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white rounded-xl p-6 shadow text-center">
              <h4 className="text-lg font-semibold text-blue-700 mb-2">Qualified Experts</h4>
              <p className="text-gray-700">Experienced physicians, physiotherapists, and rehab specialists.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow text-center">
              <h4 className="text-lg font-semibold text-purple-700 mb-2">Individualized Care</h4>
              <p className="text-gray-700">Personalized treatment plans for faster, safer recovery.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow text-center">
              <h4 className="text-lg font-semibold text-green-700 mb-2">Comprehensive Services</h4>
              <p className="text-gray-700">Physiotherapy, pain clinics, post-surgery rehab, and more.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow text-center">
              <h4 className="text-lg font-semibold text-pink-700 mb-2">Proven Track Record</h4>
              <p className="text-gray-700">Trusted by clinics and patients for reliable outcomes.</p>
            </div>
          </div>
        </div>
      </section>


  {/* Floating Chatbot Button & Window */}
  <ChatbotLauncher />

      {/* Footer */}
      <footer className="bg-blue-800 text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Phone:</strong> +91 760 9943 181</p>
                <p><strong>Email:</strong> connect@dr-care.org</p>
                <p><strong>Address:</strong> Plot#7, K-7 Kalinga Nagar, Ghatikia Bhubaneswar-03 (Odisha, India)</p>
                <p><strong>Hours:</strong> Mon - Sat: 8.00-5.00, Sunday: Closed</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <nav className="space-y-2 text-sm">
                <a href="#features" className="hover:text-white block">Features</a>
                <a href="#benefits" className="hover:text-white block">Benefits</a>
                <a href="#contact" className="hover:text-white block">Contact</a>
              </nav>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">About Doctor Care (DRC)</h3>
              <p className="text-sm">Doctor Care (DRC) is a reliable rehabilitation centre that provides multifaceted care to your health and wellness requirements. We assist people young or old to overcome the pain, recover injury and live an active healthy life.</p>
            </div>
          </div>
          <div className="border-t border-white/20 pt-4 text-center">
            <p>&copy; 2025 Doctor Care (DRC). All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
