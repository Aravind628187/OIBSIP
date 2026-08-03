import { AnimatePresence } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { useStore } from './context/StoreContext';
import { About, Auth, Builder, Cart, Checkout, Contact, Home, Menu, NotFound, OrderSuccess, PizzaDetails } from './pages/Pages';
import { AdminPanel, DashboardPanel, OrderDetails } from './pages/DashboardPages';

function ProtectedRoute({ children, role }) {
  const { user } = useStore();
  if (!user) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() { const location = useLocation(); return <Layout><AnimatePresence mode="wait"><Routes location={location} key={location.pathname}>
  <Route path="/" element={<Home/>}/><Route path="/menu" element={<Menu/>}/><Route path="/pizza/:id" element={<PizzaDetails/>}/><Route path="/builder" element={<Builder/>}/><Route path="/offers" element={<Home offersOnly/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/admin/login" element={<Auth mode="admin"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/forgot-password" element={<Auth mode="forgot"/>}/><Route path="/reset-password" element={<Auth mode="reset"/>}/><Route path="/verify-email" element={<Auth mode="verify"/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<ProtectedRoute><Checkout/></ProtectedRoute>}/><Route path="/order-success" element={<ProtectedRoute><OrderSuccess/></ProtectedRoute>}/><Route path="/dashboard/orders/:orderId" element={<ProtectedRoute><OrderDetails/></ProtectedRoute>}/><Route path="/dashboard/*" element={<ProtectedRoute><DashboardPanel/></ProtectedRoute>}/><Route path="/admin/orders/:orderId" element={<ProtectedRoute role="admin"><OrderDetails admin/></ProtectedRoute>}/><Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminPanel/></ProtectedRoute>}/><Route path="*" element={<NotFound/>}/>
  </Routes></AnimatePresence></Layout>; }
