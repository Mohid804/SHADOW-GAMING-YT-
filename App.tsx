
import React, { useState, useEffect, useRef } from 'react';
import { AppState, CurrencyPair, SignalResponse } from './types';
import Robot from './components/Robot';
import { CURRENCY_PAIRS } from './constants';
import { generateSignal } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.SPLASH);
  const [password, setPassword] = useState('');
  const [selectedPair, setSelectedPair] = useState<CurrencyPair | null>(null);
  const [loadingText, setLoadingText] = useState('Initializing Shadow System...');
  const [timeframe, setTimeframe] = useState('1 MIN');
  const [signal, setSignal] = useState<SignalResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pktTime, setPktTime] = useState('');
  const [livePrice, setLivePrice] = useState<number>(0);
  const [priceColor, setPriceColor] = useState('text-white');
  const [showGraph, setShowGraph] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [socketStatus, setSocketStatus] = useState('CONNECTING');
  
  // Updated Link
  const REG_LINK = "https://quotex.com.in/";
  const logContainerRef = useRef<HTMLDivElement>(null);

  // PKT Time Update
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Karachi",
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      setPktTime(new Intl.DateTimeFormat('en-US', options).format(date));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // High-Frequency Price Simulation (Brownian Motion)
  useEffect(() => {
    if (!selectedPair) return;
    setLivePrice(selectedPair.basePrice);
    setSocketStatus('STABILIZING');
    
    let currentPrice = selectedPair.basePrice;
    const tickInterval = setInterval(() => {
      setSocketStatus('STABLE');
      const volatility = currentPrice * 0.0001;
      const bias = signal ? (signal.type === 'CALL' ? 0.00001 : -0.00001) : 0;
      const change = (Math.random() - 0.5 + bias) * volatility;
      const newPrice = currentPrice + change;
      
      setPriceColor(newPrice > currentPrice ? 'text-green-400' : 'text-red-400');
      currentPrice = newPrice;
      setLivePrice(newPrice);

      // Randomly add tick logs
      if (Math.random() > 0.95) {
        setTerminalLogs(prev => [
          `[${new Date().toLocaleTimeString()}] TICK: ${newPrice.toFixed(selectedPair.pricePrecision)}`,
          ...prev.slice(0, 15)
        ]);
      }
    }, 150);
    
    return () => clearInterval(tickInterval);
  }, [selectedPair, signal]);

  useEffect(() => {
    if (state === AppState.SPLASH) {
      const timer = setTimeout(() => setState(AppState.AUTH), 2000);
      return () => clearTimeout(timer);
    }
  }, [state]);

  const handlePasswordSubmit = () => {
    if (password === '@777') {
      setState(AppState.REGISTER);
    } else {
      alert("INCORRECT ACCESS CODE");
      setPassword('');
    }
  };

  const handleRegistrationComplete = () => {
    setState(AppState.LOADING);
  };

  const startLoading = () => {
    const texts = [
      'CORE ENGINE BOOT...', 
      'ESTABLISHING WEBSOCKET QX-LIVE-99...', 
      'INJECTING SHADOW SCRIPTS...', 
      'HANDSHAKE SUCCESSFUL'
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < texts.length) {
        setLoadingText(texts[i]);
        i++;
      } else {
        clearInterval(interval);
        setState(AppState.SELECTOR);
      }
    }, 800);
  };

  useEffect(() => {
    if (state === AppState.LOADING) {
      startLoading();
    }
  }, [state]);

  const handleSelectPair = (pair: CurrencyPair) => {
    setSelectedPair(pair);
    setState(AppState.SIGNAL);
  };

  const handleGetSignal = async () => {
    if (!selectedPair) return;
    setIsGenerating(true);
    setSignal(null);
    setTerminalLogs(prev => [`[SYSTEM] INITIALIZING CANDLE SCAN...`, ...prev]);
    try {
      const result = await generateSignal(selectedPair.name, timeframe);
      setSignal(result);
      setTerminalLogs(prev => [`[SUCCESS] SIGNAL RECEIVED: ${result.type}`, ...prev]);
    } catch (e) {
      console.error(e);
      setTerminalLogs(prev => [`[ERROR] SCAN FAILED. REBOOTING AI...`, ...prev]);
    } finally {
      setIsGenerating(false);
    }
  };

  const getRiskColor = (level?: string) => {
    switch(level) {
      case 'LOW': return 'text-cyan-400';
      case 'MEDIUM': return 'text-yellow-400';
      case 'HIGH': return 'text-red-400';
      default: return 'text-white';
    }
  };

  const getSentimentIcon = (sentiment?: string) => {
    switch(sentiment) {
      case 'BULLISH': return <i className="fa-solid fa-arrow-up text-green-500 mr-2"></i>;
      case 'BEARISH': return <i className="fa-solid fa-arrow-down text-red-500 mr-2"></i>;
      default: return <i className="fa-solid fa-circle text-gray-400 mr-2"></i>;
    }
  };

  if (state === AppState.SPLASH) {
    return (
      <div className="fixed inset-0 bg-[#030008] flex flex-col items-center justify-center p-6 text-white overflow-hidden">
        <Robot />
        <h1 className="mt-8 text-4xl font-gaming font-black tracking-widest neon-text text-center">SHADOW GAMING</h1>
        <div className="mt-2 text-sm tracking-[0.5em] text-cyan-400/50">PRECISION QUANT BOT</div>
      </div>
    );
  }

  if (state === AppState.AUTH) {
    return (
      <div className="fixed inset-0 bg-[#030008] flex flex-col items-center justify-center p-6 text-white">
        <div className="scanline"></div>
        <div className="w-full max-w-md p-8 rounded-3xl border border-cyan-500/20 bg-black/40 backdrop-blur-xl shadow-[0_0_50px_rgba(0,242,255,0.05)]">
          <h2 className="text-2xl font-gaming mb-6 text-center neon-text">SECURE LOGIN</h2>
          <p className="text-gray-400 text-center mb-8 text-sm">Input System Key @777</p>
          <input 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/50 border-b-2 border-[#00f2ff] p-4 text-center text-3xl font-gaming tracking-[1em] mb-8 outline-none focus:bg-[#00f2ff]/5 transition-all text-[#00f2ff]"
            placeholder="****"
            onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
          />
          <button 
            onClick={handlePasswordSubmit}
            className="w-full py-4 rounded-xl font-gaming neon-button uppercase tracking-widest"
          >
            Authenticate
          </button>
        </div>
      </div>
    );
  }

  if (state === AppState.REGISTER) {
    return (
      <div className="fixed inset-0 bg-[#030008] flex flex-col items-center justify-center p-6 text-white">
        <div className="w-full max-w-md p-8 rounded-3xl border-2 border-[#7000ff]/30 bg-black shadow-[0_0_50px_rgba(112,0,255,0.1)]">
          <div className="text-5xl text-center mb-6">🛰️</div>
          <h2 className="text-2xl font-gaming mb-2 text-center text-[#00f2ff]">QUOTEX REGISTRATION</h2>
          <p className="text-gray-400 text-center mb-8 text-sm leading-relaxed">
            Shadow Gaming @777 requires a linked Quotex account for real-time OTC websocket synchronization.
          </p>
          <div className="space-y-4">
            <a 
              href={REG_LINK} 
              target="_blank" 
              rel="noopener noreferrer"
              className="block w-full text-center py-4 bg-gradient-to-r from-[#7000ff] to-[#00f2ff] text-white font-gaming rounded-xl transition-all shadow-lg active:scale-95"
            >
              LINK ACCOUNT
            </a>
            <button 
              onClick={handleRegistrationComplete}
              className="w-full py-4 text-cyan-500/50 hover:text-cyan-400 font-gaming text-xs uppercase tracking-widest transition-all"
            >
              ALREADY LINKED
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state === AppState.LOADING) {
    return (
      <div className="fixed inset-0 bg-[#030008] flex flex-col items-center justify-center p-6 text-white">
        <div className="w-24 h-24 border-2 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin mb-8 shadow-[0_0_30px_rgba(0,242,255,0.2)]"></div>
        <div className="font-gaming neon-text tracking-widest text-lg">{loadingText}</div>
      </div>
    );
  }

  if (state === AppState.SELECTOR) {
    return (
      <div className="fixed inset-0 bg-[#030008] flex flex-col text-white">
        <div className="p-6 border-b border-cyan-500/10 flex justify-between items-center bg-black/40 backdrop-blur-md">
          <div>
            <h1 className="text-xl font-gaming neon-text tracking-tighter">SHADOW @777</h1>
            <p className="text-[10px] tracking-widest text-cyan-400/40 uppercase">PKT: {pktTime}</p>
          </div>
          <div className="w-10 h-10 rounded-xl border border-cyan-500/20 flex items-center justify-center bg-cyan-500/5">
            <i className="fa-solid fa-bolt text-[#00f2ff]"></i>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 pb-24">
          <p className="text-[10px] font-gaming text-cyan-400/30 uppercase tracking-[0.3em] mb-4 text-center">PROTOCOL: SYNC OTC STREAM</p>
          {CURRENCY_PAIRS.map((pair) => (
            <button
              key={pair.id}
              onClick={() => handleSelectPair(pair)}
              className="w-full bg-white/[0.02] hover:bg-white/[0.05] transition-all rounded-2xl p-4 flex items-center justify-between border border-cyan-500/5 hover:border-cyan-500/40 group"
            >
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2 transition-transform group-hover:scale-110 duration-300">
                  <span className="text-2xl shadow-lg">{pair.flagA}</span>
                  <span className="text-2xl shadow-lg">{pair.flagB}</span>
                </div>
                <div className="text-left">
                  <div className="font-gaming text-sm text-gray-200 group-hover:text-cyan-400 transition-colors">{pair.name}</div>
                  <div className="text-[9px] text-white/20 uppercase font-bold">OTC FEED READY</div>
                </div>
              </div>
              <div className="text-right">
                <i className="fa-solid fa-chevron-right text-cyan-500/30 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all"></i>
              </div>
            </button>
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#030008] to-transparent">
             <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3 flex items-center gap-3 backdrop-blur-sm">
                <i className="fa-solid fa-shield-halved text-cyan-500 text-xs"></i>
                <p className="text-[9px] text-cyan-400/60 uppercase tracking-widest">REAL-TIME DATA SYNC ENABLED • QUOTEX PROTOCOL</p>
             </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#030008] flex flex-col text-white overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-cyan-500/10 bg-black/40 backdrop-blur-md z-50">
        <button onClick={() => setState(AppState.SELECTOR)} className="w-10 h-10 border border-cyan-500/20 rounded-xl flex items-center justify-center hover:bg-cyan-500/10 transition-colors">
          <i className="fa-solid fa-arrow-left text-cyan-400"></i>
        </button>
        <div className="text-center">
          <h2 className="font-gaming text-sm text-cyan-400 uppercase tracking-widest">{selectedPair?.name} OTC</h2>
          <div className="flex items-center justify-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${socketStatus === 'STABLE' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
            <div className="text-[9px] text-cyan-400/30 tracking-[0.2em] uppercase font-bold">QX-SERVER {socketStatus} | {pktTime}</div>
          </div>
        </div>
        <button 
          onClick={() => setShowGraph(!showGraph)} 
          className={`w-10 h-10 border rounded-xl flex items-center justify-center transition-all ${showGraph ? 'bg-cyan-500 border-cyan-500 text-black' : 'border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10'}`}
        >
          <i className="fa-solid fa-chart-line"></i>
        </button>
      </div>

      <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto custom-scrollbar relative">
        {/* Graph Display */}
        {showGraph && (
          <div className="w-full h-80 bg-black rounded-2xl border border-cyan-500/30 overflow-hidden shadow-[0_0_30px_rgba(0,242,255,0.1)] relative mb-2 animate-fade-in group">
            <iframe 
              src={REG_LINK} 
              className="w-full h-full border-0 transition-opacity duration-700 opacity-90 group-hover:opacity-100"
              title="Market Graph"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              loading="lazy"
            />
            
            <div className="absolute bottom-2 right-2 flex gap-2">
              <a 
                href={REG_LINK} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-black/95 px-4 py-2 rounded-lg text-[10px] font-gaming text-cyan-400 border border-cyan-500/40 shadow-xl hover:bg-cyan-500 hover:text-black transition-all flex items-center gap-2"
              >
                OPEN QUOTEX LIVE <i className="fa-solid fa-up-right-from-square text-[8px]"></i>
              </a>
            </div>
            
            <div className="absolute top-2 left-2 bg-black/90 px-2 py-1 rounded text-[8px] font-gaming text-cyan-400 border border-cyan-500/20 shadow-lg">
              REAL-TIME QX FEED
            </div>
          </div>
        )}

        {/* Live Prices Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/[0.03] rounded-2xl p-4 border border-cyan-500/10 backdrop-blur-md">
            <div className="text-[9px] uppercase text-cyan-400/40 tracking-widest font-gaming mb-1">Live QX Price</div>
            <div className={`text-2xl font-gaming transition-colors duration-200 ${priceColor}`}>
              {livePrice.toFixed(selectedPair?.pricePrecision || 5)}
            </div>
          </div>
          <div className="bg-white/[0.03] rounded-2xl p-4 border border-cyan-500/10 backdrop-blur-md flex flex-col justify-center items-end">
            <div className="text-[9px] uppercase text-purple-400/40 tracking-widest font-gaming mb-1">Latency</div>
            <div className="text-xl font-gaming text-purple-400">0.02ms</div>
          </div>
        </div>

        {/* Signal Board */}
        <div className="flex-1 bg-black rounded-3xl border border-cyan-500/10 shadow-[inset_0_0_50px_rgba(0,242,255,0.03)] relative flex flex-col overflow-hidden min-h-[350px]">
          <div className="scanline"></div>
          
          {!signal && !isGenerating ? (
             <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-24 h-24 rounded-full border border-cyan-500/10 flex items-center justify-center mb-6 bg-cyan-500/[0.02]">
                   <i className="fa-solid fa-radar text-3xl text-cyan-500/20 animate-pulse"></i>
                </div>
                <h3 className="font-gaming text-cyan-400/30 uppercase tracking-widest text-sm">System Ready</h3>
                <p className="text-[10px] text-cyan-400/10 mt-2">AWAITING SURESHOT TRIGGER</p>
             </div>
          ) : isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="relative mb-8">
                <div className="w-24 h-24 border-2 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center font-gaming text-cyan-400 text-[9px] animate-pulse uppercase">Syncing</div>
              </div>
              <h3 className="font-gaming text-cyan-400 mb-2 uppercase tracking-widest">Scoping OTC Candles</h3>
              <p className="text-[10px] text-cyan-400/30 font-bold uppercase">Decrypting Market Variance</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-6 animate-fade-in relative z-20">
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className={`text-8xl mb-4 ${signal.type === 'CALL' ? 'text-green-500 drop-shadow-[0_0_20px_rgba(34,197,94,0.6)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.6)]'}`}>
                  {signal.type === 'CALL' ? <i className="fa-solid fa-chevron-up"></i> : <i className="fa-solid fa-chevron-down"></i>}
                </div>
                <h3 className={`text-6xl font-gaming font-black mb-2 ${signal.type === 'CALL' ? 'text-green-400' : 'text-red-400'}`}>
                  {signal.type}
                </h3>
                
                <div className="inline-block px-5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[9px] font-gaming uppercase tracking-widest text-cyan-400 mb-8">
                  {signal.candlePattern}
                </div>

                <div className="w-full grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5 shadow-xl backdrop-blur-sm">
                    <div className="text-[8px] text-cyan-400/40 uppercase font-gaming mb-1">Precision</div>
                    <div className="text-2xl font-gaming text-cyan-400">{signal.confidence}%</div>
                  </div>
                  <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5 shadow-xl backdrop-blur-sm">
                    <div className="text-[8px] text-purple-400/40 uppercase font-gaming mb-1">Risk Rating</div>
                    <div className={`text-2xl font-gaming ${getRiskColor(signal.riskLevel)}`}>{signal.riskLevel}</div>
                  </div>
                </div>

                <div className="bg-black/60 p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/50"></div>
                  <p className="text-[11px] text-cyan-100/70 leading-relaxed font-medium italic">
                    {signal.reason}
                  </p>
                </div>
              </div>
              
              <div className="mt-8 pt-4 border-t border-white/5 text-center">
                 <div className="text-[8px] text-cyan-400/20 uppercase tracking-[0.5em] mb-1">Expiration Matrix</div>
                 <div className="text-2xl font-gaming text-white/90">{signal.expiry}</div>
              </div>
            </div>
          )}
        </div>

        {/* Data Terminal Logs */}
        <div className="bg-black/60 rounded-2xl border border-cyan-500/10 p-3 h-24 overflow-hidden relative">
          <div className="text-[7px] text-cyan-400/50 font-gaming uppercase mb-1 sticky top-0 bg-black/60">Data Stream Output</div>
          <div className="text-[8px] text-cyan-500/40 font-mono space-y-0.5 custom-scrollbar h-full overflow-y-auto">
            {terminalLogs.length > 0 ? terminalLogs.map((log, idx) => (
              <div key={idx}>{log}</div>
            )) : <div className="animate-pulse">Awaiting tick data from QUOTEX...</div>}
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setTimeframe('15 SEC')}
            className={`py-5 rounded-2xl font-gaming text-xs transition-all border ${timeframe === '15 SEC' ? 'bg-cyan-500 text-black border-cyan-500 shadow-[0_0_25px_rgba(0,242,255,0.3)]' : 'bg-white/5 border-white/10 text-cyan-400/50 hover:bg-white/10'}`}
          >
            15 SEC
          </button>
          <button 
            onClick={() => setTimeframe('1 MIN')}
            className={`py-5 rounded-2xl font-gaming text-xs transition-all border ${timeframe === '1 MIN' ? 'bg-cyan-500 text-black border-cyan-500 shadow-[0_0_25px_rgba(0,242,255,0.3)]' : 'bg-white/5 border-white/10 text-cyan-400/50 hover:bg-white/10'}`}
          >
            1 MIN
          </button>
        </div>

        <button 
          onClick={handleGetSignal}
          disabled={isGenerating}
          className="w-full py-7 rounded-2xl font-gaming text-xl neon-button uppercase tracking-[0.4em] disabled:opacity-30 flex items-center justify-center gap-4 relative group"
        >
          {isGenerating ? (
            <div className="w-6 h-6 border-3 border-black border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              SURESHOT <i className="fa-solid fa-crosshairs text-lg animate-pulse"></i>
            </>
          )}
        </button>
      </div>

      <div className="p-6 text-center border-t border-cyan-500/5 bg-black/80 backdrop-blur-md">
        <div className="text-[10px] font-gaming text-cyan-500/40 uppercase tracking-[0.4em] mb-1">Shadow Gaming v3.8 PRO</div>
        <div className="text-[8px] text-white/10 uppercase tracking-[0.2em]">Designed by Sofyan Trader • QUOTEX PROTOCOL ENABLED</div>
      </div>
    </div>
  );
};

export default App;
