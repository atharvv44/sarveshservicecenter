
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Truck, Download, Settings, LogOut, Menu, X, Smartphone, Cloud, CloudOff, Search, DollarSign, RefreshCw } from 'lucide-react';
import { User, UserRole, RateItem } from '../types';
import { dbService } from '../services/db';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  rateList?: RateItem[];
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, rateList = [] }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showRateModal, setShowRateModal] = useState(false);
  const [rateSearch, setRateSearch] = useState('');
  
  const isCloud = dbService.isCloudActive();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleUpdateApp = () => {
      // Force reload from server
      if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then(function(registrations) {
              for(let registration of registrations) {
                  registration.unregister();
              }
              window.location.reload();
          });
      } else {
          window.location.reload();
      }
  };

  if (!user) {
    return <>{children}</>;
  }

  const isActive = (path: string) => {
    const active = location.pathname === path;
    return active 
      ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30' 
      : 'text-slate-400 hover:bg-slate-800 hover:text-white';
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const filteredRates = rateList.filter(r => 
    r.name.toLowerCase().includes(rateSearch.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 flex items-center justify-between px-4 z-40 shadow-md">
         <div className="flex items-center">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center mr-3 shadow-lg">
                <span className="text-white font-black text-lg">S</span>
            </div>
            <div className="flex flex-col">
                <span className="text-white text-lg font-bold tracking-tight leading-none">SARVESH</span>
                <span className="text-sky-400 text-[10px] font-bold tracking-widest uppercase">Service Center</span>
            </div>
         </div>
         <div className="flex items-center space-x-4">
            {isCloud ? <Cloud className="w-5 h-5 text-emerald-400" /> : <CloudOff className="w-5 h-5 text-slate-500" />}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white p-1 hover:bg-slate-800 rounded transition">
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
         </div>
      </div>

      {/* Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={closeMobileMenu}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl
        md:relative md:translate-x-0 md:shadow-none
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-20 flex items-center px-8 border-b border-slate-800">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center mr-3 shadow-lg">
             <span className="text-white font-black text-xl">S</span>
          </div>
          <div className="flex flex-col">
            <span className="text-white text-lg font-bold tracking-wide leading-none">SARVESH</span>
            <span className="text-sky-400 text-[10px] font-bold tracking-widest uppercase">Service Center</span>
          </div>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-1 overflow-y-auto no-scrollbar">
          <Link to="/" onClick={closeMobileMenu} className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${isActive('/')}`}>
            <LayoutDashboard className={`w-5 h-5 mr-3 transition-transform group-hover:scale-110`} />
            Dashboard
          </Link>
          
          <div className="pt-6 mt-2">
            <span className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Operations</span>
            <Link to="/inward" onClick={closeMobileMenu} className={`group flex items-center px-4 py-3 mb-1 text-sm font-medium rounded-xl transition-all duration-200 ${isActive('/inward')}`}>
              <Download className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
              Inward Entry
            </Link>
            <Link to="/dc" onClick={closeMobileMenu} className={`group flex items-center px-4 py-3 mb-1 text-sm font-medium rounded-xl transition-all duration-200 ${isActive('/dc')}`}>
              <Truck className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
              Delivery Challan
            </Link>
            <Link to="/invoice" onClick={closeMobileMenu} className={`group flex items-center px-4 py-3 mb-1 text-sm font-medium rounded-xl transition-all duration-200 ${isActive('/invoice')}`}>
              <FileText className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
              Final Invoice
            </Link>
          </div>

          {user.role === UserRole.ADMIN ? (
            <div className="pt-6 mt-2">
              <span className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Administration</span>
              <Link to="/admin" onClick={closeMobileMenu} className={`group flex items-center px-4 py-3 mt-1 text-sm font-medium rounded-xl transition-all duration-200 ${isActive('/admin')}`}>
                <Settings className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
                Settings & Data
              </Link>
            </div>
          ) : (
            <div className="pt-6 mt-2">
               <span className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Tools</span>
               <button 
                 onClick={() => { setShowRateModal(true); closeMobileMenu(); }}
                 className="w-full group flex items-center px-4 py-3 mt-1 text-sm font-medium rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white"
               >
                 <DollarSign className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
                 Check Rates
               </button>
            </div>
          )}

          <div className="pt-6 px-4 space-y-2">
             {deferredPrompt && (
                <button 
                    onClick={handleInstallClick}
                    className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-sky-900/50"
                >
                    <Smartphone className="w-4 h-4 mr-2" />
                    Install App
                </button>
             )}
             
             <button 
                onClick={handleUpdateApp}
                className="w-full flex items-center justify-center px-4 py-3 border border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-white text-sm font-semibold rounded-xl transition-all"
             >
                <RefreshCw className="w-4 h-4 mr-2" />
                Update App
             </button>
             <p className="text-[10px] text-center text-slate-600">App Version: v4.0</p>
          </div>
        </nav>

        <div className="p-4 bg-slate-800/50 m-4 rounded-2xl border border-slate-700/50">
          <div className="flex items-center justify-between mb-3">
             <div className="flex items-center">
                {isCloud ? (
                    <span className="flex items-center text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
                        <Cloud className="w-3 h-3 mr-1.5" /> Synced
                    </span>
                ) : (
                    <span className="flex items-center text-xs font-medium text-slate-400 bg-slate-700/50 px-2 py-1 rounded-full">
                        <CloudOff className="w-3 h-3 mr-1.5" /> Local
                    </span>
                )}
             </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
            <div className="flex items-center min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                {user.name.charAt(0)}
              </div>
              <div className="ml-3 truncate">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate capitalize">{user.role.toLowerCase()}</p>
              </div>
            </div>
            <button onClick={onLogout} className="text-slate-400 hover:text-white hover:bg-slate-700 p-2 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50 focus:outline-none pt-16 md:pt-0 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 animate-fade-in">
          {children}
        </div>
      </main>

      {/* Rate List Modal for Employees */}
      {showRateModal && (
         <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full h-[80vh] flex flex-col relative shadow-2xl animate-fade-in">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Rate List</h2>
                        <p className="text-sm text-slate-500">Read-only view</p>
                    </div>
                    <button onClick={() => setShowRateModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                </div>
                
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search items..." 
                            value={rateSearch}
                            onChange={(e) => setRateSearch(e.target.value)}
                            className="w-full pl-10 p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-sky-500 outline-none"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {filteredRates.length > 0 ? (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-gray-500 border-b border-gray-200">
                                    <th className="py-2 font-semibold text-sm">Item Name</th>
                                    <th className="py-2 font-semibold text-sm">Type</th>
                                    <th className="py-2 font-semibold text-sm text-right">Cost</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRates.map(r => (
                                    <tr key={r.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                                        <td className="py-3 text-slate-800 font-medium">{r.name}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${r.type === 'PART' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
                                                {r.type}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right text-slate-900 font-bold">₹{r.cost}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            No items found matching "{rateSearch}"
                        </div>
                    )}
                </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Layout;
