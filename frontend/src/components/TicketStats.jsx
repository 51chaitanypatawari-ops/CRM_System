import React from 'react';

export default function TicketStats({ tickets }) {
  const total = tickets.length;
  const open = tickets.filter((t) => t.status === 'Open').length;
  const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
  const closed = tickets.filter((t) => t.status === 'Closed').length;

  const stats = [
    {
      id: 'stat-total',
      name: 'Total Tickets',
      value: total,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
      icon: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      id: 'stat-open',
      name: 'Open',
      value: open,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      icon: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'stat-inprogress',
      name: 'In Progress',
      value: inProgress,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      icon: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'stat-closed',
      name: 'Closed',
      value: closed,
      color: 'text-gray-600 bg-gray-50 border-gray-100',
      icon: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((item) => (
        <div
          key={item.name}
          id={item.id}
          className="bg-white overflow-hidden rounded-xl border border-gray-100 shadow-sm p-5 flex items-center transition-all hover:shadow-md hover:border-gray-200"
        >
          <div className={`p-3 rounded-lg border ${item.color} mr-4`}>
            {item.icon}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{item.name}</p>
            <p className="mt-1 text-3xl font-semibold text-gray-900">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
