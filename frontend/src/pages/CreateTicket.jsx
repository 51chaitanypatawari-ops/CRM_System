import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ticketService } from '../services/api';

export default function CreateTicket() {
  const navigate = useNavigate();
  
  // Local state for form values
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    subject: '',
    description: '',
  });

  // Local state for UI feedback
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState('');

  // Handle inputs change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error on type
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Perform lightweight client-side validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.customer_name.trim()) newErrors.customer_name = 'Customer name is required';
    
    if (!formData.customer_email.trim()) {
      newErrors.customer_email = 'Email address is required';
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.customer_email)) {
        newErrors.customer_email = 'Please provide a valid email format (e.g. name@domain.com)';
      }
    }
    
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await ticketService.createTicket({
        customer_name: formData.customer_name.trim(),
        customer_email: formData.customer_email.trim(),
        subject: formData.subject.trim(),
        description: formData.description.trim(),
      });
      setCreatedTicketId(result.ticket_id);
      setShowSuccess(true);
      // Clear form inputs
      setFormData({ customer_name: '', customer_email: '', subject: '', description: '' });
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit the support ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      {/* Back to Dashboard Link */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      {showSuccess ? (
        // Premium success card showing generated ticket ID
        <div className="bg-white rounded-xl border border-gray-100 shadow-lg p-8 text-center space-y-6 animate-fadeIn">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Support Ticket Created</h2>
            <p className="mt-2 text-sm text-gray-500">
              Your ticket has been registered successfully with ID <span className="font-semibold text-blue-600">{createdTicketId}</span>.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setShowSuccess(false)}
              className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
            >
              Submit Another Ticket
            </button>
            <Link
              id="view-created-ticket-btn"
              to={`/tickets/${createdTicketId}`}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-xs font-semibold rounded-lg text-white focus:outline-none shadow-sm transition-colors text-center"
            >
              View Ticket Details
            </Link>
          </div>
        </div>
      ) : (
        // Ticket Entry Form Card
        <div className="bg-white rounded-xl border border-gray-100 shadow-md p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Create Support Ticket</h2>
            <p className="mt-1 text-xs text-gray-500">Fill in the fields below to open a customer support inquiry.</p>
          </div>

          {submitError && (
            <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-3 text-xs font-medium">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Customer Name */}
            <div>
              <label htmlFor="customer_name" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Customer Name
              </label>
              <input
                id="customer_name"
                name="customer_name"
                type="text"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Jane Doe"
                disabled={isSubmitting}
                className={`w-full text-sm p-2.5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.customer_name ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                }`}
              />
              {errors.customer_name && <p className="mt-1 text-xs text-red-600">{errors.customer_name}</p>}
            </div>

            {/* Customer Email */}
            <div>
              <label htmlFor="customer_email" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Customer Email
              </label>
              <input
                id="customer_email"
                name="customer_email"
                type="text"
                value={formData.customer_email}
                onChange={handleChange}
                placeholder="jane.doe@example.com"
                disabled={isSubmitting}
                className={`w-full text-sm p-2.5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.customer_email ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                }`}
              />
              {errors.customer_email && <p className="mt-1 text-xs text-red-600">{errors.customer_email}</p>}
            </div>

            {/* Subject */}
            <div>
              <label htmlFor="subject" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Subject / Issue Summary
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Cannot access checkout page"
                disabled={isSubmitting}
                className={`w-full text-sm p-2.5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.subject ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                }`}
              />
              {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Detailed Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="5"
                value={formData.description}
                onChange={handleChange}
                placeholder="Please describe the issue in as much detail as possible..."
                disabled={isSubmitting}
                className={`w-full text-sm p-2.5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.description ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                }`}
              />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
            </div>

            {/* Submit Action */}
            <div className="pt-4 flex items-center justify-end space-x-3 border-t border-gray-100">
              <Link
                to="/"
                className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
              >
                Cancel
              </Link>
              <button
                id="submit-ticket-form-btn"
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-xs font-semibold rounded-lg text-white focus:outline-none shadow-sm transition-colors flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </>
                ) : (
                  'Submit Ticket'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
