
import React, { useState } from 'react';
import { Save, ArrowLeft, ArrowRight, User, FileText, Calendar, Layers, CheckCircle } from 'lucide-react';
import { InwardEntry, InwardProduct, ProductType } from '../types';
import { useNavigate } from 'react-router-dom';

interface InwardEntryProps {
  onSave: (entry: InwardEntry) => void;
  existingCustomers?: string[];
  existingMakes?: string[];
}

// Extend the type locally for form state to include the UI toggle
type FormProduct = InwardProduct & { showDesc?: boolean };

const InwardEntryForm: React.FC<InwardEntryProps> = ({ onSave, existingCustomers = [], existingMakes = [] }) => {
  const navigate = useNavigate();
  
  // Wizard Step State
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Customer Data
  const [customerName, setCustomerName] = useState('');
  const [paperNumber, setPaperNumber] = useState('');
  const [paperDate, setPaperDate] = useState('');

  // Step 2: Quantities Data
  const [quantities, setQuantities] = useState({
    AMPLIFIER: 0,
    NODE: 0,
    STB: 0,
    TRANSMITTER: 0,
    OTHER: 0
  });

  // Step 3: Generated Products List
  const [products, setProducts] = useState<FormProduct[]>([]);

  // --- Logic ---

  const handleStep1Next = () => {
    if (!customerName) {
      alert("Please enter customer name.");
      return;
    }
    // Paper details optional for private customers but usually required for company
    // Enforcing it based on previous requests implies it's usually needed
    if (!paperNumber || !paperDate) {
       if(!confirm("Paper details are empty. Continue anyway?")) return;
    }
    setStep(2);
  };

  const handleStep2Next = () => {
    const totalQty = Object.values(quantities).reduce((a: number, b: number) => a + b, 0);
    if (totalQty === 0) {
      alert("Please enter at least one quantity.");
      return;
    }

    // Generate the Product List based on counts
    const newProducts: FormProduct[] = [];
    
    // Helper to push items
    const addItems = (type: ProductType, count: number) => {
        for (let i = 0; i < count; i++) {
            newProducts.push({
                id: crypto.randomUUID(),
                make: '',
                model: '',
                quantity: 1, // Default to 1 per row
                productType: type,
                showDesc: false // Default hidden description
            });
        }
    };

    addItems('AMPLIFIER', quantities.AMPLIFIER);
    addItems('NODE', quantities.NODE);
    addItems('STB', quantities.STB);
    addItems('TRANSMITTER', quantities.TRANSMITTER);
    addItems('OTHER', quantities.OTHER);

    setProducts(newProducts);
    setStep(3);
  };

  const updateProduct = (id: string, field: keyof InwardProduct, value: any) => {
    setProducts(products.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const toggleDesc = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, showDesc: !p.showDesc, model: !p.showDesc ? '' : p.model } : p));
  };

  const handleSubmit = () => {
    // Clean up the transient 'showDesc' property before saving (optional, but good practice)
    // Actually, InwardEntry expects InwardProduct, extra props are ignored usually, 
    // but let's just pass the object as is, JS allows extra props.
    const entry: InwardEntry = {
      id: crypto.randomUUID(),
      customerName,
      paperNumber,
      paperDate,
      receivedDate: new Date().toISOString(),
      products: products, 
      status: 'RECEIVED'
    };

    onSave(entry);
    navigate('/');
  };

  // --- Render Steps ---

  const renderStep1 = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 animate-fade-in">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
            <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm mr-3">1</span>
            Customer Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Company / Customer Name</label>
                <div className="relative">
                    <User className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        list="customer-list"
                        autoFocus
                        className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-medium"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. ABC Logistics Pvt Ltd"
                    />
                    <datalist id="customer-list">
                        {existingCustomers.map((c, i) => <option key={i} value={c} />)}
                    </datalist>
                </div>
            </div>
            <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Received Paper No (Challan)</label>
                <div className="relative">
                    <FileText className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-medium"
                        value={paperNumber}
                        onChange={(e) => setPaperNumber(e.target.value)}
                        placeholder="e.g. 4492/2024"
                    />
                </div>
            </div>
            <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Paper Date</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                        type="date"
                        className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-medium text-slate-600"
                        value={paperDate}
                        onChange={(e) => setPaperDate(e.target.value)}
                    />
                </div>
            </div>
        </div>
        <div className="mt-8 flex justify-end">
            <button 
                onClick={handleStep1Next}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 flex items-center shadow-lg shadow-indigo-200 transition-transform active:scale-95"
            >
                Next Step <ArrowRight className="w-5 h-5 ml-2" />
            </button>
        </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 animate-fade-in">
        <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center">
            <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm mr-3">2</span>
            Product Quantities
        </h2>
        <p className="text-slate-500 mb-8 ml-11">How many of each item did you receive in this paper?</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
                { key: 'AMPLIFIER', label: 'Amplifiers' },
                { key: 'NODE', label: 'Nodes' },
                { key: 'STB', label: 'STB Boxes' },
                { key: 'TRANSMITTER', label: 'Transmitters' },
                { key: 'OTHER', label: 'Others' }
            ].map((item) => (
                <div key={item.key} className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-colors">
                    <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">{item.label}</label>
                    <input
                        type="number"
                        min="0"
                        className="w-full p-3 text-center text-xl font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={quantities[item.key as keyof typeof quantities] || ''}
                        onChange={(e) => setQuantities({ ...quantities, [item.key]: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                    />
                </div>
            ))}
        </div>

        <div className="mt-8 flex justify-between">
            <button 
                onClick={() => setStep(1)}
                className="text-slate-500 px-6 py-3 rounded-xl font-bold hover:bg-slate-100 flex items-center"
            >
                <ArrowLeft className="w-5 h-5 mr-2" /> Back
            </button>
            <button 
                onClick={handleStep2Next}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 flex items-center shadow-lg shadow-indigo-200 transition-transform active:scale-95"
            >
                Next: Enter Details <ArrowRight className="w-5 h-5 ml-2" />
            </button>
        </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
                <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm mr-3">3</span>
                Enter Product Details
            </h2>
            <div className="text-sm text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-full">
                {products.length} Items Total
            </div>
        </div>

        <div className="space-y-4">
            {products.map((p, index) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                        
                        {/* Make Column (Takes up most space now) */}
                        <div className="md:col-span-9">
                            <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
                                    {index + 1}. Make ({p.productType})
                                </label>
                                <label className="flex items-center cursor-pointer space-x-2 group select-none">
                                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${p.showDesc ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300'}`}>
                                        {p.showDesc && <CheckCircle className="w-3 h-3 text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        checked={p.showDesc || false}
                                        onChange={() => toggleDesc(p.id)}
                                        className="hidden"
                                    />
                                    <span className={`text-xs font-bold uppercase transition-colors ${p.showDesc ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                                        Add Model/Desc
                                    </span>
                                </label>
                            </div>
                            <input
                                type="text"
                                list="make-list"
                                autoFocus={index === 0}
                                value={p.make}
                                onChange={(e) => updateProduct(p.id, 'make', e.target.value)}
                                className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                                placeholder={`Enter ${p.productType} Make`}
                            />
                            <datalist id="make-list">
                                {existingMakes.map((m, i) => <option key={i} value={m} />)}
                            </datalist>

                            {/* Conditional Description Input */}
                            {p.showDesc && (
                                <div className="mt-3 animate-fade-in">
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                                        Model / Description
                                    </label>
                                    <input
                                        type="text"
                                        value={p.model}
                                        onChange={(e) => updateProduct(p.id, 'model', e.target.value)}
                                        className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="e.g. Model number, Serial, Issue..."
                                    />
                                </div>
                            )}
                        </div>

                        {/* Qty Column */}
                        <div className="md:col-span-3">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                                Qty
                            </label>
                            <input
                                type="number"
                                value={p.quantity}
                                onChange={(e) => updateProduct(p.id, 'quantity', parseInt(e.target.value))}
                                className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-center font-bold"
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-8 flex justify-between pt-6 border-t border-slate-100">
            <button 
                onClick={() => setStep(2)}
                className="text-slate-500 px-6 py-3 rounded-xl font-bold hover:bg-slate-100 flex items-center"
            >
                <ArrowLeft className="w-5 h-5 mr-2" /> Back
            </button>
            <button 
                onClick={handleSubmit}
                className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 flex items-center shadow-lg shadow-green-200 transition-transform active:scale-95"
            >
                <Save className="w-5 h-5 mr-2" /> Save Entry
            </button>
        </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-20">
        <div className="flex items-center mb-6">
             <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-full transition mr-2">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
             </button>
             <h1 className="text-2xl font-bold text-slate-900">New Inward Entry</h1>
        </div>
        
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
    </div>
  );
};

export default InwardEntryForm;
