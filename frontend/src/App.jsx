import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CreateTicket from './pages/CreateTicket';
import TicketDetails from './pages/TicketDetails';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-50/50">
        
        {/* Navigation Navbar header */}
        <header className="sticky top-0 z-30 w-full bg-white border-b border-gray-100 backdrop-blur-md bg-white/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              
              {/* Logo / Title link */}
              <div className="flex items-center">
                <Link to="/" className="flex items-center space-x-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/30">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18.364 5.636l-3.536 3.536m0 0A7.5 7.5 0 1110.5 2.5c2.307 0 4.4.817 6.03 2.18m-3.194 4.5L18 3" />
                    </svg>
                  </span>
                  <span className="font-bold text-gray-900 tracking-tight text-base sm:text-lg">Ticket CRM</span>
                </Link>
              </div>

              {/* Navigation Links */}
              <nav className="flex items-center space-x-4">
                <Link
                  id="nav-dashboard-link"
                  to="/"
                  className="px-3.5 py-2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  id="nav-create-link"
                  to="/create"
                  className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors bg-white shadow-sm"
                >
                  New Ticket
                </Link>
              </nav>

            </div>
          </div>
        </header>

        {/* Main layout container for pages */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateTicket />} />
            <Route path="/tickets/:ticketId" element={<TicketDetails />} />
            
            {/* Fallback route: redirects to Dashboard */}
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>

        {/* Global Footer */}
        <footer className="bg-white border-t border-gray-100 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Customer Support Ticket CRM. Built as a hiring assessment.
          </div>
        </footer>

      </div>
    </BrowserRouter>
  );
}
