import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ticketService } from '../services/api';
import NoteList from '../components/NoteList';

export default function TicketDetails() {
  const { ticketId } = useParams();
  
  // Local state
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Fetch ticket details on mount or ID change
  const fetchTicketDetails = async () => {
    try {
      const data = await ticketService.getTicket(ticketId);
      setTicket(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to retrieve ticket details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  // Show temporary toast message
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000); // 3 seconds visible
  };

  // Handle status update dropdown change
  const handleStatusChange = async (newStatus) => {
    if (!ticket || ticket.status === newStatus) return;

    setIsUpdatingStatus(true);
    try {
      const updated = await ticketService.updateTicket(ticketId, { status: newStatus });
      setTicket(updated);
      triggerToast(`Status successfully updated to "${newStatus}"`);
    } catch (err) {
      triggerToast(`Error: ${err.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Add internal note callback
  const handleAddNote = async (noteText) => {
    const updated = await ticketService.updateTicket(ticketId, { note_text: noteText });
    setTicket(updated);
    triggerToast('Internal note added successfully');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Closed':
        return 'bg-gray-50 text-gray-600 border-gray-100';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-sm text-gray-500 font-medium">Loading ticket details...</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-5 text-center">
          <h3 className="font-bold text-sm">Error Loading Ticket</h3>
          <p className="mt-1 text-xs">{error || 'Ticket not found.'}</p>
        </div>
        <div className="text-center">
          <Link to="/" className="text-sm font-semibold text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white text-xs font-semibold py-3 px-5 rounded-xl shadow-lg z-50 flex items-center space-x-2 animate-slideUp">
          <svg className="h-4 w-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Nav and Ticket Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors mb-2"
          >
            <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Link>
          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{ticket.ticket_id}</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClass(ticket.status)}`}>
              {ticket.status}
            </span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mt-1">{ticket.subject}</h1>
        </div>
      </div>

      {/* Two-Column Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left main area: Ticket Description & Internal Timeline */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Description details card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Ticket Description</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {ticket.description}
            </p>
          </div>

          {/* Internal timeline and team notes */}
          <NoteList notes={ticket.notes} onAddNote={handleAddNote} />
        </div>

        {/* Right sidebar area: Metadata and updates */}
        <div className="space-y-6">
          
          {/* Settings & Update actions panel */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
            <h3 className="text-sm font-semibold text-gray-900 border-b border-gray-50 pb-2">Ticket Status</h3>
            
            <div>
              <label htmlFor="status-select" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Status
              </label>
              <div className="relative">
                <select
                  id="status-select"
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={isUpdatingStatus}
                  className="w-full text-sm p-2.5 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Meta Sidebar card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 border-b border-gray-50 pb-2">Ticket details</h3>
            
            {/* Customer Details */}
            <div className="space-y-3">
              <div>
                <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer Name</span>
                <span className="text-sm text-gray-700 font-medium">{ticket.customer_name}</span>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</span>
                <a href={`mailto:${ticket.customer_email}`} className="text-sm text-blue-600 font-medium hover:underline block break-all">
                  {ticket.customer_email}
                </a>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Created On</span>
                <span className="text-xs text-gray-500">{formatDate(ticket.created_at)}</span>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Last Updated</span>
                <span className="text-xs text-gray-500">{formatDate(ticket.updated_at)}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
