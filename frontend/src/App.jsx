import React from 'react';
import { BrowserRouter, StaticRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { Toaster } from './components/ui/sonner';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFAB from './components/WhatsAppFAB';
import HomePage from './pages/HomePage';
const ServicesPage = React.lazy(() => import('./pages/ServicesPage'));
const SparePartsPage = React.lazy(() => import('./pages/SparePartsPage'));
const CartPage = React.lazy(() => import('./pages/CartPage'));
const CheckoutSuccessPage = React.lazy(() => import('./pages/CheckoutSuccessPage'));
const BookingPage = React.lazy(() => import('./pages/BookingPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));

function App({ path }) {
  const Router = import.meta.env.SSR ? StaticRouter : BrowserRouter;
  return (
    <LanguageProvider>
      <CartProvider>
        <Router location={path}>
          <div className="min-h-screen bg-[#0D0D0D]">
            <Navbar />
            <React.Suspense fallback={<div className="min-h-screen pt-24 text-center text-white" role="status">TomSpeed…</div>}>
              <main><Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/layanan" element={<ServicesPage />} />
                <Route path="/spare-parts" element={<SparePartsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/kontak" element={<ContactPage />} />
                <Route path="/tentang" element={<AboutPage />} />
              </Routes></main>
            </React.Suspense>
            <Footer />
            <WhatsAppFAB />
            <Toaster position="top-right" richColors />
          </div>
        </Router>
      </CartProvider>
    </LanguageProvider>
  );
}

export default App;
