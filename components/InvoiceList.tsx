
import React, { useState, useMemo } from 'react';
import { Invoice } from '../types';
import { Search, MoreVertical, FileText, Filter, Calendar } from 'lucide-react';

interface InvoiceListProps {
  invoices: Invoice[];
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');

  // Calculate available years from data
  const availableYears = useMemo(() => {
    const years = new Set(invoices.map(inv => new Date(inv.date).getFullYear().toString()));
    return Array.from(years).sort((a: string, b: string) => b.localeCompare(a)); // Descending
  }, [invoices]);

  // Filter logic
  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const matchesSearch = 
        invoice.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customer.vehicleInfo?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const invoiceYear = new Date(invoice.date).getFullYear().toString();
      const matchesYear = selectedYear === 'ALL' || invoiceYear === selectedYear;

      return matchesSearch && matchesYear;
    });
  }, [invoices, searchTerm, selectedYear]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center gap-4">
        <h1 className="text-2xl font-semibold text-gray-900">Invoices History</h1>
        
        <div className="flex space-x-2 w-full sm:w-auto">
            {/* Year Filter */}
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-gray-400" />
                </div>
                <select 
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="block w-32 pl-9 pr-8 py-2 border border-gray-300 rounded-lg leading-5 bg-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm appearance-none"
                >
                    <option value="ALL">All Time</option>
                    {availableYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                    ))}
                </select>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out" 
                    placeholder="Search name, vehicle or invoice #..." 
                />
            </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
        {filteredInvoices.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No invoices found</h3>
            <p className="mt-1 text-sm text-gray-500">
                {searchTerm || selectedYear !== 'ALL' ? 'Try adjusting your filters.' : 'Get started by creating a new invoice.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {filteredInvoices.map((invoice) => (
              <li key={invoice.id} className="hover:bg-gray-50 transition duration-150 ease-in-out">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center min-w-0">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                            {invoice.customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4 min-w-0">
                            <p className="text-sm font-medium text-blue-600 truncate">{invoice.customer.name}</p>
                            <p className="text-xs text-gray-500 truncate">
                                #{invoice.invoiceNumber} &bull; {invoice.customer.vehicleInfo}
                            </p>
                        </div>
                    </div>
                    <div className="ml-2 flex-shrink-0 flex flex-col items-end">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {invoice.status}
                      </span>
                      <p className="mt-1 text-sm text-gray-900 font-bold whitespace-nowrap">₹{invoice.total.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                        {new Date(invoice.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <button className="text-gray-400 hover:text-gray-600">
                          <MoreVertical className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      
      <div className="text-center text-xs text-gray-400">
        Showing {filteredInvoices.length} records for {selectedYear === 'ALL' ? 'all time' : selectedYear}.
      </div>
    </div>
  );
};

export default InvoiceList;
