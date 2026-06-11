import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ticketService } from '../services/api';
import TicketStats from '../components/TicketStats';
import SearchBar from '../components/SearchBar';
import StatusFilter from '../components/StatusFilter';
import TicketTable from '../components/TicketTable';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // We fetch tickets from the backend whenever the search query or status filter changes.
  // We use a debounce timer to prevent firing API calls on every keypress.
  useEffect(() => {
    let active = true;
    setLoading(true);

    const fetchTickets = async () => {
      try {
        const data = await ticketService.getTickets({
          search: search.trim() || undefined,
          status: status || undefined,
        });
        if (active) {
          setTickets(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to retrieve support tickets.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchTickets();
    }, 250); // 250ms delay is standard and feels responsive

    return () => {
      active = false;
      clearTimeout(debounceTimer);
    };
  }, [search, status]);

  return (
    <div className="space-y-8">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Support Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Manage and track customer support tickets in real-time.</p>
        </div>
        <div>
          <Link
            id="create-new-ticket-btn"
            to="/create"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none rounded-lg shadow-sm transition-all hover:-translate-y-[1px]"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Create Ticket
          </Link>
        </div>
      </div>

      {/* Ticket Statistics Summary cards */}
      <TicketStats tickets={tickets} />

      {/* Search and Filters panel */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <StatusFilter selectedStatus={status} onChangeStatus={setStatus} />
      </div>

      {/* Main content area */}
      {loading && tickets.length === 0 ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-sm text-gray-500 font-medium">Loading tickets...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-lg p-4 text-center">
          <p className="text-sm font-medium text-red-700">Error: {error}</p>
          <button
            onClick={() => setStatus('')}
            className="mt-2 text-xs font-semibold text-red-600 hover:underline"
          >
            Reset filters and try again
          </button>
        </div>
      ) : (
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-10 transition-opacity">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          )}
          <TicketTable tickets={tickets} />
        </div>
      )}
    </div>
  );
}
