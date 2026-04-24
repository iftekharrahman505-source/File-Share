import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Send, 
  Files, 
  Smartphone, 
  Monitor, 
  QrCode, 
  Clipboard, 
  History, 
  Settings, 
  ArrowRight,
  CheckCircle2,
  X,
  FileText,
  Image as ImageIcon,
  MoreVertical,
  Layers,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from './lib/utils';
import { Message } from './types';

// Socket initialization
const socket: Socket = io();

export default function App() {
  const [roomCode, setRoomCode] = useState('');
  const [joinedRoom, setJoinedRoom] = useState(false);
  const [userName, setUserName] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check for room code in URL (for QR code mobile entry)
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');
    if (urlRoom && urlRoom.length === 6) {
      setRoomCode(urlRoom);
      handleJoin(urlRoom);
    }

    socket.on('receive-message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.off('receive-message');
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const generateRoomCode = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomCode(code);
    return code;
  };

  const handleJoin = (manualCode?: string) => {
    const codeToJoin = manualCode || roomCode;
    if (!codeToJoin || codeToJoin.length !== 6) return;
    
    setIsConnecting(true);
    setTimeout(() => {
      socket.emit('join-room', codeToJoin);
      setJoinedRoom(true);
      setIsConnecting(false);
      setUserName(`User-${Math.random().toString(36).substring(7)}`);
    }, 800);
  };

  const handleSendText = () => {
    if (!inputText.trim()) return;
    
    const msg: Message = {
      id: Math.random().toString(36).substring(7),
      message: inputText,
      type: 'text',
      senderName: 'You',
      timestamp: new Date().toISOString(),
    };
    
    socket.emit('send-message', { roomId: roomCode, ...msg });
    setMessages(prev => [...prev, msg]);
    setInputText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In a real app, we'd use a storage service or WebRTC data channel
    // For this SaaS demo, we'll simulate the file metadata transfer
    const msg: Message = {
      id: Math.random().toString(36).substring(7),
      message: `Shared file: ${file.name}`,
      type: 'file',
      senderName: 'You',
      timestamp: new Date().toISOString(),
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    };

    socket.emit('send-message', { roomId: roomCode, ...msg });
    setMessages(prev => [...prev, msg]);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // --- RENDERING PARS ---

  if (!joinedRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        {/* Background Atmosphere */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#3E94FF]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#8AC1FF]/5 rounded-full blur-[120px]" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl glass-card relative overflow-hidden flex flex-col md:flex-row min-h-[500px]"
        >
          {/* Hero Side */}
          <div className="flex-1 p-8 md:p-12 border-b md:border-b-0 md:border-r border-[#1E1E21] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-8">
                <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">FlashShare</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tighter leading-none mb-4">
                Instant. <br />
                <span className="text-[#3E94FF]">Limitless.</span>
              </h1>
              <p className="text-[#8E9299] text-sm max-w-xs leading-relaxed">
                Connect your devices in seconds. No cloud, no waiting, just instant data exchange.
              </p>
            </div>

            <div className="mt-12 hidden md:block">
              <div className="flex items-center gap-4 text-[#8E9299] text-xs">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-6 h-6 rounded-full border-2 border-[#121214] bg-[#1E1E21]" />
                  ))}
                </div>
                <span>Trusted by 2,000+ power users</span>
              </div>
            </div>
          </div>

          {/* Action Side */}
          <div className="flex-1 p-8 md:p-12 flex flex-col justify-center gap-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="text-[10px] text-[#8E9299] uppercase tracking-widest font-semibold flex items-center gap-2">
                  <Monitor className="w-3 h-3" /> Pair via Code
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.substring(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="flex-1 bg-[#1A1A1D] border border-[#242429] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#3E94FF] transition-colors font-mono"
                  />
                  <button 
                    onClick={() => handleJoin()}
                    disabled={roomCode.length !== 6 || isConnecting}
                    className="bg-[#3E94FF] hover:bg-[#57A1FF] disabled:bg-[#1E1E21] disabled:text-[#4A4A4F] text-white rounded-xl px-6 py-3 transition-all flex items-center justify-center"
                  >
                    {isConnecting ? (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                    ) : (
                      <ArrowRight className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#1E1E21]"></div></div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-widest text-[#4A4A4F] bg-[#121214] px-2 font-bold">Or</div>
              </div>

              <button 
                onClick={() => {
                  const code = generateRoomCode();
                  handleJoin(code);
                }}
                className="w-full bg-[#1E1E21] hover:bg-[#242429] text-[#F9F9F9] border border-[#2A2A2E] rounded-xl px-6 py-4 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#121214] border border-[#2A2A2E] rounded-lg flex items-center justify-center group-hover:bg-[#1E1E21] transition-colors">
                    <QrCode className="w-5 h-5 text-[#3E94FF]" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold">Start New Session</div>
                    <div className="text-[10px] text-[#8E9299]">Generate a shareable room code</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#4A4A4F] group-hover:text-[#3E94FF] transform transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="flex justify-center gap-8 text-[#4A4A4F]">
              <Smartphone className="w-6 h-6 hover:text-[#8E9299] transition-colors cursor-pointer" />
              <Layers className="w-6 h-6 hover:text-[#8E9299] transition-colors cursor-pointer" />
              <Files className="w-6 h-6 hover:text-[#8E9299] transition-colors cursor-pointer" />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- MAIN APP VIEW (JOINED) ---

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden bg-[#0A0A0B]">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-24 bg-[#121214] border-b md:border-b-0 md:border-r border-[#1E1E21] p-4 flex md:flex-col items-center justify-between z-20">
        <div className="flex md:flex-col items-center gap-8">
          <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div className="flex md:flex-col items-center gap-6 text-[#4A4A4F]">
             <Files className="w-6 h-6 text-[#3E94FF] cursor-pointer" />
             <History className="w-6 h-6 hover:text-[#8E9299] cursor-pointer" />
             <Settings className="w-6 h-6 hover:text-[#8E9299] cursor-pointer" />
          </div>
        </div>
        <div className="flex items-center gap-4 md:flex-col">
          <div className="w-10 h-10 rounded-full border border-[#2A2A2E] bg-[#1E1E21] flex items-center justify-center text-[10px] font-mono">
            JS
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Header */}
        <header className="h-20 border-b border-[#1E1E21] px-8 flex items-center justify-between bg-[#0A0A0B]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[#8E9299]">Room:</span>
            <span className="text-sm font-mono font-bold text-[#F9F9F9] bg-[#1A1A1D] border border-[#242429] px-3 py-1 rounded-lg">
              {roomCode}
            </span>
            <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)] ml-2" />
          </div>

          <div className="flex items-center gap-4">
             <button 
              onClick={() => setJoinedRoom(false)}
              className="text-[#8E9299] hover:text-[#F9F9F9] p-2 hover:bg-[#1E1E21] rounded-lg transition-all"
             >
               <X className="w-5 h-5" />
             </button>
          </div>
        </header>

        {/* Messaging Interface */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto space-y-6 pr-2 mb-6"
            >
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-20 h-20 border-2 border-dashed border-[#1E1E21] rounded-full flex items-center justify-center mb-4">
                    <Zap className="w-8 h-8" />
                  </div>
                  <p className="text-sm">No items shared yet</p>
                  <p className="text-[10px] uppercase tracking-widest mt-1">Ready for transfer</p>
                </div>
              )}
              
              <AnimatePresence mode="popLayout">
                {messages.map((msg) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, x: msg.senderName === 'You' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-2 max-w-[85%]",
                      msg.senderName === 'You' ? "ml-auto items-end" : "mr-auto items-start"
                    )}
                  >
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#4A4A4F] uppercase tracking-widest">
                       {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>

                    <div className={cn(
                      "p-4 rounded-2xl border text-sm relative group",
                      msg.senderName === 'You' 
                        ? "bg-[#1E1E21] border-[#2A2A2E] rounded-tr-none text-[#F9F9F9]" 
                        : "bg-[#121214] border-[#1E1E21] rounded-tl-none text-[#F9F9F9]"
                    )}>
                      {msg.type === 'text' ? (
                        <div className="flex gap-4 items-start">
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                          <button 
                            onClick={() => copyToClipboard(msg.message)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded text-[#8E9299] transition-all"
                          >
                            <Clipboard className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-4 min-w-[200px]">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                            msg.fileType?.includes('image') ? "bg-purple-500/10 text-purple-400" : "bg-[#3E94FF]/10 text-[#3E94FF]"
                          )}>
                            {msg.fileType?.includes('image') ? <ImageIcon className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="font-semibold text-sm truncate">{msg.fileName}</div>
                            <div className="text-[10px] text-[#8E9299] uppercase tracking-widest">
                              {msg.fileSize ? (msg.fileSize / 1024).toFixed(1) + ' KB' : 'Unknown size'}
                            </div>
                          </div>
                          <button className="p-2 hover:bg-white/5 rounded-lg text-[#8E9299]">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Input Controls */}
            <div className="mt-auto">
              <div className="glass-card p-2 flex flex-col gap-2">
                <div className="flex items-end gap-2 p-2">
                  <div className="flex flex-col flex-1 gap-4">
                    <textarea 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Paste text or type here..."
                      className="bg-transparent border-none focus:ring-0 text-sm resize-none h-12 py-2 placeholder-[#4A4A4F] overflow-y-auto"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendText();
                        }
                      }}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer p-3 text-[#8E9299] hover:text-[#3E94FF] hover:bg-[#1E1E21] rounded-xl transition-all">
                      <Files className="w-5 h-5" />
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={handleFileUpload}
                      />
                    </label>
                    <button 
                      onClick={handleSendText}
                      disabled={!inputText.trim()}
                      className="bg-[#3E94FF] hover:bg-[#57A1FF] disabled:bg-[#1E1E21] disabled:text-[#4A4A4F] text-white p-3 rounded-xl transition-all"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 px-4 py-2 border-t border-[#1E1E21] text-[10px] text-[#4A4A4F] font-bold uppercase tracking-widest">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> P2P Ready
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full" /> No Encryption Enabled
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Panel (Desktop Only) */}
          <div className="hidden lg:flex w-72 border-l border-[#1E1E21] p-6 flex-col gap-8 bg-[#0A0A0B]/30">
            <div className="space-y-4">
               <h3 className="text-[10px] font-bold text-[#4A4A4F] uppercase tracking-widest">Session QR</h3>
               <div className="p-4 bg-white rounded-2xl flex items-center justify-center">
                 <QRCodeSVG 
                    value={`${window.location.origin}/?room=${roomCode}`} 
                    size={180} 
                    fgColor="#000000"
                    bgColor="#FFFFFF"
                 />
               </div>
               <p className="text-[10px] text-[#8E9299] text-center italic">Scan to join from mobile</p>
            </div>

            <div className="space-y-4">
               <h3 className="text-[10px] font-bold text-[#4A4A4F] uppercase tracking-widest leading-none">Session Status</h3>
               <div className="space-y-3">
                 <div className="flex justify-between items-center py-2 border-b border-[#1E1E21]">
                    <span className="text-xs text-[#8E9299]">Active Peers</span>
                    <span className="text-xs font-mono font-bold">2</span>
                 </div>
                 <div className="flex justify-between items-center py-2 border-b border-[#1E1E21]">
                    <span className="text-xs text-[#8E9299]">Data Exchanged</span>
                    <span className="text-xs font-mono font-bold">0.0 MB</span>
                 </div>
                 <div className="flex justify-between items-center py-2">
                    <span className="text-xs text-[#8E9299]">Uptime</span>
                    <span className="text-xs font-mono font-bold">04:12</span>
                 </div>
               </div>
            </div>

            <div className="mt-auto">
               <div className="p-4 rounded-xl bg-[#3E94FF]/10 border border-[#3E94FF]/20">
                  <div className="flex items-center gap-3 mb-2">
                    <Zap className="w-4 h-4 text-[#3E94FF]" />
                    <span className="text-xs font-bold text-[#3E94FF]">Flash Cloud</span>
                  </div>
                  <p className="text-[10px] text-[#A0A0A5]">Upgrade for permanent rooms and 2GB transfers.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
