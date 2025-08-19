import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import TicketPage from './pages/TicketPage';
import TicketMapPage from './pages/TicketMapPage';
import InsurancePage from './pages/InsurancePage';
import TermsPage from './pages/TermsPage';
import DeliveryPage from './pages/DeliveryPage';
import CheckoutPage from './pages/CheckoutPage';
import TicketViewPage from './pages/TicketViewPage';
import MyTicketsPage from './pages/MyTicketsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/ingressos/:city" element={<TicketPage />} />
      <Route path="/ingressos/:city/mapa" element={<TicketMapPage />} />
      <Route path="/ingressos/:city/seguro" element={<InsurancePage />} />
      <Route path="/ingressos/:city/termos" element={<TermsPage />} />
      <Route path="/ingressos/:city/entrega" element={<DeliveryPage />} />
      <Route path="/ingressos/:city/checkout" element={<CheckoutPage />} />
      <Route path="/ingresso/:ticketCode" element={<TicketViewPage />} />
      <Route path="/meus-ingressos" element={<MyTicketsPage />} />
    </Routes>
  );
}

export default App;