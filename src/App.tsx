import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage, CustomerLoginPage, CustomerRegisterPage } from './pages/AuthPages';
import { LegalPage } from './pages/LegalPage';
import { CustomerPanel } from './pages/customer/CustomerPanel';
import { AdminPanel } from './pages/admin/AdminPanel';

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-[#06030b]">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/buy-plan" element={<ServicesPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/legal/:doc" element={<LegalPage />} />
          </Route>

          <Route path="/login" element={<CustomerLoginPage />} />
          <Route path="/register" element={<CustomerRegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route path="/customer/*" element={<CustomerPanel />} />
          <Route path="/admin/*" element={<AdminPanel />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
