
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import InwardEntryForm from './components/InwardEntry';
import DeliveryChallanForm from './components/DeliveryChallan';
import FinalInvoiceForm from './components/FinalInvoice';
import AdminPanel from './components/AdminPanel';
import { User, UserRole, InwardEntry, DeliveryChallan, Invoice, RateItem, AppCounters } from './types';
import { dbService } from './services/db';

// Initial Data - Clean Slate
const initialUsers: User[] = [
  { id: '1', username: 'admin', password: '123', name: 'Super Admin', role: UserRole.ADMIN }
];

// Real Data from PDF extraction with CATEGORIES
const initialRateList: RateItem[] = [
  // HYBRID IC'S
  { id: 'ic_1', name: 'BGY - 888- PHILIPS & GENERAL INSTRUMENTS', cost: 1250, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_2', name: 'BGY - 887- A/B PHILIPS & GENERAL INSTRUMENTS', cost: 1450, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_3', name: 'BGY - 888- CH', cost: 260, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_4', name: 'BGY - 888T- CH', cost: 285, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_5', name: 'BGY - 888- CX', cost: 325, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_6', name: 'BGY - 888- TA', cost: 430, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_7', name: 'BGY - 888- KO', cost: 550, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_8', name: 'BGY - 888- MO', cost: 1275, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_9', name: 'CPY - 888- KO', cost: 400, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_10', name: 'CPY - 887- KO', cost: 660, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_11', name: 'IC 83 TH 42', cost: 300, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_12', name: 'BGY 887 CH - N', cost: 340, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_13', name: 'BGY - 887 - KO A/B', cost: 630, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_14', name: 'BGY - 885 CH A/B', cost: 430, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_15', name: 'BGY - 888 C MO 78', cost: 370, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_16', name: 'BGY - 888 N KO', cost: 460, type: 'PART', category: 'Hybrid IC' },
  { id: 'ic_17', name: 'KF 834 T 24', cost: 350, type: 'PART', category: 'Hybrid IC' },

  // ATTENUATOR
  { id: 'att_1', name: '20 DB RED HOR / VER YURI', cost: 45, type: 'PART', category: 'Attenuator' },
  { id: 'att_2', name: '20 DB RED / BLUE / HOR / VER. SJ', cost: 45, type: 'PART', category: 'Attenuator' },
  { id: 'att_3', name: '20 DB BLU-HOR/VCR-PIHAR', cost: 55, type: 'PART', category: 'Attenuator' },
  { id: 'att_4', name: '25 DB HOR/VER', cost: 55, type: 'PART', category: 'Attenuator' },
  { id: 'att_5', name: '7 TO 12 DB FIXED SLOPE CARD', cost: 60, type: 'PART', category: 'Attenuator' },

  // REGULATOR IC
  { id: 'reg_1', name: '7824 CH', cost: 33, type: 'PART', category: 'Regulator IC' },
  { id: 'reg_2', name: '7824 KO', cost: 35, type: 'PART', category: 'Regulator IC' },
  { id: 'reg_3', name: '7824 CH ST', cost: 38, type: 'PART', category: 'Regulator IC' },
  { id: 'reg_4', name: '7815 KO', cost: 23, type: 'PART', category: 'Regulator IC' },
  { id: 'reg_5', name: '7805 KO', cost: 10, type: 'PART', category: 'Regulator IC' },
  { id: 'reg_6', name: '7812 KO', cost: 12, type: 'PART', category: 'Regulator IC' },

  // CAPACITOR
  { id: 'cap_1', name: '50 V - 680 MFD', cost: 35, type: 'PART', category: 'Capacitor' },
  { id: 'cap_2', name: '50 V - 1000 MFD', cost: 50, type: 'PART', category: 'Capacitor' },
  { id: 'cap_3', name: '50 V - 2200 MFD', cost: 65, type: 'PART', category: 'Capacitor' },
  { id: 'cap_4', name: '50 V - 2300 MFD', cost: 70, type: 'PART', category: 'Capacitor' },
  { id: 'cap_5', name: '35 V - 1000 MFD', cost: 25, type: 'PART', category: 'Capacitor' },
  { id: 'cap_6', name: '10 V - 100 MFD', cost: 10, type: 'PART', category: 'Capacitor' },
  { id: 'cap_7', name: '10 V - 1200 MFD', cost: 12, type: 'PART', category: 'Capacitor' },
  { id: 'cap_8', name: '25 V - 680 MFD', cost: 5, type: 'PART', category: 'Capacitor' },

  // POWER TRANSFORMERS
  { id: 'pt_1', name: '300 MAP 28 V - 24 V', cost: 230, type: 'PART', category: 'Transformer' },
  { id: 'pt_2', name: '300 MAP 28 V - 24 V COPPER', cost: 265, type: 'PART', category: 'Transformer' },
  { id: 'pt_3', name: '400 MAP 28 V', cost: 325, type: 'PART', category: 'Transformer' },
  { id: 'pt_4', name: '400 MAP 28 V COPPER', cost: 400, type: 'PART', category: 'Transformer' },
  { id: 'pt_5', name: '250 MAP 24 V', cost: 200, type: 'PART', category: 'Transformer' },
  { id: 'pt_6', name: 'HYBRID Power Transformer, Noad, 400 MAP Copper OFC Module', cost: 380, type: 'PART', category: 'Transformer' },

  // PHOTO DIODE PIN
  { id: 'pd_1', name: '2609 B Photo diode module', cost: 400, type: 'PART', category: 'Photo Diode' },
  { id: 'pd_2', name: 'BGY 847 Bolsc mo', cost: 1250, type: 'PART', category: 'Photo Diode' },
  { id: 'pd_3', name: 'BGY 847 BO Ko', cost: 650, type: 'PART', category: 'Photo Diode' },
  { id: 'pd_4', name: 'BGY 887 BO CH', cost: 850, type: 'PART', category: 'Photo Diode' },
  { id: 'pd_5', name: 'BGY 887 N', cost: 450, type: 'PART', category: 'Photo Diode' },
  { id: 'pd_6', name: 'Diode Pin', cost: 350, type: 'PART', category: 'Photo Diode' },

  // REGULATOR POWER SUPPLY
  { id: 'rps_1', name: 'Regulator Power Supply Noad', cost: 470, type: 'PART', category: 'Power Supply' },
  { id: 'rps_2', name: 'Regulator Power Supply 1.2', cost: 750, type: 'PART', category: 'Power Supply' },
  { id: 'rps_3', name: 'Regulator Power Supply 1.5', cost: 850, type: 'PART', category: 'Power Supply' },
  { id: 'rps_4', name: 'Node SMPS Ver. 1', cost: 430, type: 'PART', category: 'Power Supply' },
  { id: 'rps_5', name: 'Node SMPS Ver. 2', cost: 530, type: 'PART', category: 'Power Supply' },
  { id: 'rps_6', name: 'Switching Power Supply 1.2', cost: 525, type: 'PART', category: 'Power Supply' },
  { id: 'rps_7', name: 'Switching Power Supply 1.5', cost: 570, type: 'PART', category: 'Power Supply' },

  // POWER SWITCH
  { id: 'ps_1', name: '6 Point (Big)', cost: 26, type: 'PART', category: 'Switch' },
  { id: 'ps_2', name: '6 Point (Small)', cost: 15, type: 'PART', category: 'Switch' },
  { id: 'ps_3', name: '5 Point', cost: 40, type: 'PART', category: 'Switch' },
  { id: 'ps_4', name: '3 Point', cost: 45, type: 'PART', category: 'Switch' },

  // FUSE SOCKET
  { id: 'fs_1', name: 'Fuse Socket (Small)', cost: 26, type: 'PART', category: 'Fuse' },
  { id: 'fs_2', name: 'Fuse Socket (Big)', cost: 42, type: 'PART', category: 'Fuse' },
  { id: 'fs_3', name: 'Fuse 1A/2A/3A/4A', cost: 1, type: 'PART', category: 'Fuse' },
  { id: 'fs_4', name: 'AC/ Socket', cost: 38, type: 'PART', category: 'Fuse' },
  { id: 'fs_5', name: 'Diode Ziner', cost: 2, type: 'PART', category: 'Fuse' },
  { id: 'fs_6', name: 'Diode 24007', cost: 1, type: 'PART', category: 'Fuse' },

  // OTHER / SERVICE CHARGES
  { id: 'svc_1', name: 'Repairing Charges Amplifier', cost: 50, type: 'LABOR', category: 'Service' },
  { id: 'svc_2', name: 'STB Reparing Charges', cost: 150, type: 'LABOR', category: 'Service' },
];

const defaultFirebaseConfig = {
  apiKey: "AIzaSyD4VTF6442kZcO78atZvYOKp5uIgKFtcws",
  authDomain: "sarvesh-service-center.firebaseapp.com",
  databaseURL: "https://sarvesh-service-center-default-rtdb.firebaseio.com",
  projectId: "sarvesh-service-center",
  storageBucket: "sarvesh-service-center.firebasestorage.app",
  messagingSenderId: "569349059448",
  appId: "1:569349059448:web:8cc80287f500941cbf0e8d",
  measurementId: "G-6XN9FHN5Q3"
};

const defaultCounters: AppCounters = {
    lastInvoiceNumber: 0,
    lastDcDate: '',
    dailyDcCount: 0
};

// Helper to load state from local storage
const loadState = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    console.error(`Error loading ${key}`, e);
    return fallback;
  }
};

const App: React.FC = () => {
  // Initialize State from LocalStorage or Fallback
  const [users, setUsers] = useState<User[]>(() => loadState('app_users', initialUsers));
  const [rateList, setRateList] = useState<RateItem[]>(() => loadState('app_rates', initialRateList));
  
  const [inwardEntries, setInwardEntries] = useState<InwardEntry[]>(() => loadState('app_inward', []));
  const [dcs, setDCs] = useState<DeliveryChallan[]>(() => loadState('app_dcs', []));
  const [invoices, setInvoices] = useState<Invoice[]>(() => loadState('app_invoices', []));
  const [counters, setCounters] = useState<AppCounters>(() => loadState('app_counters', defaultCounters));

  const [user, setUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState('');

  // Derived Data for Auto-Suggestions
  const uniqueCustomers = useMemo(() => {
      const names = inwardEntries.map(e => e.customerName);
      return Array.from(new Set(names)).sort();
  }, [inwardEntries]);

  const uniqueMakes = useMemo(() => {
      const makes = inwardEntries.flatMap(e => e.products.map(p => p.make));
      return Array.from(new Set(makes.filter(Boolean))).sort();
  }, [inwardEntries]);

  // Helper to identify which individual products have already been delivered
  const deliveredProductIds = useMemo(() => {
      const ids = new Set<string>();
      dcs.forEach(dc => {
          dc.items.forEach(item => ids.add(item.productId));
      });
      return ids;
  }, [dcs]);

  // Initialize Cloud on Mount
  useEffect(() => {
    let configStr = localStorage.getItem('app_firebase_config');
    
    if (!configStr) {
        configStr = JSON.stringify(defaultFirebaseConfig);
        localStorage.setItem('app_firebase_config', configStr);
    }

    if (configStr) {
        try {
            const config = JSON.parse(configStr);
            const connected = dbService.init(config);
            if (connected) {
                // Subscribe to data streams
                dbService.subscribe('users', (val) => { if (val) setUsers(val); });
                dbService.subscribe('rateList', (val) => { if (val) setRateList(val); });
                dbService.subscribe('inwardEntries', (val) => { if (val) setInwardEntries(val); });
                dbService.subscribe('dcs', (val) => { if (val) setDCs(val); });
                dbService.subscribe('invoices', (val) => { 
                    if (val) {
                        const sorted = [...val].sort((a: Invoice, b: Invoice) => 
                            new Date(b.date).getTime() - new Date(a.date).getTime()
                        );
                        setInvoices(sorted); 
                    }
                });
                dbService.subscribe('counters', (val) => { if (val) setCounters(val); });
            }
        } catch (e) {
            console.error("Failed to connect to cloud", e);
        }
    }
  }, []);

  const persistData = (key: string, data: any) => {
    localStorage.setItem(`app_${key}`, JSON.stringify(data));
    if (dbService.isCloudActive()) {
        dbService.write(key, data);
    }
  };

  const updateUsers = (newUsers: User[]) => { setUsers(newUsers); persistData('users', newUsers); };
  const updateRates = (newRates: RateItem[]) => { setRateList(newRates); persistData('rates', newRates); };
  const updateInward = (newEntries: InwardEntry[]) => { setInwardEntries(newEntries); persistData('inward', newEntries); };
  const updateDCs = (newDCs: DeliveryChallan[]) => { setDCs(newDCs); persistData('dcs', newDCs); };
  const updateCounters = (newCounters: AppCounters) => { setCounters(newCounters); persistData('counters', newCounters); };
  const updateInvoices = (newInvoices: Invoice[]) => { 
      const sorted = [...newInvoices].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setInvoices(sorted); 
      persistData('invoices', sorted); 
  };

  const handleStartNewPeriod = () => {
      const emptyArr: any[] = [];
      setInwardEntries(emptyArr);
      setDCs(emptyArr);
      setInvoices(emptyArr);

      updateInward(emptyArr);
      updateDCs(emptyArr);
      updateInvoices(emptyArr);
  };

  const handleLogin = (u: string, p: string) => {
    const found = users.find(user => user.username === u && user.password === p);
    if (found) {
      setUser(found);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleSaveInward = (entry: InwardEntry) => {
    const newData = [entry, ...inwardEntries];
    updateInward(newData);
    alert('Inward Entry Saved Successfully!');
  };

  const handleSaveDC = (dc: DeliveryChallan) => {
    const newDcs = [dc, ...dcs];
    updateDCs(newDcs);

    // Calculate Updated Delivery Status
    // We need to check if ALL items for this inward entry are now delivered
    const entry = inwardEntries.find(e => e.id === dc.inwardEntryId);
    if (entry) {
        // All previously delivered IDs + IDs in this new DC
        const allDeliveredForThisEntry = new Set([...Array.from(deliveredProductIds), ...dc.items.map(i => i.productId)]);
        const allItemsDelivered = entry.products.every(p => allDeliveredForThisEntry.has(p.id));

        if (allItemsDelivered) {
             // Mark fully processed
             const newInward = inwardEntries.map(e => e.id === dc.inwardEntryId ? { ...e, status: 'PROCESSED' } : e) as InwardEntry[];
             updateInward(newInward);
        }
        // If not all delivered, we leave status as RECEIVED so it stays in the list
    }
    
    const seq = parseInt(dc.dcNumber.split('/')[0]);
    const todayStr = new Date().toDateString();
    
    updateCounters({
        ...counters,
        dailyDcCount: seq,
        lastDcDate: todayStr
    });
  };

  const handleSaveInvoice = (inv: Invoice) => {
    const newInvoices = [inv, ...invoices];
    updateInvoices(newInvoices);
    const newDcs = dcs.map(d => (inv.dcIds || []).includes(d.id) ? { ...d, status: 'INVOICED' } : d) as DeliveryChallan[];
    updateDCs(newDcs);

    const currentNum = parseInt(inv.invoiceNumber);
    if (!isNaN(currentNum) && currentNum > counters.lastInvoiceNumber) {
        updateCounters({
            ...counters,
            lastInvoiceNumber: currentNum
        });
    }
  };

  const handleRestoreBackup = (data: any) => {
    if (data.users) updateUsers(data.users);
    if (data.rateList) updateRates(data.rateList);
    if (data.inwardEntries) updateInward(data.inwardEntries);
    if (data.dcs) updateDCs(data.dcs);
    if (data.invoices) updateInvoices(data.invoices);
    if (data.counters) updateCounters(data.counters);
    alert('System restored successfully from backup!');
  };

  if (!user) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout} rateList={rateList}>
        <Routes>
          <Route path="/" element={<Dashboard inwardEntries={inwardEntries} dcs={dcs} invoices={invoices} />} />
          
          <Route path="/inward" element={
            <InwardEntryForm 
                onSave={handleSaveInward} 
                existingCustomers={uniqueCustomers}
                existingMakes={uniqueMakes}
            />
          } />
          
          <Route path="/dc" element={
            <DeliveryChallanForm 
              inwardEntries={inwardEntries} 
              rateList={rateList} 
              onSave={handleSaveDC} 
              existingDCs={dcs}
              counters={counters}
              deliveredProductIds={deliveredProductIds}
            />
          } />
          
          <Route path="/invoice" element={
            <FinalInvoiceForm 
              dcs={dcs} 
              onSave={handleSaveInvoice} 
              nextInvoiceNumber={counters.lastInvoiceNumber + 1}
            />
          } />

          {user.role === UserRole.ADMIN && (
             <Route path="/admin" element={
                <AdminPanel 
                  users={users} 
                  setUsers={updateUsers} 
                  rateList={rateList} 
                  setRateList={updateRates}
                  fullData={{ users, rateList, inwardEntries, dcs, invoices, counters }}
                  onRestore={handleRestoreBackup}
                  onFactoryReset={handleStartNewPeriod}
                />
             } />
          )}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
