
import React, { useState } from 'react';
import { DeliveryChallan, Invoice, LineItem, InvoiceStatus } from '../types';
import { FileText, Printer } from 'lucide-react';

interface FinalInvoiceProps {
  dcs: DeliveryChallan[];
  onSave: (inv: Invoice) => void;
  nextInvoiceNumber: number;
}

const FinalInvoiceForm: React.FC<FinalInvoiceProps> = ({ dcs, onSave, nextInvoiceNumber }) => {
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedDCIds, setSelectedDCIds] = useState<string[]>([]);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  
  // Filter DCs that are OPEN
  const openDCs = dcs.filter(d => d.status === 'OPEN');
  
  // Get unique customers from Open DCs
  const customers = Array.from(new Set(openDCs.map(dc => dc.customerName)));

  // Filter DCs by selected customer
  const availableDCs = openDCs.filter(dc => dc.customerName === selectedCustomer);

  const toggleDCSelection = (id: string) => {
      if (selectedDCIds.includes(id)) {
          setSelectedDCIds(selectedDCIds.filter(x => x !== id));
      } else {
          setSelectedDCIds([...selectedDCIds, id]);
      }
  };

  const getDisplayProductName = (make: string, type: string) => {
      if (type === 'NODE') return `${make} Node`;
      if (type === 'STB') return `${make} STB`;
      if (type === 'TRANSMITTER') return `${make} Transmitter`;
      return make; // For AMPLIFIER
  }
  
  const handleGenerate = () => {
    if (selectedDCIds.length === 0) return;

    // Get Selected DC Objects
    const selectedDCs = dcs.filter(d => selectedDCIds.includes(d.id));
    // We trust selectedDCs are valid.
    const dcNumbers = selectedDCs.map(d => d.dcNumber).join(', ');

    const items: LineItem[] = [];
    let subtotal = 0;

    selectedDCs.forEach(dc => {
        dc.items.forEach(item => {
             // Only charge if repaired
             if (item.status === 'REPAIRED') {
                 const productName = getDisplayProductName(item.productMake, item.productType);

                 // 1. Parts
                 item.partsReplaced.forEach(part => {
                     const totalPartCost = part.cost * item.productQty;
                     items.push({
                        id: crypto.randomUUID(),
                        description: `${productName} (${part.name})`,
                        quantity: item.productQty,
                        unitPrice: part.cost,
                        total: totalPartCost,
                        type: 'PART'
                     });
                     subtotal += totalPartCost;
                 });

                 // 2. Repairing Charges
                 const repairCost = 50; // Standard
                 const totalRepair = repairCost * item.productQty;
                 items.push({
                     id: crypto.randomUUID(),
                     description: "Repairing Charges",
                     quantity: item.productQty,
                     unitPrice: repairCost,
                     total: totalRepair,
                     type: 'SERVICE'
                 });
                 subtotal += totalRepair;
             }
        });
    });

    const total = subtotal;

    const inv: Invoice = {
        id: crypto.randomUUID(),
        invoiceNumber: String(nextInvoiceNumber),
        date: new Date().toISOString(),
        dcId: selectedDCs[0].id, // Primary DC for ref
        dcIds: selectedDCIds,
        dcNumber: dcNumbers,
        customer: {
            id: crypto.randomUUID(),
            name: selectedCustomer,
            vehicleInfo: `Ref DC: ${dcNumbers}`
        },
        items,
        repairingCharge: 0, // Included in items now
        subtotal,
        taxAmount: 0,
        total,
        status: InvoiceStatus.PAID
    };

    setInvoice(inv);
    onSave(inv);
  };

  if (invoice) {
    return (
        <div className="min-h-screen bg-gray-100 p-4 print:p-0 print:bg-white">
            <div className="print:hidden mb-4 max-w-4xl mx-auto flex justify-between">
                <button onClick={() => window.location.reload()} className="text-gray-600 hover:text-gray-900">Back</button>
                <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded font-bold flex items-center"><Printer className="w-4 h-4 mr-2"/> Print Invoice</button>
            </div>

            {/* PAGE 1: INVOICE SUMMARY */}
            <div className="max-w-[210mm] mx-auto bg-white shadow-lg print:shadow-none print:w-full p-8 mb-8 print:mb-0 print:break-after-page h-[297mm] relative border-2 border-black">
                 {/* Header */}
                 <div className="text-center border-b-2 border-black pb-2 mb-2 relative">
                     <div className="absolute left-0 top-0">
                         <div className="w-12 h-12 bg-sky-500 rounded-lg flex items-center justify-center print:bg-sky-500 print-color-adjust">
                             <span className="text-white font-black text-2xl">S</span>
                         </div>
                     </div>
                     <h1 className="text-3xl font-black uppercase">Sarvesh Service Center</h1>
                     <p className="font-bold text-sm">Electronics & Electrical Equipment Service</p>
                     <p className="text-xs">Ashirwad Building, Aurangpura Main Road, Aurangabad-431001</p>
                     <p className="text-xs">Mob: 9423456316 / 8408898026 | Email: vitekarmilind@gmail.com</p>
                 </div>

                 {/* Meta */}
                 <div className="flex border-b-2 border-black">
                     <div className="w-2/3 p-2 border-r-2 border-black">
                         <p className="text-xs font-bold">To:</p>
                         <p className="font-bold text-lg">{invoice.customer.name}</p>
                         <p className="text-xs text-gray-600">Aurangabad.</p>
                     </div>
                     <div className="w-1/3">
                         <div className="border-b-2 border-black p-2 flex justify-between">
                             <span className="font-bold text-sm">Bill No:</span>
                             <span className="font-bold">{invoice.invoiceNumber}</span>
                         </div>
                         <div className="p-2 flex justify-between">
                             <span className="font-bold text-sm">Date:</span>
                             <span>{new Date(invoice.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                         </div>
                     </div>
                 </div>

                 {/* Main Table Structure */}
                 <div className="flex-grow mt-2">
                     <table className="w-full border-2 border-black">
                         <thead>
                             <tr className="border-b-2 border-black">
                                 <th className="w-16 border-r-2 border-black py-1">Sr No</th>
                                 <th className="border-r-2 border-black py-1">Particulars</th>
                                 <th className="w-24 border-r-2 border-black py-1">Rate</th>
                                 <th className="w-24 py-1">Amount</th>
                             </tr>
                         </thead>
                         <tbody>
                             {invoice.dcIds?.map((dcId, idx) => {
                                 const dcObj = dcs.find(d => d.id === dcId);
                                 let dcSum = 0;
                                 if (dcObj) {
                                     dcObj.items.forEach(item => {
                                         if(item.status === 'REPAIRED') {
                                            item.partsReplaced.forEach(p => dcSum += (p.cost * item.productQty));
                                            dcSum += (50 * item.productQty);
                                         }
                                     });
                                 }

                                 return (
                                    <tr key={dcId} className="">
                                        <td className="text-center border-r-2 border-black py-1 font-bold">{idx + 1}</td>
                                        <td className="border-r-2 border-black py-1 px-2 font-bold">
                                            {dcObj ? `DC NO: ${dcObj.dcNumber}` : <span className="text-red-500 italic">Deleted DC Record</span>}
                                        </td>
                                        <td className="border-r-2 border-black py-1"></td>
                                        <td className="text-right py-1 px-2 font-bold">{dcSum > 0 ? dcSum : '-'}</td>
                                    </tr>
                                 )
                             })}
                             {/* Fill empty rows */}
                             {Array.from({ length: 15 - (invoice.dcIds?.length || 0) }).map((_, i) => (
                                 <tr key={i}>
                                     <td className="border-r-2 border-black py-4"></td>
                                     <td className="border-r-2 border-black"></td>
                                     <td className="border-r-2 border-black"></td>
                                     <td className=""></td>
                                 </tr>
                             ))}
                             
                             <tr className="border-t-2 border-black">
                                 <td colSpan={2} className="text-center font-bold py-2 border-r-2 border-black">Bill Details Attached</td>
                                 <td className="font-bold text-center border-r-2 border-black">Total:</td>
                                 <td className="font-bold text-right px-2">{invoice.total}</td>
                             </tr>
                         </tbody>
                     </table>
                 </div>
                 
                 {/* Footer */}
                 <div className="border-2 border-t-0 border-black h-32 flex">
                     <div className="w-2/3 border-r-2 border-black p-4">
                         {/* Space for something? */}
                     </div>
                     <div className="w-1/3 flex flex-col justify-between p-2 text-center">
                         <div className="text-xs">In words:</div>
                         <div className="font-bold text-sm mb-4">
                             {invoice.total} Rs Only
                         </div>
                         <div className="font-bold">Thank You</div>
                     </div>
                 </div>
            </div>

            {/* PAGE 2: ANNEXURE (DETAILS) */}
            <div className="max-w-[210mm] mx-auto bg-white shadow-lg print:shadow-none print:w-full p-8 border-2 border-black min-h-[297mm]">
                <div className="text-center border-b-2 border-black pb-1 mb-1">
                     <h2 className="text-sm font-bold uppercase">SARVESH SERVICE CENTER AURANGPURA AURANGABAD</h2>
                </div>
                
                <table className="w-full border-2 border-black text-xs">
                    <thead>
                        <tr className="bg-gray-300">
                            <th className="border border-black p-1">Challan No</th>
                            <th className="border border-black p-1">Qty</th>
                            <th className="border border-black p-1">Brand & Material Used</th>
                            <th className="border border-black p-1">Mat.Qty</th>
                            <th className="border border-black p-1">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.dcIds?.map(dcId => {
                            const dc = dcs.find(d => d.id === dcId);
                            
                            // Handle Missing DC logic
                            if (!dc) {
                                return (
                                    <tr key={dcId}>
                                        <td colSpan={5} className="border border-black p-2 text-center text-red-500 italic font-bold">
                                            Original Delivery Challan record was deleted.
                                        </td>
                                    </tr>
                                );
                            }
                            
                            let dcRows: React.ReactNode[] = [];
                            let dcTotal = 0;

                            dc.items.forEach((item, itemIdx) => {
                                if (item.status !== 'REPAIRED') return;
                                
                                const productName = getDisplayProductName(item.productMake, item.productType);

                                // Parts Rows
                                item.partsReplaced.forEach((part, partIdx) => {
                                    const amount = part.cost * item.productQty;
                                    dcTotal += amount;
                                    
                                    dcRows.push(
                                        <tr key={`${dc.id}-${itemIdx}-part-${partIdx}`}>
                                            <td className="border-l border-r border-black text-center font-bold">
                                                {(itemIdx === 0 && partIdx === 0) ? dc.dcNumber : ''}
                                            </td>
                                            <td className="border-l border-r border-black text-center">
                                                {(partIdx === 0) ? item.productQty : ''}
                                            </td>
                                            <td className="border border-black px-2 py-0.5">
                                                {productName} ({part.name})
                                            </td>
                                            <td className="border border-black text-center">{item.productQty}</td>
                                            <td className="border border-black text-right px-2">{amount}</td>
                                        </tr>
                                    );
                                });

                                // Repair Charge Row
                                const repairAmt = 50 * item.productQty;
                                dcTotal += repairAmt;
                                dcRows.push(
                                    <tr key={`${dc.id}-${itemIdx}-repair`}>
                                        <td className="border-l border-r border-black"></td>
                                        <td className="border-l border-r border-black"></td>
                                        <td className="border border-black px-2 py-0.5">Repairing Charges</td>
                                        <td className="border border-black"></td>
                                        <td className="border border-black text-right px-2">{repairAmt}</td>
                                    </tr>
                                );
                            });
                            
                            dcRows.push(
                                <tr key={`${dc.id}-total`} className="bg-gray-100 font-bold">
                                    <td colSpan={4} className="border border-black text-right px-2">DC NO:{dc.dcNumber}</td>
                                    <td className="border border-black text-right px-2">{dcTotal}</td>
                                </tr>
                            );

                            return dcRows;
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
  }

  return (
    <div className="space-y-6">
       <h1 className="text-2xl font-bold text-slate-900">Generate Final Invoice</h1>
       
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {/* Step 1: Select Customer */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <label className="block text-sm font-medium text-gray-700 mb-2">1. Select Customer</label>
               <select 
                  className="w-full p-3 border rounded-lg bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  value={selectedCustomer}
                  onChange={e => { setSelectedCustomer(e.target.value); setSelectedDCIds([]); }}
               >
                   <option value="">-- Select Customer --</option>
                   {customers.map(c => (
                       <option key={c} value={c}>{c}</option>
                   ))}
               </select>
           </div>

           {/* Step 2: Select DCs */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 md:col-span-2">
               <label className="block text-sm font-medium text-gray-700 mb-4">2. Select Delivery Challans to Bill</label>
               
               {availableDCs.length === 0 ? (
                   <p className="text-gray-500 italic">No open DCs found for this customer.</p>
               ) : (
                   <div className="space-y-2 max-h-60 overflow-y-auto">
                       {availableDCs.map(dc => (
                           <label key={dc.id} className={`flex items-center p-3 rounded-lg border cursor-pointer transition ${selectedDCIds.includes(dc.id) ? 'bg-sky-50 border-sky-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                               <input 
                                  type="checkbox" 
                                  className="w-5 h-5 text-sky-600 rounded focus:ring-sky-500 mr-3"
                                  checked={selectedDCIds.includes(dc.id)}
                                  onChange={() => toggleDCSelection(dc.id)}
                               />
                               <div className="flex-1">
                                   <div className="flex justify-between">
                                       <span className="font-bold text-slate-800">DC: {dc.dcNumber}</span>
                                       <span className="text-xs text-slate-500">{new Date(dc.date).toLocaleDateString()}</span>
                                   </div>
                                   <p className="text-xs text-slate-600">Paper Ref: {dc.inwardPaperNumber}</p>
                               </div>
                           </label>
                       ))}
                   </div>
               )}
               
               <div className="mt-6">
                    <button 
                        onClick={handleGenerate}
                        disabled={selectedDCIds.length === 0}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center shadow-lg"
                    >
                        <FileText className="w-5 h-5 mr-2" /> Generate Bill for {selectedDCIds.length} DCs
                    </button>
               </div>
           </div>
       </div>
    </div>
  );
};

export default FinalInvoiceForm;
