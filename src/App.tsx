import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { Layout } from './components/layout';
import { Home, Catalog, ProductDetails, Cart, UserProfile } from './pages';
import CustomDesign from './pages/CustomDesign';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import { AuthProvider } from './contexts/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <Router>
          <Layout>
            <Toaster position="top-right" />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />
              {/* Placeholder routes for future pages */}
              <Route path="/upload" element={<CustomDesign />} />
              <Route path="/quote" element={<CustomDesign />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/login" element={<div className="container mx-auto px-4 py-16 max-w-md"><LoginForm /></div>} />
              <Route path="/register" element={<div className="container mx-auto px-4 py-16 max-w-md"><RegisterForm /></div>} />
              <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
              <Route path="/checkout" element={<div className="container mx-auto px-4 py-16 text-center"><h1 className="text-3xl font-bold">Checkout - Coming Soon</h1></div>} />
              {/* 404 Route */}
              <Route path="*" element={<div className="container mx-auto px-4 py-16 text-center"><h1 className="text-3xl font-bold">Page Not Found</h1><p className="mt-4">The page you're looking for doesn't exist.</p></div>} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </Provider>
  );
}

export default App;
