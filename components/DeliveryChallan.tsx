
import React, { useState, useEffect, useMemo } from 'react';
import { InwardEntry, RateItem, DeliveryChallan, RepairItem, AppCounters } from '../types';
import { Printer, Save, ArrowLeft, CheckCircle, XCircle, Plus, X, Scissors, Edit3, AlertCircle, ChevronRight, List, Trash2, FileDown, CheckSquare, Square } from 'lucide-react';

interface DCProps {
  inwardEntries: InwardEntry[];
  rateList: RateItem[];
  onSave: (dc: DeliveryChallan) => void;
  existingDCs?: DeliveryChallan[];
  counters: AppCounters;
  deliveredProductIds?: Set<string>;
}

// Extended type for local state to handle selection
interface SelectableRepairItem extends RepairItem {
    isSelected?: boolean;
    isProcessed?: boolean;
}

const DeliveryChallanForm: React.FC<DCProps> = ({ inwardEntries, rateList, onSave, existingDCs = [], counters, deliveredProductIds = new Set() }) => {
  const [selectedEntryId, setSelectedEntryId] = useState('');
  const [repairItems, setRepairItems] = useState<SelectableRepairItem[]>([]);
  const [viewMode, setViewMode] = useState<'SELECT' | 'PROCESS' | 'PRINT'>('SELECT');
  
  // The item currently being edited in the modal/focus view
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null);

  // Temporary state for the active item being edited (before saving to main list)
  const [tempItemState, setTempItemState] = useState<RepairItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('');

  // Logic to generate DC ID
  const dcNumber = useMemo(() => {
      const today = new Date();
      const dateStr = `${String(today.getDate()).padStart(2, '0')}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getFullYear()).slice(-2)}`;
      
      const dcsToday = existingDCs.filter(dc => {
          const d = new Date(dc.date);
          const dStr = `${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getFullYear()).slice(-2)}`;
          return dStr === dateStr;
      });
      
      let sequence = dcsToday.length + 1;

      // Use counters to ensure sequence continuity if available for today
      const todayDateString = today.toDateString();
      if (counters && counters.lastDcDate === todayDateString) {
          sequence = Math.max(sequence, counters.dailyDcCount + 1);
      }
      
      const sequenceStr = String(sequence).padStart(2, '0');
      return `${sequenceStr}/${dateStr}`;
  }, [existingDCs, counters]);

  // 1. Load Draft or Initialize Items when Entry Changes
  useEffect(() => {
    if (viewMode === 'PRINT') return;

    if (!selectedEntryId) {
        setRepairItems([]);
        setViewMode('SELECT');
        return;
    }

    // Try to load from local storage (Auto-Save Feature)
    const draftKey = `dc_draft_${selectedEntryId}`;
    const savedDraft = localStorage.getItem(draftKey);

    if (savedDraft) {
        setRepairItems(JSON.parse(savedDraft));
        setViewMode('PROCESS');
    } else {
        // Initialize fresh from Inward Entry
        const entry = inwardEntries.find(e => e.id === selectedEntryId);
        if (entry) {
            // FILTER OUT products that are already delivered
            const availableProducts = entry.products.filter(p => !deliveredProductIds.has(p.id));

            const items: SelectableRepairItem[] = availableProducts.map(p => ({
                productId: p.id,
                productMake: p.make,
                productQty: p.quantity,
                productType: p.productType,
                status: 'REPAIRED', // Default
                workDone: '',
                partsReplaced: [],
                laborCharges: [],
                isSelected: false, // Default Unchecked
                isProcessed: false 
            })); 
            setRepairItems(items);
            setViewMode('PROCESS');
        }
    }
  }, [selectedEntryId]); 

  // 2. Auto-Save Effect
  useEffect(() => {
      if (selectedEntryId && repairItems.length > 0) {
          localStorage.setItem(`dc_draft_${selectedEntryId}`, JSON.stringify(repairItems));
      }
  }, [repairItems, selectedEntryId]);

  // Group rates by category
  const groupedRates = useMemo(() => {
    const groups: Record<string, RateItem[]> = {};
    rateList.forEach(item => {
      const cat = item.category || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [rateList]);

  const toggleSelection = (index: number, e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent opening editor
      const updated = [...repairItems];
      updated[index].isSelected = !updated[index].isSelected;
      setRepairItems(updated);
  };

  const openItemEditor = (index: number) => {
      setActiveItemIndex(index);
      setTempItemState(JSON.parse(JSON.stringify(repairItems[index])));
      setSelectedCategory('');
  };

  const saveActiveItem = () => {
      if (activeItemIndex === null || !tempItemState) return;
      
      const updatedItems = [...repairItems];
      const itemToSave = { ...tempItemState, isProcessed: true, isSelected: true }; // Auto-select if user edits it 
      updatedItems[activeItemIndex] = itemToSave;
      
      setRepairItems(updatedItems);
      setActiveItemIndex(null);
      setTempItemState(null);
  };

  // --- Temp State Modifiers ---
  const setTempStatus = (status: 'REPAIRED' | 'NOT_REPAIRED') => {
      if (!tempItemState) return;
      setTempItemState(prev => {
          if (!prev) return null;
          return {
              ...prev,
              status,
              workDone: status === 'NOT_REPAIRED' ? 'Returned Without Repair' : prev.workDone,
              partsReplaced: status === 'NOT_REPAIRED' ? [] : prev.partsReplaced
          };
      });
  };

  const setTempWorkDone = (val: string) => {
      setTempItemState(prev => prev ? { ...prev, workDone: val } : null);
  };

  const addPartToTemp = (partId: string) => {
      if (!tempItemState || !partId) return;
      const part = rateList.find(r => r.id === partId);
      if (!part) return;
      
      if (tempItemState.partsReplaced.some(p => p.id === partId)) return;

      setTempItemState({
          ...tempItemState,
          partsReplaced: [...tempItemState.partsReplaced, part]
      });
  };

  const removePartFromTemp = (partId: string) => {
      if (!tempItemState) return;
      setTempItemState({
          ...tempItemState,
          partsReplaced: tempItemState.partsReplaced.filter(p => p.id !== partId)
      });
  };

  const handleGenerateDC = () => {
    const entry = inwardEntries.find(e => e.id === selectedEntryId);
    if (!entry) return;

    // Filter only SELECTED items
    const selectedItems = repairItems.filter(i => i.isSelected);

    if (selectedItems.length === 0) {
        alert("Please select at least one item to deliver.");
        return;
    }

    // Ensure all selected items are processed (optional check, maybe user just wants to deliver without adding parts?)
    // Let's assume if they select it, they are fine with the current state (default is REPAIRED with no parts).

    const dc: DeliveryChallan = {
      id: crypto.randomUUID(),
      dcNumber,
      date: new Date().toISOString(),
      inwardEntryId: entry.id,
      inwardPaperNumber: entry.paperNumber,
      inwardPaperDate: entry.paperDate,
      customerName: entry.customerName,
      items: selectedItems,
      status: 'OPEN'
    };
    
    onSave(dc);
    localStorage.removeItem(`dc_draft_${selectedEntryId}`);
    setViewMode('PRINT');
  };

  const handlePrint = () => {
      setTimeout(() => {
          window.print();
      }, 100);
  };

  const getDisplayProductName = (item: RepairItem) => {
      if (item.productType === 'NODE') return `${item.productMake} Node`;
      if (item.productType === 'STB') return `${item.productMake} STB`;
      if (item.productType === 'TRANSMITTER') return `${item.productMake} Transmitter`;
      return item.productMake;
  }

  const selectedEntry = inwardEntries.find(e => e.id === selectedEntryId);

  // --- RENDERERS ---

  const SingleDCCopy = ({ type }: { type: 'ORIGINAL' | 'CUSTOMER' }) => {
      // Filter items for display - though in PRINT mode, repairItems should ideally be the saved DC items
      // But here we are using the state. The handleGenerateDC filtered them for the saved object.
      // For the immediate print view, we should use the items we just selected.
      const itemsToPrint = repairItems.filter(i => i.isSelected);

      return (
        <div className="bg-white p-6 border-2 border-gray-800 relative flex flex-col h-full">
            <div className="flex justify-between items-start border-b-2 border-gray-800 pb-2 mb-2">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-sky-500 rounded-lg flex items-center justify-center print:bg-sky-500 print-color-adjust shrink-0">
                        <span className="text-white font-black text-2xl">S</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold text-gray-900 uppercase tracking-wide leading-tight">Sarvesh Service Center</h1>
                        <p className="text-[10px] text-gray-600 font-bold">Electronics & Electrical Equipment Service</p>
                        <p className="text-[9px] text-gray-500">Ashirwad Building, Aurangpura, Aurangabad.</p>
                        <p className="text-[9px] text-gray-500">Mob: 9423456316</p>
                    </div>
                </div>
                <div className="text-right shrink-0">
                    <div className="bg-gray-900 text-white px-2 py-0.5 text-[10px] font-bold uppercase mb-1 inline-block">
                        {type} COPY
                    </div>
                    <div className="text-sm font-bold whitespace-nowrap">DC No: {dcNumber}</div>
                    <div className="text-[10px] text-gray-600 whitespace-nowrap">{new Date().toLocaleDateString('en-GB')}</div>
                </div>
            </div>

            <div className="flex justify-between text-sm mb-3 bg-gray-50 p-2 border border-gray-200 rounded">
                <div className="w-2/3 pr-2">
                    <span className="text-[10px] text-gray-500 font-bold uppercase block">M/s (Customer):</span>
                    <span className="font-bold text-gray-900 text-sm">{selectedEntry?.customerName}</span>
                </div>
                <div className="w-1/3 border-l border-gray-300 pl-2">
                    <span className="text-[10px] text-gray-500 font-bold uppercase block">Ref Paper:</span>
                    <span className="font-bold text-gray-900 text-xs">{selectedEntry?.paperNumber}</span>
                </div>
            </div>

            <div className="flex-grow overflow-hidden">
                <table className="w-full border-collapse border border-gray-800 text-xs">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-gray-600 p-1 text-center w-8">Sr</th>
                            <th className="border border-gray-600 p-1 text-left">Make / Brand / Parts</th>
                            <th className="border border-gray-600 p-1 text-center w-10">Qty</th>
                        </tr>
                    </thead>
                    <tbody>
                        {itemsToPrint.map((item, idx) => (
                            <tr key={item.productId}>
                                <td className="border border-gray-600 p-1 text-center">{idx + 1}</td>
                                <td className="border border-gray-600 p-1">
                                    <div className="font-bold text-sm">{getDisplayProductName(item)}</div>
                                    {/* Merge Work Done / Parts info here */}
                                    {item.status === 'NOT_REPAIRED' ? (
                                        <div className="text-red-600 text-[10px] italic">Returned Without Repair</div>
                                    ) : (
                                        <div className="text-[10px] text-gray-600 leading-tight mt-0.5">
                                             {item.partsReplaced.length > 0 ? (
                                                <span>Parts: {item.partsReplaced.map(p => p.name).join(', ')}</span>
                                             ) : (
                                                <span>Service & Repair</span>
                                             )}
                                        </div>
                                    )}
                                </td>
                                <td className="border border-gray-600 p-1 text-center font-bold">{item.productQty}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-auto flex justify-between items-end pt-2">
                <div className="text-center">
                    <div className="h-8 w-24 border-b border-gray-400 mb-1"></div>
                    <p className="text-[9px] font-bold uppercase text-gray-600">Receiver's Sign</p>
                </div>
                <div className="text-center">
                    <div className="mb-0">
                        <span className="font-['Great_Vibes',cursive] text-xl text-blue-900 transform -rotate-2 block" style={{ fontFamily: 'cursive' }}>
                            Atharv Vitekar
                        </span>
                    </div>
                    <p className="text-[9px] font-bold uppercase text-gray-600">Authorized Signatory</p>
                </div>
            </div>
        </div>
      );
  };

  // --- MAIN VIEWS ---

  if (viewMode === 'PRINT' && selectedEntry) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 print:p-0 print:bg-white">
        <div className="print:hidden max-w-4xl mx-auto mb-4 flex flex-col gap-4">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r shadow-sm">
                <h4 className="font-bold text-blue-900 flex items-center">
                    <FileDown className="w-5 h-5 mr-2" /> Printing Tips
                </h4>
                <p className="text-sm text-blue-800 mt-1">
                    1. Click <strong>Print / Save PDF</strong>.<br/>
                    2. Set layout to <strong>Landscape</strong> (Horizontal).<br/>
                    3. Ensure "Background Graphics" is checked.
                </p>
            </div>

            <div className="flex justify-between items-center">
                <button onClick={() => window.location.reload()} className="flex items-center text-gray-600 hover:text-gray-900 px-4 py-2 rounded bg-white shadow-sm hover:shadow">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                </button>
                <button onClick={handlePrint} className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-blue-700 flex items-center font-bold text-lg transition transform hover:scale-105">
                    <Printer className="w-6 h-6 mr-2" /> Print / Save PDF
                </button>
            </div>
        </div>
        
        <div className="max-w-[297mm] mx-auto bg-white shadow-xl print:shadow-none print:w-full flex flex-col print:flex-row gap-0 print:h-[210mm] overflow-hidden">
            <div className="flex-1 p-4 print:p-6 border-r-2 border-dashed border-gray-300 relative">
                <SingleDCCopy type="ORIGINAL" />
                <div className="absolute right-[-10px] top-1/2 hidden print:block">
                    <Scissors className="w-5 h-5 text-gray-400 bg-white" />
                </div>
            </div>
            <div className="flex-1 p-4 print:p-6">
                <SingleDCCopy type="CUSTOMER" />
            </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'SELECT') {
      return (
          <div className="space-y-6 animate-fade-in max-w-2xl mx-auto pt-10">
              <h1 className="text-3xl font-bold text-slate-900">New Delivery Challan</h1>
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                  <label className="block text-sm font-bold text-gray-700 mb-3">Select Received Paper (Inward Entry)</label>
                  <select 
                      className="w-full p-4 border border-gray-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-sky-500 outline-none text-lg"
                      value={selectedEntryId}
                      onChange={e => setSelectedEntryId(e.target.value)}
                  >
                      <option value="">-- Select a Customer Paper --</option>
                      {inwardEntries.filter(e => e.status === 'RECEIVED').map(e => (
                          <option key={e.id} value={e.id}>
                              {e.customerName} | Paper: {e.paperNumber} | {new Date(e.paperDate).toLocaleDateString()}
                          </option>
                      ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-4 text-center">
                      Showing only papers with pending items.
                  </p>
              </div>
          </div>
      )
  }

  // Logic to check how many items are selected
  const selectedCount = repairItems.filter(i => i.isSelected).length;

  return (
    <div className="space-y-6 pb-20 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-200 sticky top-0 z-20">
            <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedEntry?.customerName}</h2>
                <p className="text-sm text-slate-500">Paper: {selectedEntry?.paperNumber}</p>
            </div>
            <div className="text-right">
                 <p className="text-sm font-bold text-sky-600">{selectedCount} Selected</p>
                 <button onClick={() => setViewMode('SELECT')} className="text-xs text-slate-400 underline">Change Paper</button>
            </div>
        </div>

        <p className="text-sm text-slate-500 px-2">
            Tick the checkbox <CheckSquare className="w-4 h-4 inline"/> for items ready to deliver.
        </p>

        {/* Product List Dashboard */}
        <div className="grid grid-cols-1 gap-4">
            {repairItems.map((item, index) => {
                return (
                    <div 
                        key={item.productId} 
                        onClick={() => openItemEditor(index)}
                        className={`relative bg-white p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md group ${item.isSelected ? 'border-sky-500 bg-sky-50/30' : 'border-gray-100'}`}
                    >
                        <div className="flex justify-between items-start">
                            <div className="flex items-start gap-3 w-full">
                                {/* Checkbox */}
                                <div 
                                    onClick={(e) => toggleSelection(index, e)}
                                    className="mt-1 cursor-pointer hover:scale-110 transition-transform"
                                >
                                    {item.isSelected ? (
                                        <CheckSquare className="w-6 h-6 text-sky-600" />
                                    ) : (
                                        <Square className="w-6 h-6 text-gray-300" />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <h3 className={`font-bold text-lg ${item.isSelected ? 'text-sky-900' : 'text-slate-700'}`}>{getDisplayProductName(item)}</h3>
                                        <span className="text-sm font-bold bg-gray-100 px-2 py-1 rounded text-slate-600">Qty: {item.productQty}</span>
                                    </div>
                                    
                                    {/* Detail Preview */}
                                    <div className="mt-2 text-sm text-slate-600">
                                        {item.isProcessed ? (
                                            item.status === 'REPAIRED' ? (
                                                <span className="text-green-600 flex items-center text-xs font-bold">
                                                    <CheckCircle className="w-3 h-3 mr-1" /> 
                                                    {item.partsReplaced.length > 0 ? `Parts: ${item.partsReplaced.map(p=>p.name).join(', ')}` : 'Ready (No Parts)'}
                                                </span>
                                            ) : (
                                                <span className="text-red-500 flex items-center text-xs font-bold">
                                                    <XCircle className="w-3 h-3 mr-1" /> Not Repaired
                                                </span>
                                            )
                                        ) : (
                                            <span className="text-slate-400 text-xs italic">Click to add repair details...</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <ChevronRight className="text-sky-500" />
                        </div>
                    </div>
                );
            })}
        </div>

        {/* Footer Action */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 md:relative md:bg-transparent md:border-0 z-10">
             <div className="max-w-7xl mx-auto">
                <button 
                    onClick={handleGenerateDC}
                    disabled={selectedCount === 0}
                    className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-4 rounded-xl flex items-center justify-center text-lg shadow-lg transition transform active:scale-95"
                >
                    <Save className="w-6 h-6 mr-2" /> 
                    {selectedCount > 0 ? `Generate DC for ${selectedCount} Items` : 'Select Items to Generate'}
                </button>
             </div>
        </div>

        {/* EDITOR MODAL */}
        {activeItemIndex !== null && tempItemState && (
            <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl h-[90vh] sm:h-auto flex flex-col overflow-hidden animate-slide-up shadow-2xl">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-slate-50">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">{getDisplayProductName(tempItemState)}</h3>
                            <p className="text-xs text-slate-500">Editing Item Details</p>
                        </div>
                        <button onClick={() => setActiveItemIndex(null)} className="p-2 bg-white rounded-full text-gray-400 hover:text-gray-600 shadow-sm">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Repair Status</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => setTempStatus('REPAIRED')}
                                    className={`py-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center transition-all ${tempItemState.status === 'REPAIRED' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" /> Repaired
                                </button>
                                <button 
                                    onClick={() => setTempStatus('NOT_REPAIRED')}
                                    className={`py-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center transition-all ${tempItemState.status === 'NOT_REPAIRED' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-500'}`}
                                >
                                    <XCircle className="w-4 h-4 mr-2" /> Not Repaired
                                </button>
                            </div>
                        </div>

                        {tempItemState.status === 'REPAIRED' && (
                            <>
                                {/* Work description hidden from UI as user requested removing column, but keeping data field for internal use if needed. Can add back if requested. */}
                                {/* Using Parts Selector as main input */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-sky-500 uppercase mb-3 flex items-center">
                                        <Plus className="w-3 h-3 mr-1" /> Add Replaced Parts
                                    </label>
                                    
                                    <div className="space-y-3">
                                        <select 
                                            className="w-full p-3 bg-white border border-gray-200 rounded-lg text-sm font-bold outline-none"
                                            value={selectedCategory}
                                            onChange={e => setSelectedCategory(e.target.value)}
                                        >
                                            <option value="">1. Select Category...</option>
                                            {Object.keys(groupedRates).map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>

                                        <select 
                                            className="w-full p-3 bg-white border border-gray-200 rounded-lg text-sm outline-none disabled:bg-gray-100 disabled:text-gray-400"
                                            disabled={!selectedCategory}
                                            onChange={(e) => {
                                                if (e.target.value) {
                                                    addPartToTemp(e.target.value);
                                                    e.target.value = '';
                                                }
                                            }}
                                        >
                                            <option value="">2. Select Part to Add...</option>
                                            {selectedCategory && groupedRates[selectedCategory]?.map(item => (
                                                <option key={item.id} value={item.id}>{item.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mt-4 space-y-2">
                                        {tempItemState.partsReplaced.length === 0 && (
                                            <p className="text-xs text-gray-400 text-center italic">No parts added yet.</p>
                                        )}
                                        {tempItemState.partsReplaced.map((part, i) => (
                                            <div key={`${part.id}-${i}`} className="flex justify-between items-center bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                                                <span className="text-sm font-medium text-slate-700">{part.name}</span>
                                                <button onClick={() => removePartFromTemp(part.id)} className="text-red-400 hover:text-red-600 p-1">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {tempItemState.status === 'NOT_REPAIRED' && (
                             <div className="p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center">
                                 <AlertCircle className="w-5 h-5 mr-2" />
                                 Item will be returned to customer as-is.
                             </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-gray-100 bg-white">
                        <button 
                            onClick={saveActiveItem}
                            className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-lg shadow-sky-200 transition transform active:scale-95"
                        >
                            Save Details & Select
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default DeliveryChallanForm;
