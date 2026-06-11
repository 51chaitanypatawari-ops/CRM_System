import React from 'react';

export default function StatusFilter({ selectedStatus, onChangeStatus }) {
  const statuses = [
    { key: '', label: 'All Tickets' },
    { key: 'Open', label: 'Open' },
    { key: 'In Progress', label: 'In Progress' },
    { key: 'Closed', label: 'Closed' }
  ];

  return (
    <div className="flex border-b border-gray-200">
      <nav className="-mb-px flex space-x-6" aria-label="Tabs">
        {statuses.map((status) => {
          const isActive = selectedStatus === status.key;
          return (
            <button
              key={status.label}
              id={`status-filter-btn-${status.key || 'all'}`}
              onClick={() => onChangeStatus(status.key)}
              className={`
                whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-all focus:outline-none
                ${isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              {status.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
