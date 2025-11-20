
import React, { useState, useRef, useEffect } from 'react';
import { User, UserRole, RateItem } from '../types';
import { Users, DollarSign, Plus, Trash2, Database, Download, Upload, AlertTriangle, Cloud, Copy, Edit2, X, Calendar, FileArchive, CheckCircle, ShieldCheck, RefreshCcw } from 'lucide-react';

interface AdminProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  rateList: RateItem[];
  setRateList: React.Dispatch<React.SetStateAction<RateItem[]>>;
  fullData: any;
  onRestore: (data: any) => void;
  onFactoryReset?: () => void;
}

const AdminPanel: React.FC<AdminProps> = ({ users, setUsers, rateList, setRateList, fullData, onRestore, onFactoryReset }) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'RATES' | 'DATA' | 'CLOUD'>('USERS');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exportYear, setExportYear] = useState(new Date().getFullYear().toString());
  
  // Search/Filter for Record Management
  const [recordSearch, setRecordSearch] = useState('');
  const [recordType, setRecordType] = useState<'DC' | 'INVOICE'>('DC');
  
  // User Form State
  const [newUser, setNewUser] = useState({ username: '', password: '', name: '', role: UserRole.EMPLOYEE });
  
  // Rate Form State
  const [newRate, setNewRate] = useState({ name: '', cost: 0, type: 'PART' as 'PART' | 'LABOR' });
  const [editingRateId, setEditingRateId] = useState<string | null>(null);

  // Cloud config state
  const [firebaseConfig, setFirebaseConfig] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('app_firebase_config');
    if (saved) setFirebaseConfig(saved);
  }, []);

  const handleSaveConfig = () => {
    try {
        // Validate basic JSON
        JSON.parse(firebaseConfig);
        localStorage.setItem('app_firebase_config', firebaseConfig);
        alert("Configuration Saved! Please refresh the app to connect.");
        window.location.reload();
    } catch (e) {
        alert("Invalid JSON. Please copy the config exactly as shown in Firebase.");
    }
  }

  const handleAddUser = () => {
    if (!newUser.username || !newUser.password) return;
    const u: User = {
      id: crypto.randomUUID(),
      ...newUser,
      role: newUser.role as UserRole
    };
    setUsers([...users, u]);
    setNewUser({ username: '', password: '', name: '', role: UserRole.EMPLOYEE });
  };

  const handleAddRate = () => {
    if (!newRate.name) return;
    
    if (editingRateId) {
        // Update existing
        const updatedList = rateList.map(r => {
            if (r.id === editingRateId) {
                return { ...r, ...newRate, id: r.id }; // keep original ID
            }
            return r;
        });
        setRateList(updatedList);
        setEditingRateId(null);
    } else {
        // Add new
        const r: RateItem = {
            id: crypto.randomUUID(),
            ...newRate
        };
        setRateList([...rateList, r]);
    }
    setNewRate({ name: '', cost: 0, type: 'PART' });
  };

  const handleEditRate = (item: RateItem) => {
    setNewRate({ name: item.name, cost: item.cost, type: item.type });
    setEditingRateId(item.id);
  };

  const handleCancelEdit = () => {
    setEditingRateId(null);
    setNewRate({ name: '', cost: 0, type: 'PART' });
  }

  const handleDownloadBackup = () => {
    const dataStr = JSON.stringify(fullData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sarvesh_full_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportYear = () => {
      // Filter data for specific year
      const yearData = {
          exportDate: new Date().toISOString(),
          year: exportYear,
          invoices: fullData.invoices.filter((inv: any) => new Date(inv.date).getFullYear().toString() === exportYear),
          inwardEntries: fullData.inwardEntries.filter((entry: any) => new Date(entry.receivedDate).getFullYear().toString() === exportYear),
          dcs: fullData.dcs.filter((dc: any) => new Date(dc.date).getFullYear().toString() === exportYear)
      };

      if (yearData.invoices.length === 0 && yearData.inwardEntries.length === 0 && yearData.dcs.length === 0) {
          alert(`No records found for year ${exportYear}`);
          return;
      }

      const dataStr = JSON.stringify(yearData, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sarvesh_archive_${exportYear}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Simple check to see if it's a full backup or just an archive
        if (json.year && !json.users) {
             alert("This looks like a Year Archive file, not a Full System Backup. You cannot 'Restore' an archive file, it is for your records only.");
             return;
        }

        if (window.confirm("⚠️ WARNING: Restoring will DELETE all current data on this device and replace it with the backup. Continue?")) {
             onRestore(json);
        }
      } catch (err) {
        alert("Invalid backup file format.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReset = () => {
      if (confirm("⚠️ DANGER: Are you sure you want to delete ALL Inwards, DCs, and Invoices?\n\nThis cannot be undone. Your Rate List and Users will be kept.")) {
          if (confirm("Please confirm again. Do you want to WIPE all transactions?")) {
              onFactoryReset && onFactoryReset();
              alert("System has been reset successfully.");
          }
      }
  };

  // Record Deletion Helper
  const deleteRecord = (id: string) => {
      if(!confirm("Are you sure you want to delete this record?")) return;
      
      // This is a hacky way to delete from parent state since we didn't pass setters for individual arrays
      // Ideally we would refactor App.tsx to expose delete functions, but for now we can "Restore" a modified dataset
      
      const newData = { ...fullData };
      
      if (recordType === 'DC') {
          newData.dcs = newData.dcs.filter((d: any) => d.id !== id);
          // Also update linked Inward entry status if needed? logic complex
      } else {
          newData.invoices = newData.invoices.filter((i: any) => i.id !== id);
      }
      
      onRestore(newData); // Trigger update in App.tsx
  };

  const filteredRecords = recordType === 'DC' 
    ? fullData.dcs.filter((d: any) => d.dcNumber.includes(recordSearch) || d.customerName.toLowerCase().includes(recordSearch.toLowerCase()))
    : fullData.invoices.filter((i: any) => i.invoiceNumber.includes(recordSearch) || i.customer.name.toLowerCase().includes(recordSearch.toLowerCase()));

  return (
    <div className="space-y-6 pb-20">
      <h1 className="text-2xl font-bold text-slate-900">System Administration</h1>

      <div className="flex space-x-4 border-b border-gray-200 overflow-x-auto no-scrollbar">
        <button 
          className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'USERS' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('USERS')}
        >
          <Users className="w-4 h-4 inline mr-2" /> Employees
        </button>
        <button 
          className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'RATES' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('RATES')}
        >
          <DollarSign className="w-4 h-4 inline mr-2" /> Rate List
        </button>
        <button 
          className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'DATA' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('DATA')}
        >
          <Database className="w-4 h-4 inline mr-2" /> Data & Backup
        </button>
        <button 
          className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'CLOUD' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('CLOUD')}
        >
          <Cloud className="w-4 h-4 inline mr-2" /> Cloud Sync
        </button>
      </div>

      {activeTab === 'USERS' && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Create Employee ID</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 items-end">
            <div>
               <label className="text-xs text-gray-500 uppercase font-bold">Name</label>
               <input type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full border rounded p-2" placeholder="John Doe" />
            </div>
            <div>
               <label className="text-xs text-gray-500 uppercase font-bold">Username</label>
               <input type="text" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} className="w-full border rounded p-2" placeholder="jdoe" />
            </div>
            <div>
               <label className="text-xs text-gray-500 uppercase font-bold">Password</label>
               <input type="text" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full border rounded p-2" placeholder="secret" />
            </div>
            <button onClick={handleAddUser} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 flex items-center justify-center font-bold">
                <Plus className="w-5 h-5 mr-1" /> Add
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-t">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="p-3 text-sm font-bold text-gray-600">Name</th>
                        <th className="p-3 text-sm font-bold text-gray-600">Username</th>
                        <th className="p-3 text-sm font-bold text-gray-600">Role</th>
                        <th className="p-3 text-sm font-bold text-gray-600">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.id} className="border-b">
                            <td className="p-3">{u.name}</td>
                            <td className="p-3 font-mono text-sm">{u.username}</td>
                            <td className="p-3"><span className="bg-gray-100 px-2 py-1 rounded text-xs font-medium">{u.role}</span></td>
                            <td className="p-3">
                                <button onClick={() => setUsers(users.filter(x => x.id !== u.id))} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4" /></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'RATES' && (
        <div className="bg-white rounded-xl shadow p-6">
           <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">{editingRateId ? 'Edit Rate Item' : 'Manage Repair/Part Rates'}</h3>
                {editingRateId && (
                    <button onClick={handleCancelEdit} className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center">
                        <X className="w-3 h-3 mr-1" /> Cancel Edit
                    </button>
                )}
           </div>
           
           <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 items-end p-4 rounded-lg ${editingRateId ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}>
            <div className="md:col-span-1">
               <label className="text-xs text-gray-500 uppercase font-bold">Item Name</label>
               <input type="text" value={newRate.name} onChange={e => setNewRate({...newRate, name: e.target.value})} className="w-full border rounded p-2 bg-white" placeholder="e.g. LCD Screen" />
            </div>
            <div>
               <label className="text-xs text-gray-500 uppercase font-bold">Cost (₹)</label>
               <input type="number" value={newRate.cost} onChange={e => setNewRate({...newRate, cost: parseFloat(e.target.value)})} className="w-full border rounded p-2 bg-white" />
            </div>
            <div>
               <label className="text-xs text-gray-500 uppercase font-bold">Type</label>
               <select value={newRate.type} onChange={e => setNewRate({...newRate, type: e.target.value as any})} className="w-full border rounded p-2 bg-white">
                   <option value="PART">Part</option>
                   <option value="LABOR">Labor / Service</option>
               </select>
            </div>
            <button onClick={handleAddRate} className={`${editingRateId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-600 hover:bg-green-700'} text-white p-2 rounded flex items-center justify-center font-bold transition-colors`}>
                {editingRateId ? <Edit2 className="w-5 h-5 mr-1" /> : <Plus className="w-5 h-5 mr-1" />} 
                {editingRateId ? 'Update' : 'Add Item'}
            </button>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-t">
                <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                        <th className="p-3 text-sm font-bold text-gray-600">Item Name</th>
                        <th className="p-3 text-sm font-bold text-gray-600">Type</th>
                        <th className="p-3 text-sm font-bold text-gray-600">Standard Cost</th>
                        <th className="p-3 text-sm font-bold text-gray-600 text-right">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {rateList.map(r => (
                        <tr key={r.id} className={`border-b hover:bg-gray-50 transition ${editingRateId === r.id ? 'bg-amber-50' : ''}`}>
                            <td className="p-3">{r.name}</td>
                            <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${r.type === 'PART' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>{r.type}</span></td>
                            <td className="p-3 font-medium">₹{r.cost}</td>
                            <td className="p-3 text-right space-x-2">
                                <button onClick={() => handleEditRate(r)} className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded transition"><Edit2 className="w-4 h-4" /></button>
                                <button onClick={() => setRateList(rateList.filter(x => x.id !== r.id))} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition"><Trash2 className="w-4 h-4" /></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'DATA' && (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Database className="w-5 h-5 mr-2 text-blue-600" /> Data Management & Backup
                </h3>
                
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                    <p className="text-sm text-blue-700">
                        <strong>How storage works:</strong> Your data is saved safely on this specific device. 
                        If you use Cloud Sync, it is saved safely on Google Servers forever.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full Backup */}
                    <div className="border-2 border-blue-100 rounded-xl p-6 flex flex-col items-center text-center hover:border-blue-500 transition bg-blue-50/30">
                        <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-3 shadow-sm">
                            <Download className="w-7 h-7" />
                        </div>
                        <h4 className="font-bold text-gray-900 text-lg">Full System Backup</h4>
                        <p className="text-sm text-gray-500 mt-2 mb-6">
                            Download EVERYTHING (Settings, Users, All Invoices). Use this to restore the app if you change phones.
                        </p>
                        <button onClick={handleDownloadBackup} className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 shadow transition">
                            Download Full Database
                        </button>
                    </div>

                    {/* Restore */}
                    <div className="border-2 border-orange-100 rounded-xl p-6 flex flex-col items-center text-center hover:border-orange-500 transition bg-orange-50/30 relative">
                        <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-3 shadow-sm">
                            <Upload className="w-7 h-7" />
                        </div>
                        <h4 className="font-bold text-gray-900 text-lg">Restore Data</h4>
                        <p className="text-sm text-gray-500 mt-2 mb-6">
                            Load a previously saved Full Backup file. <br/>
                            <span className="text-red-500 font-bold flex items-center justify-center mt-1"><AlertTriangle className="w-3 h-3 mr-1"/> Overwrites current data</span>
                        </p>
                        <button className="w-full py-3 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700 shadow transition relative">
                            Select Backup File
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".json"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* Record Management Section */}
            <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Edit2 className="w-5 h-5 mr-2 text-indigo-600" /> Manage Records (Delete Unwanted)
                </h3>
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                        <button 
                            onClick={() => setRecordType('DC')}
                            className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${recordType === 'DC' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                        >Delivery Challans</button>
                        <button 
                            onClick={() => setRecordType('INVOICE')}
                            className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${recordType === 'INVOICE' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                        >Invoices</button>
                    </div>
                    <div className="flex-1 relative">
                        <input 
                            type="text" 
                            placeholder={`Search ${recordType} Number or Customer Name...`}
                            className="w-full p-2.5 pl-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={recordSearch}
                            onChange={e => setRecordSearch(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                    {filteredRecords.length > 0 ? (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b sticky top-0">
                                <tr>
                                    <th className="p-3">ID/Number</th>
                                    <th className="p-3">Customer</th>
                                    <th className="p-3">Date</th>
                                    <th className="p-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecords.map((r: any) => (
                                    <tr key={r.id} className="border-b hover:bg-slate-50">
                                        <td className="p-3 font-mono">{recordType === 'DC' ? r.dcNumber : r.invoiceNumber}</td>
                                        <td className="p-3">{recordType === 'DC' ? r.customerName : r.customer.name}</td>
                                        <td className="p-3 text-slate-500">{new Date(r.date).toLocaleDateString()}</td>
                                        <td className="p-3 text-right">
                                            <button 
                                                onClick={() => deleteRecord(r.id)}
                                                className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded hover:bg-red-100"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-8 text-center text-slate-500 italic">
                            No records found. Try searching for a specific number.
                        </div>
                    )}
                </div>
            </div>

            {/* Archive Section */}
            <div className="bg-white rounded-xl shadow p-6">
                <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <FileArchive className="w-5 h-5 mr-2 text-indigo-600" />
                    Yearly Archive
                </h4>
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex-1">
                        <p className="text-sm text-slate-600 mb-1">
                            Download a separate file for a specific year. Store these on your computer for long-term record keeping (2+ years).
                        </p>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <select 
                            value={exportYear}
                            onChange={(e) => setExportYear(e.target.value)}
                            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 font-bold"
                        >
                            {[0,1,2,3,4].map(i => {
                                const y = new Date().getFullYear() - i;
                                return <option key={y} value={y}>{y}</option>
                            })}
                        </select>
                        <button 
                            onClick={handleExportYear}
                            className="text-white bg-indigo-600 hover:bg-indigo-700 font-bold rounded-lg text-sm px-5 py-2.5 text-center inline-flex items-center shadow-md whitespace-nowrap"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Archive {exportYear}
                        </button>
                    </div>
                </div>
            </div>

            {/* Danger Zone - Factory Reset */}
            <div className="bg-red-50 rounded-xl p-6 border border-red-100 mt-8">
                 <h4 className="text-lg font-bold text-red-800 mb-2 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2" /> Factory Reset
                 </h4>
                 <p className="text-sm text-red-600 mb-4">
                     This will delete <strong>ALL</strong> Inwards, DCs, and Invoices from this device and the Cloud. 
                     Use this if you want to wipe the system clean and start fresh (e.g. start from Invoice #1).
                     <br/><strong>Users and Rate List will NOT be deleted.</strong>
                 </p>
                 <button 
                    onClick={handleReset}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-red-200 flex items-center"
                 >
                     <RefreshCcw className="w-5 h-5 mr-2" /> Factory Reset / Clear All Data
                 </button>
            </div>
        </div>
      )}

      {activeTab === 'CLOUD' && (
        <div className="bg-white rounded-xl shadow p-6">
             <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Cloud className="w-5 h-5 mr-2 text-green-600" /> Cloud Synchronization (Firebase)
            </h3>

            <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
                <p className="text-sm text-green-800 mb-2">
                    To sync data across multiple devices, you need a free <strong>Google Firebase</strong> Realtime Database.
                </p>
                <div className="mt-4 p-3 bg-white rounded-lg border border-green-200">
                    <h4 className="flex items-center text-sm font-bold text-green-900 mb-2">
                        <ShieldCheck className="w-4 h-4 mr-1.5" /> Data Retention Policy (2+ Years)
                    </h4>
                    <p className="text-xs text-gray-600">
                        When Cloud Sync is active, your data is stored on Google's secure servers indefinitely. 
                        Your invoices and records will remain safe for 2 years, 5 years, or longer, as long as your Google account is active.
                    </p>
                </div>
                <ol className="list-decimal ml-4 text-sm text-green-800 space-y-1 mt-4">
                    <li>Go to <a href="https://console.firebase.google.com/" target="_blank" className="underline font-bold">Firebase Console</a> and create a project.</li>
                    <li>Go to <strong>Build &rarr; Realtime Database</strong> and Create Database (Start in Test Mode).</li>
                    <li>Go to <strong>Project Settings &rarr; General</strong>.</li>
                    <li>Scroll down to "Your apps", click the Web icon (<code>&lt;/&gt;</code>), register app.</li>
                    <li>Copy the <code>firebaseConfig</code> object (the part between the curly braces <code>{`{ ... }`}</code>).</li>
                </ol>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Paste Firebase Config JSON here:</label>
                <textarea 
                    className="w-full h-40 p-3 bg-slate-900 text-green-400 font-mono text-xs rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500"
                    placeholder='{ "apiKey": "...", "authDomain": "...", "databaseURL": "...", "projectId": "...", ... }'
                    value={firebaseConfig}
                    onChange={e => setFirebaseConfig(e.target.value)}
                />
            </div>
            <div className="mt-4">
                <button onClick={handleSaveConfig} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow">
                    Save & Connect Cloud
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
