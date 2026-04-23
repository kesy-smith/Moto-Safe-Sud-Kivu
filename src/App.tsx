import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  MapPin, 
  UserPlus, 
  History, 
  Settings, 
  Smartphone, 
  MessageCircle, 
  ArrowLeft,
  XCircle
} from 'lucide-react';
import { Language, Driver, Trip, TRANSLATIONS } from './types';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('moto_safe_lang');
    return (saved as Language) || 'FR';
  });

  const [view, setView] = useState<'home' | 'register' | 'start-trip' | 'active-trip' | 'drivers' | 'settings'>('home');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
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
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const getSafeUUID = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  };

  const openMaps = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const url = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
        window.open(url, '_blank');
      },
      (err) => {
        console.error('GPS error', err);
        alert(t.gpsError);
      },
      { enableHighAccuracy: true }
    );
  };
  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('moto_safe_drivers');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTrip, setActiveTrip] = useState<Trip | null>(() => {
    const saved = localStorage.getItem('moto_safe_active_trip');
    return saved ? JSON.parse(saved) : null;
  });

  const [newDriver, setNewDriver] = useState<Partial<Driver>>({});
  const [tripDestination, setTripDestination] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem('moto_safe_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('moto_safe_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    if (activeTrip) {
      localStorage.setItem('moto_safe_active_trip', JSON.stringify(activeTrip));
    } else {
      localStorage.removeItem('moto_safe_active_trip');
    }
  }, [activeTrip]);

  const handleRegisterDriver = () => {
    if (newDriver.name && newDriver.phone && newDriver.plate) {
      const driver: Driver = {
        id: getSafeUUID(),
        name: newDriver.name,
        phone: newDriver.phone,
        plate: newDriver.plate,
      };
      setDrivers([driver, ...drivers]);
      setNewDriver({});
      setView('home');
    }
  };

  const handleStartTrip = () => {
    const driver = drivers.find(d => d.id === selectedDriverId);
    if (driver && tripDestination) {
      const trip: Trip = {
        id: getSafeUUID(),
        driver,
        destination: tripDestination,
        startTime: Date.now(),
      };
      setActiveTrip(trip);
      setView('active-trip');
    }
  };

  const shareTrip = (platform: 'sms' | 'whatsapp') => {
    if (!activeTrip) return;
    const message = t.tripMessage
      .replace('{name}', activeTrip.driver.name)
      .replace('{phone}', activeTrip.driver.phone)
      .replace('{dest}', activeTrip.destination);
    
    if (platform === 'sms') {
      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const triggerSOS = async () => {
    let locationStr = 'Localisation inconnue';
    
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
      locationStr = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
    } catch (error) {
      console.error('Location error', error);
    }

    const driverName = activeTrip?.driver.name || t.unknown;
    const driverPlate = activeTrip?.driver.plate || t.unknown;
    
    const message = t.sosMessage
      .replace('{loc}', locationStr)
      .replace('{name}', driverName)
      .replace('{plate}', driverPlate);

    // Prefer Web Share API if available
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'URGENCE SOS',
          text: message,
        });
      } catch (e) {
        window.location.href = `sms:?body=${encodeURIComponent(message)}`;
      }
    } else {
      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans selection:bg-blue-100 flex justify-center items-start">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
        {/* Header */}
        <header className="px-6 pt-8 pb-6 border-b border-gray-50">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black tracking-tighter leading-none">MOTO SAFE</h1>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-1.5 flex items-center gap-1.5">
                Sud-Kivu <span className="opacity-30">•</span> PWA
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setLang('FR')}
                className={`text-[10px] px-2 py-1 rounded font-black transition-colors ${lang === 'FR' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}`}
              >
                FR
              </button>
              <button 
                onClick={() => setLang('SW')}
                className={`text-[10px] px-2 py-1 rounded font-black transition-colors ${lang === 'SW' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}`}
              >
                SW
              </button>
              <button 
                onClick={() => setLang('EN')}
                className={`text-[10px] px-2 py-1 rounded font-black transition-colors ${lang === 'EN' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}`}
              >
                EN
              </button>
              <button onClick={() => setView('settings')} className="ml-1 text-gray-300 hover:text-gray-900 transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6">
          <AnimatePresence mode="wait">
            {view === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <button 
                    onClick={() => setView(activeTrip ? 'active-trip' : 'start-trip')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-blue-100 transition-all active:scale-[0.98]"
                  >
                    <Smartphone className="w-6 h-6" />
                    {activeTrip ? t.currentTrip.toUpperCase() : t.startTrip.toUpperCase()}
                  </button>
                  
                  <button 
                    onClick={openMaps}
                    className="w-full bg-white hover:bg-gray-50 text-gray-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 border border-gray-100 transition-all active:scale-95 shadow-sm"
                  >
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="text-[10px] uppercase tracking-widest">{t.viewOnMap}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setView('register')}
                      className="bg-gray-50 hover:bg-gray-100 text-gray-900 py-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 border border-gray-100 transition-all active:scale-95"
                    >
                      <UserPlus className="w-5 h-5 text-blue-600" />
                      <span className="text-[10px] uppercase tracking-widest">{t.registerDriver}</span>
                    </button>
                    <button 
                      onClick={() => setView('drivers')}
                      className="bg-gray-50 hover:bg-gray-100 text-gray-900 py-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 border border-gray-100 transition-all active:scale-95"
                    >
                      <History className="w-5 h-5 text-blue-600" />
                      <span className="text-[10px] uppercase tracking-widest">HISTORIQUE</span>
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 self-stretch">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      {t.recentDrivers}
                    </h3>
                  </div>
                  {drivers.length === 0 ? (
                    <p className="text-gray-400 text-[10px] text-center py-4 uppercase font-bold tracking-widest">{t.noDrivers}</p>
                  ) : (
                    <div className="space-y-2">
                      {drivers.slice(0, 3).map(driver => (
                        <div key={driver.id} className="p-4 bg-white rounded-2xl flex justify-between items-center shadow-sm border border-gray-50">
                          <div>
                            <p className="font-bold text-sm tracking-tight">{driver.name}</p>
                            <p className="text-[10px] text-gray-400 uppercase font-black">{driver.plate}</p>
                          </div>
                          <button 
                            onClick={() => {
                              setSelectedDriverId(driver.id);
                              setView('start-trip');
                            }}
                            className="p-2 bg-blue-50 text-blue-600 rounded-xl"
                          >
                            <MapPin className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SOS QUICK BUTTON */}
                <button 
                  onClick={triggerSOS}
                  className="w-full bg-red-600 hover:bg-red-700 text-white p-6 rounded-[2.5rem] shadow-2xl shadow-red-100 transition-all active:scale-95 flex flex-col items-center gap-1 mt-4"
                >
                  <span className="text-2xl font-black">SOS URGENCE</span>
                  <span className="text-[10px] font-medium opacity-80 uppercase tracking-widest">Alerte SMS + Position GPS</span>
                </button>
              </motion.div>
            )}

            {view === 'register' && (
              <motion.div 
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setView('home')} className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> {t.back}
                </button>
                <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
                  <h2 className="text-xl font-black tracking-tight">{t.registerDriver}</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block">{t.driverName}</label>
                      <input 
                        type="text" 
                        className="w-full p-4 bg-white rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold"
                        placeholder="Jean-Pierre Mukeba"
                        value={newDriver.name || ''}
                        onChange={e => setNewDriver({...newDriver, name: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block">{t.phoneNumber}</label>
                        <input 
                          type="tel" 
                          className="w-full p-4 bg-white rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold"
                          placeholder="0998..."
                          value={newDriver.phone || ''}
                          onChange={e => setNewDriver({...newDriver, phone: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block">{t.plateNumber}</label>
                        <input 
                          type="text" 
                          className="w-full p-4 bg-white rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold"
                          placeholder="SK-4402"
                          value={newDriver.plate || ''}
                          onChange={e => setNewDriver({...newDriver, plate: e.target.value})}
                        />
                      </div>
                    </div>
                    <button 
                      onClick={handleRegisterDriver}
                      className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-2xl font-bold text-white shadow-lg shadow-blue-50 active:scale-95 transition-all mt-4"
                    >
                      {t.save.toUpperCase()}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'start-trip' && (
              <motion.div 
                key="start-trip"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setView('home')} className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> {t.back}
                </button>
                <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
                  <h2 className="text-xl font-black tracking-tight">{t.startTrip}</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block">CHAUFFEUR</label>
                      <select 
                        className="w-full p-4 bg-white rounded-2xl shadow-sm font-bold text-sm outline-none appearance-none"
                        value={selectedDriverId}
                        onChange={e => setSelectedDriverId(e.target.value)}
                      >
                        <option value="">Sélectionner</option>
                        {drivers.map(d => (
                          <option key={d.id} value={d.id}>{d.name} ({d.plate})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block">{t.destination}</label>
                      <input 
                        type="text" 
                        className="w-full p-4 bg-white rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold"
                        placeholder="Place de l'Indépendance"
                        value={tripDestination}
                        onChange={e => setTripDestination(e.target.value)}
                      />
                    </div>
                    <button 
                      onClick={handleStartTrip}
                      disabled={!selectedDriverId || !tripDestination}
                      className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-2xl font-bold text-white shadow-lg shadow-blue-50 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale mt-2"
                    >
                      {t.startTrip.toUpperCase()}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'active-trip' && activeTrip && (
              <motion.div 
                key="active-trip"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="bg-gray-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <MapPin className="w-32 h-32" />
                  </div>
                  <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-2">{t.currentTrip}</h2>
                        <p className="text-2xl font-black tracking-tight">{activeTrip.destination}</p>
                      </div>
                      <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-[8px] font-black tracking-widest animate-pulse uppercase">
                        Active
                      </div>
                    </div>

                    <div className="pt-8 border-t border-white/5 flex items-center gap-4">
                      <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center font-black text-2xl border border-white/10">
                        {activeTrip.driver.name[0]}
                      </div>
                      <div>
                        <p className="font-black text-lg tracking-tight">{activeTrip.driver.name}</p>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{activeTrip.driver.plate} <span className="mx-1">•</span> {activeTrip.driver.phone}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4">
                      <button 
                        onClick={() => shareTrip('sms')}
                        className="bg-white/5 hover:bg-white/10 p-5 rounded-3xl flex flex-col items-center gap-2 transition-all border border-white/5 active:scale-95 shadow-lg"
                      >
                        <Smartphone className="w-6 h-6 text-blue-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest">SMS</span>
                      </button>
                      <button 
                        onClick={() => shareTrip('whatsapp')}
                        className="bg-white/5 hover:bg-white/10 p-5 rounded-3xl flex flex-col items-center gap-2 transition-all border border-white/5 active:scale-95 shadow-lg"
                      >
                        <MessageCircle className="w-6 h-6 text-green-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest">WhatsApp</span>
                      </button>
                    </div>

                    <button 
                      onClick={openMaps}
                      className="w-full bg-white/5 hover:bg-white/10 p-4 rounded-2xl flex items-center justify-center gap-2 transition-all border border-white/5 active:scale-95 mt-2"
                    >
                      <MapPin className="w-4 h-4 text-blue-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">{t.viewOnMap}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <button 
                    onClick={triggerSOS}
                    className="w-full bg-red-600 hover:bg-red-700 text-white p-8 rounded-[3rem] shadow-2xl shadow-red-100 flex flex-col items-center gap-1 active:scale-95 transition-all text-center"
                  >
                    <span className="text-3xl font-black tracking-tighter uppercase">{t.emergency}</span>
                    <span className="text-[10px] font-medium opacity-70 uppercase tracking-widest">Alerte SOS + Position GPS</span>
                  </button>
                  
                  <button 
                    onClick={() => {
                      if (confirm('Voulez-vous terminer ce trajet ?')) {
                        setActiveTrip(null);
                        setView('home');
                      }
                    }}
                    className="w-full py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest hover:text-gray-900 transition-colors"
                  >
                    {t.endTrip}
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setView('home')} className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> {t.back}
                </button>
                <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-8">
                  <h2 className="text-xl font-black tracking-tight">{t.settings}</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3 block">{t.language}</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button 
                          onClick={() => setLang('FR')}
                          className={`py-3 rounded-2xl font-black text-[10px] transition-all border ${lang === 'FR' ? 'bg-white border-blue-500 text-blue-600 shadow-sm' : 'bg-white border-gray-100 text-gray-400'}`}
                        >
                          FRANÇAIS
                        </button>
                        <button 
                          onClick={() => setLang('SW')}
                          className={`py-3 rounded-2xl font-black text-[10px] transition-all border ${lang === 'SW' ? 'bg-white border-blue-500 text-blue-600 shadow-sm' : 'bg-white border-gray-100 text-gray-400'}`}
                        >
                          KISWAHILI
                        </button>
                        <button 
                          onClick={() => setLang('EN')}
                          className={`py-3 rounded-2xl font-black text-[10px] transition-all border ${lang === 'EN' ? 'bg-white border-blue-500 text-blue-600 shadow-sm' : 'bg-white border-gray-100 text-gray-400'}`}
                        >
                          ENGLISH
                        </button>
                      </div>
                    </div>
                    
                    {deferredPrompt && (
                      <div className="pt-4">
                        <button 
                          onClick={handleInstallClick}
                          className="w-full bg-gray-900 text-white p-6 rounded-[2rem] font-bold text-sm flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all"
                        >
                          <Smartphone className="w-5 h-5 text-blue-500" />
                          {lang === 'FR' ? 'INSTALLER L\'APPLICATION' : lang === 'SW' ? 'SAKINISHA APP' : 'INSTALL THE APP'}
                        </button>
                      </div>
                    )}
                    
                    <div className="pt-8 border-t border-gray-200 font-black text-[9px] text-gray-300 uppercase tracking-[0.3em] text-center leading-loose">
                      Moto Safe Sud-Kivu v1.0.0<br/>Digital Safety Infrastructure
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'drivers' && (
              <motion.div 
                key="drivers"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <button onClick={() => setView('home')} className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> {t.back}
                </button>
                <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-black tracking-tight">{t.recentDrivers}</h2>
                    <button onClick={() => setView('register')} className="p-2 bg-gray-900 text-white rounded-xl shadow-lg">
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                  {drivers.length === 0 ? (
                    <p className="text-gray-400 text-center py-8 text-[10px] font-black uppercase tracking-widest">{t.noDrivers}</p>
                  ) : (
                    <div className="space-y-2">
                      {drivers.map(driver => (
                        <div key={driver.id} className="p-4 bg-white rounded-2xl flex justify-between items-center shadow-sm border border-gray-50">
                          <div>
                            <p className="font-bold text-sm tracking-tight">{driver.name}</p>
                            <p className="text-[10px] text-gray-500 uppercase font-bold">{driver.phone}</p>
                            <p className="text-[9px] text-gray-300 font-black tracking-widest uppercase mt-1">{driver.plate}</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                setSelectedDriverId(driver.id);
                                setView('start-trip');
                              }}
                              className="p-3 bg-blue-50 text-blue-600 rounded-xl"
                            >
                              <MapPin className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm('Supprimer ce chauffeur ?')) {
                                  setDrivers(drivers.filter(d => d.id !== driver.id));
                                }
                              }}
                              className="p-3 bg-red-50 text-red-600 rounded-xl"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Bar Simulation */}
        <div className="h-12 bg-white flex justify-around items-center px-12 border-t border-gray-50 mt-auto shrink-0">
          <div className="w-6 h-6 rounded-md bg-blue-600/10 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
          </div>
          <div className="w-16 h-1 bg-gray-200 rounded-full"></div>
          <div className="w-6 h-6 rounded-md bg-gray-100 italic font-black text-[8px] flex items-center justify-center text-gray-300">MS</div>
        </div>
      </div>
    </div>
  );
}
