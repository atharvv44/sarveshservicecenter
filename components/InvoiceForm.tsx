import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Sparkles, Calculator, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { Invoice, LineItem, InvoiceStatus } from '../types';
import { getServiceSuggestions, generateInvoiceNote } from '../services/geminiService';

interface InvoiceFormProps {
  onSave: (invoice: Invoice) => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onSave }) => {
  const navigate = useNavigate();
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [problemDescription, setProblemDescription] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [vehicleInfo, setVehicleInfo] = useState("");
  const [invoiceNumber] = useState(`INV-${Math.floor(100000 + Math.random() * 900000)}`);
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: '', quantity: 1, unitPrice: 0, total: 0, type: 'SERVICE' }
  ]);
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("");

  // Derived state
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount - discount;

  const updateItem = (id: string, field: keyof LineItem, value: any) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        updated.total = updated.quantity * updated.unitPrice;
        return updated;
      }
      return item;
    }));
  };

  const addItem = () => {
    setItems(prev => [
      ...prev,
      { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0, total: 0, type: 'SERVICE' }
    ]);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleAISuggestion = async () => {
    if (!problemDescription.trim()) return;
    setIsLoadingAI(true);
    
    try {
      const suggestions = await getServiceSuggestions(problemDescription);
      
      const newItems: LineItem[] = suggestions.map((s: any) => ({
        id: crypto.randomUUID(),
        description: s.serviceName,
        quantity: 1,
        unitPrice: s.estimatedCost,
        total: s.estimatedCost,
        type: s.type === 'PART' ? 'PART' : 'SERVICE'
      }));

      // Keep existing items if they have data, otherwise replace
      if (items.length === 1 && items[0].description === '') {
        setItems(newItems);
      } else {
        setItems(prev => [...prev, ...newItems]);
      }
    } catch (error) {
      console.error("AI Error", error);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleGenerateNote = async () => {
     if (items.length === 0) return;
     setIsLoadingAI(true);
     try {
         const note = await generateInvoiceNote(customerName, items);
         setNotes(note);
     } catch(e) {
         console.error(e);
     } finally {
         setIsLoadingAI(false);
     }
  }

  const handleSave = () => {
    const invoice: Invoice = {
      id: crypto.randomUUID(),
      invoiceNumber,
      date: new Date().toISOString(),
      customer: {
        id: crypto.randomUUID(),
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        vehicleInfo
      },
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      total,
      status: InvoiceStatus.PENDING,
      notes
    };
    onSave(invoice);
    navigate('/invoices');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-full transition">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-2xl font-bold text-slate-900">New Service Card</h1>
        </div>
        <span className="px-4 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {invoiceNumber}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Details */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center">
                Customer & Vehicle
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase">Full Name</label>
                    <input 
                        type="text" 
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="e.g. Alice Smith"
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase">Vehicle / Device</label>
                    <input 
                        type="text" 
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="e.g. 2019 Ford F-150"
                        value={vehicleInfo}
                        onChange={e => setVehicleInfo(e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase">Email</label>
                    <input 
                        type="email" 
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="alice@example.com"
                        value={customerEmail}
                        onChange={e => setCustomerEmail(e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase">Phone</label>
                    <input 
                        type="tel" 
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="(555) 123-4567"
                        value={customerPhone}
                        onChange={e => setCustomerPhone(e.target.value)}
                    />
                </div>
            </div>
        </div>

        {/* AI Diagnostics */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <h2 className="text-lg font-semibold">AI Diagnostics</h2>
            </div>
            <p className="text-sm text-indigo-200 mb-3">Describe the customer's issue to auto-generate line items.</p>
            <textarea 
                className="w-full bg-white/10 border border-indigo-500/30 rounded-lg p-3 text-sm text-white placeholder-indigo-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 h-32 resize-none"
                placeholder="e.g. Customer hears a grinding noise when braking..."
                value={problemDescription}
                onChange={e => setProblemDescription(e.target.value)}
            />
            <button 
                onClick={handleAISuggestion}
                disabled={isLoadingAI || !problemDescription}
                className="mt-4 w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoadingAI ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Calculator className="w-4 h-4 mr-2" />}
                Generate Estimate
            </button>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-800">Service & Parts</h2>
              <button onClick={addItem} className="text-sm flex items-center text-blue-600 hover:text-blue-800 font-medium">
                  <Plus className="w-4 h-4 mr-1" /> Add Item
              </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-gray-50 text-xs uppercase text-gray-500 font-medium">
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3 w-1/2">Description</th>
                        <th className="px-6 py-3 text-center">Qty</th>
                        <th className="px-6 py-3 text-right">Price</th>
                        <th className="px-6 py-3 text-right">Total</th>
                        <th className="px-6 py-3"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {items.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50 transition">
                            <td className="px-6 py-4">
                                <select 
                                    value={item.type}
                                    onChange={e => updateItem(item.id, 'type', e.target.value)}
                                    className="bg-white border border-gray-200 text-sm rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                                >
                                    <option value="SERVICE">Service</option>
                                    <option value="PART">Part</option>
                                </select>
                            </td>
                            <td className="px-6 py-4">
                                <input 
                                    type="text" 
                                    value={item.description}
                                    onChange={e => updateItem(item.id, 'description', e.target.value)}
                                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none py-1 transition"
                                    placeholder="Item description"
                                />
                            </td>
                            <td className="px-6 py-4 text-center">
                                <input 
                                    type="number" 
                                    min="1"
                                    value={item.quantity}
                                    onChange={e => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                    className="w-16 text-center bg-transparent border border-gray-200 rounded py-1 focus:border-blue-500 focus:outline-none"
                                />
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="relative">
                                    <span className="absolute left-0 top-1 text-gray-400 text-sm">$</span>
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={item.unitPrice}
                                        onChange={e => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                        className="w-24 text-right bg-transparent border border-gray-200 rounded py-1 pl-4 focus:border-blue-500 focus:outline-none"
                                    />
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right font-medium text-slate-700">
                                ${item.total.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 text-center">
                                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
             <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-800">Notes</h3>
                <button 
                    onClick={handleGenerateNote}
                    disabled={isLoadingAI || items.length === 0}
                    className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-50"
                >
                    <Sparkles className="w-3 h-3 mr-1" /> AI Summarize
                </button>
             </div>
             <textarea 
                className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none text-sm"
                placeholder="Additional notes for the customer..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
             />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-slate-800 mb-4">Invoice Summary</h3>
              <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                      <span className="flex items-center">
                          Tax Rate (%) 
                          <input 
                            type="number" 
                            value={taxRate}
                            onChange={e => setTaxRate(parseFloat(e.target.value) || 0)}
                            className="ml-2 w-12 text-center border border-gray-200 rounded text-xs py-1"
                          />
                      </span>
                      <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                      <span>Discount</span>
                      <div className="relative w-24">
                          <span className="absolute left-2 top-1 text-gray-400 text-sm">-$</span>
                          <input 
                            type="number" 
                            value={discount}
                            onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
                            className="w-full text-right border border-gray-200 rounded text-sm py-1 pl-6"
                          />
                      </div>
                  </div>
                  <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                      <span className="text-lg font-bold text-slate-900">Total</span>
                      <span className="text-2xl font-bold text-blue-600">${total.toFixed(2)}</span>
                  </div>
              </div>
              <button 
                onClick={handleSave}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transition flex items-center justify-center"
              >
                  <Save className="w-5 h-5 mr-2" /> Save Invoice
              </button>
          </div>
      </div>
    </div>
  );
};

export default InvoiceForm;