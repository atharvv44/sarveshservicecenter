import React, { useState, useEffect } from 'react';
import { Lock, User, Smartphone, Download, X, ChevronRight } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, pass: string) => void;
  error: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-slate-900 lg:w-1/3 lg:h-full"></div>
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>

      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col lg:flex-row m-4">
        
        {/* Left Side - Brand */}
        <div className="lg:w-5/12 bg-slate-900 p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-600/20 to-blue-600/20"></div>
            <div className="relative z-10 flex flex-col items-start">
                <div className="w-20 h-20 bg-sky-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-black/20">
                    <span className="text-white text-5xl font-black font-sans">S</span>
                </div>
                <h1 className="text-3xl font-bold text-white leading-tight mb-1">SARVESH</h1>
                <p className="text-sky-400 text-sm font-bold tracking-widest uppercase">Service Center</p>
            </div>
            
            <div className="relative z-10 mt-12">
                <a 
                    href="https://drive.google.com/file/d/1rztbC2PUaEc4mFM-xI49otPBJ4TRuP5D/view?usp=sharing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-white/80 hover:text-white group transition-colors text-sm font-medium"
                >
                    <Smartphone className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                    Install Mobile App
                </a>
            </div>

            {/* Decorative Circle */}
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-sky-600 rounded-full opacity-20"></div>
        </div>
        
        {/* Right Side - Form */}
        <div className="lg:w-7/12 p-12 bg-white">
            <div className="max-w-sm mx-auto">
                <h2 className="text-2xl font-bold text-slate-900 mb-8">Sign in to your account</h2>
                
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg animate-fade-in">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <X className="h-5 w-5 text-red-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-slate-700">Username</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                required
                                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                         <div className="flex justify-between">
                            <label className="block text-sm font-semibold text-slate-700">Password</label>
                         </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="password"
                                required
                                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-sky-600/20 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform active:scale-95"
                    >
                        Sign In
                        <ChevronRight className="ml-2 w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
      </div>

      {/* Modals */}
      {showInstallHelp && (
           <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative shadow-2xl">
                  <button onClick={() => setShowInstallHelp(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                      <X className="w-6 h-6" />
                  </button>
                  <div className="text-center">
                      <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Download className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">Install App</h3>
                      <p className="text-slate-500 text-sm mb-6">For the best experience, add this app to your home screen.</p>
                      
                      <div className="bg-slate-50 rounded-xl p-4 text-left space-y-3 mb-6">
                          <div className="flex items-start">
                             <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 mr-3">1</span>
                             <p className="text-sm text-slate-700">Tap the browser menu <span className="font-bold">⋮</span></p>
                          </div>
                          <div className="flex items-start">
                             <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 mr-3">2</span>
                             <p className="text-sm text-slate-700">Select <span className="font-bold">Install App</span> or <span className="font-bold">Add to Home Screen</span></p>
                          </div>
                      </div>
                      
                      <button onClick={() => setShowInstallHelp(false)} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold">Got it</button>
                  </div>
              </div>
           </div>
      )}
    </div>
  );
};

export default Login;