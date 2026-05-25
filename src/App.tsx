import { useState, useEffect } from "react";
import { 
  Cross, Calendar, Gift, Heart, Plus, Search, Sparkles, Bell, 
  BellOff, UserCheck, HelpCircle, GraduationCap, Compass, HelpCircle as HelpIcon,
  Cake, Check, RefreshCw, Send, Phone, MessageSquare, User, Filter, AlertCircle, X
} from "lucide-react";
import { Member, GeneratedBlessing } from "./types";
import { BirthdayCard } from "./components/BirthdayCard";
import { BlessingGenerator } from "./components/BlessingGenerator";
import { RegisterForm } from "./components/RegisterForm";
import { CongratulationsInbox } from "./components/CongratulationsInbox";
import { ChurchLogo } from "./components/ChurchLogo";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";

export default function App() {
  // State
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Interactive UI Selectors
  const [searchQuery, setSearchQuery] = useState("");
  const [ministryFilter, setMinistryFilter] = useState<string>("Todos");
  const [monthFilter, setMonthFilter] = useState<string>("Todos");
  
  // Modals & Panels
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [activeBlessing, setActiveBlessing] = useState<GeneratedBlessing | null>(null);
  const [showBlessingGenerator, setShowBlessingGenerator] = useState(false);
  
  // User Profile Identification & Birthday triggers
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [simulatedToday, setSimulatedToday] = useState<string>(""); // Format: "MM-DD" or empty for real date
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<string>("default");

  const [notificationToast, setNotificationToast] = useState<{title: string, message: string} | null>(null);

  // Month labels in Spanish
  const MONTHS_SPANISH = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  // Load members initially
  useEffect(() => {
    fetchMembers();
    // Record baseline notification permission
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/members");
      if (!response.ok) {
        throw new Error("No se pudo obtener la base de datos de cumpleaños.");
      }
      const data = await response.json();
      setMembers(data);
    } catch (err: any) {
      console.error(err);
      setError("No se pudo conectar con el servidor de la iglesia. Reintentando...");
    } finally {
      setLoading(false);
    }
  };

  // Check if a member celebrated their birthday today (with simulator override)
  const isBirthdayToday = (birthdateStr: string) => {
    if (!birthdateStr) return false;
    const parts = birthdateStr.split("-"); // "YYYY-MM-DD" -> [YYYY, MM, DD]
    if (parts.length < 3) return false;
    
    const birthMonth = parts[1];
    const birthDay = parts[2];

    if (simulatedToday) {
      // Simulator active
      const [simMonth, simDay] = simulatedToday.split("-");
      return birthMonth === simMonth && birthDay === simDay;
    }

    // Real Date standard check
    const today = new Date();
    const currentMonth = String(today.getUTCMonth() + 1).padStart(2, "0");
    const currentDay = String(today.getUTCDate()).padStart(2, "0");

    return birthMonth === currentMonth && birthDay === currentDay;
  };

  // Format date readable in Spanish - e.g. "25 de Mayo"
  const formatBirthdateToSpanish = (birthdateStr: string) => {
    const parts = birthdateStr.split("-");
    if (parts.length < 3) return "";
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} de ${MONTHS_SPANISH[monthIndex]}`;
  };

  // Convert birthdate into Month number for filtering (1-12)
  const getBirthMonthNumber = (birthdateStr: string) => {
    const parts = birthdateStr.split("-");
    return parts.length >= 2 ? parseInt(parts[1], 10) : 0;
  };

  // Calculate age complete
  const calculateAge = (birthdateStr: string) => {
    const parts = birthdateStr.split("-");
    if (parts.length < 3) return 0;
    const birthYear = parseInt(parts[0], 10);
    const birthMonth = parseInt(parts[1], 10) - 1;
    const birthDay = parseInt(parts[2], 10);

    const today = new Date();
    let age = today.getFullYear() - birthYear;
    const m = today.getMonth() - birthMonth;
    if (m < 0 || (m === 0 && today.getDate() < birthDay)) {
      age--;
    }
    return age;
  };

  // Calculate remaining days for the next birthday party
  const calculateDaysUntilBirthday = (birthdateStr: string) => {
    const parts = birthdateStr.split("-");
    if (parts.length < 3) return 365;
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const today = new Date();
    const nextBirthday = new Date(today.getFullYear(), month, day);

    // If birthday already passed this year, look at next year
    if (today > nextBirthday && today.getDate() !== day && today.getMonth() !== month) {
      nextBirthday.setFullYear(today.getFullYear() + 1);
    }

    const differenceInTime = nextBirthday.getTime() - today.getTime();
    return Math.ceil(differenceInTime / (1000 * 3600 * 24));
  };

  // Today's celebrants
  const todayCelebrants = members.filter((m) => isBirthdayToday(m.birthdate));

  // Request browser notification permissions
  const handleRequestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      showTemporaryToast("Navegador limitado", "Este navegador no soporta notificaciones de escritorio.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === "granted") {
        confetti({ particleCount: 50, spread: 60 });
        showTemporaryToast("¡Suscrito con éxito! 🔔", "Recibirás una alerta cada vez que un miembro de la iglesia cumpla años.");
        // Test notification immediately to demonstrate
        new Notification("Comunidad Cumpleaños", {
          body: "¡Gracias por activar las notificaciones de la Iglesia Comunidad de Esperanza!",
          icon: "/favicon.ico"
        });
      }
    } catch (err) {
      console.error("Error al suscribirse a notificaciones", err);
    }
  };

  const showTemporaryToast = (title: string, message: string) => {
    setNotificationToast({ title, message });
    setTimeout(() => {
      setNotificationToast(null);
    }, 5000);
  };

  // Trigger browser push alerts for today's celebrants automatically
  useEffect(() => {
    if (todayCelebrants.length > 0 && notificationPermission === "granted") {
      todayCelebrants.forEach((c) => {
        try {
          new Notification("🎉 ¡Cumpleaños de la Iglesia!", {
            body: `Hoy celebramos la vida de ${c.name} (${c.ministry}). ¡Envíale una bendición o escribe en su muro de felicitaciones!`,
            tag: `birthday-${c.id}`
          });
        } catch (e) {
          console.error(e);
        }
      });
    }
  }, [members, simulatedToday, notificationPermission]);

  // Handle successful registration of someone
  const handleRegisterSuccess = (newMember: Member) => {
    setMembers((prev) => [...prev, newMember]);
    setShowRegisterForm(false);
    confetti({ particleCount: 150, spread: 100 });
    showTemporaryToast("Miembro Registrado 🎉", `${newMember.name} ha sido guardado con éxito.`);
    
    // Automatically open the newborn child/person
    setSelectedMember(newMember);
  };

  // Handle addition of a guestbook congratulation card
  const handleCongratulationAdd = (updatedInbox: any[]) => {
    if (!selectedMember) return;
    const updated = members.map((m) => {
      if (m.id === selectedMember.id) {
        return { ...m, congratulations: updatedInbox };
      }
      return m;
    });
    setMembers(updated);
    setSelectedMember({ ...selectedMember, congratulations: updatedInbox });
    confetti({ particleCount: 30, spread: 40 });
  };

  // Fire birthday celebration confetti streams
  const triggerCelebrationConfetti = () => {
    const end = Date.now() + 3 * 1000;
    const colors = ["#ffd700", "#ff69b4", "#00ffff", "#3b82f6", "#10b981"];

    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  // Identify as a specific member to check if it's their birthday!
  const handleSelectSelfAndCheck = (member: Member) => {
    setCurrentUser(member);
    if (isBirthdayToday(member.birthdate)) {
      triggerCelebrationConfetti();
      showTemporaryToast(`¡FELIZ CUMPLEAÑOS! 🎂`, `Qué gran bendición hermano ${member.name}. Hoy es tu día especial y el Señor tiene una palabra de vida para ti.`);
    } else {
      showTemporaryToast(`Sesión Iniciada 👤`, `Te has identificado como ${member.name}. En el día de tu cumpleaños recibirás una tremenda fiesta.`);
    }
  };

  // Generate birthday blessing using Gemini for dynamic celebrant
  const handleGeneratedBlessingSuccess = (blessing: GeneratedBlessing) => {
    setActiveBlessing(blessing);
    setShowBlessingGenerator(false);
    triggerCelebrationConfetti();
  };

  // Filtered member collection
  const filteredMembers = members.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.ministry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMinistry = ministryFilter === "Todos" || m.ministry === ministryFilter;
    
    let matchesMonth = true;
    if (monthFilter !== "Todos") {
      const monthNum = parseInt(monthFilter, 10);
      matchesMonth = getBirthMonthNumber(m.birthdate) === monthNum;
    }

    return matchesSearch && matchesMinistry && matchesMonth;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 antialiased relative">
      
      {/* Dynamic Browser/Toast Notification Message popup */}
      <AnimatePresence>
        {notificationToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 right-5 left-5 sm:left-auto sm:w-96 z-50 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-xl flex items-start gap-3 text-white cursor-pointer"
            onClick={() => setNotificationToast(null)}
          >
            <div className="bg-blue-500/10 text-blue-400 p-2 rounded-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex-grow">
              <h4 className="font-bold text-sm">{notificationToast.title}</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{notificationToast.message}</p>
            </div>
            <button className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Beautiful Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* logo & brand section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1">
            <ChurchLogo variant="full" textColor="dark" className="scale-90 origin-left" />
            <div className="hidden lg:block h-8 w-px bg-gray-200 mx-2" id="header-divider" />
            <div className="pl-1 sm:pl-0 sm:pt-1">
              <span className="bg-[#008cd3]/10 text-[#008cd3] text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider block sm:inline-block">
                Comunidad Cumpleaños 🎂
              </span>
            </div>
          </div>

          {/* Settings & User Identity Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Simulation button */}
            <button
              onClick={() => setIsSimulatorOpen(!isSimulatorOpen)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-orange-50 hover:bg-orange-100 flex items-center gap-1.5 text-orange-700 transition-all border border-orange-200 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Simulador {simulatedToday && `[${simulatedToday}]`}</span>
            </button>

            {/* Notification Subscription Trigger */}
            {notificationPermission !== "granted" ? (
              <button
                onClick={handleRequestNotificationPermission}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-50 hover:bg-blue-100 flex items-center gap-1.5 text-blue-700 transition-all border border-blue-200 cursor-pointer"
                title="Activar alertas nativas en tu computadora/teléfono"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>Suscribir Alertas</span>
              </button>
            ) : (
              <div className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                <span>Notificaciones Activas</span>
              </div>
            )}

            {/* User identification indicator */}
            <div className="relative">
              {currentUser ? (
                <div className="flex items-center gap-2 bg-slate-900 text-white px-3.5 py-2.5 rounded-xl text-xs border border-slate-800">
                  <span className="text-sm">{currentUser.avatarEmoji}</span>
                  <div className="text-left">
                    <p className="font-bold leading-tight">{currentUser.name}</p>
                    <p className="opacity-60 text-[10px]">Identificado</p>
                  </div>
                  <button 
                    onClick={() => setCurrentUser(null)}
                    className="ml-1 text-slate-400 hover:text-white"
                    title="Cerrar identificación"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="bg-gray-100 border border-gray-150 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 text-gray-500">
                  <User className="h-3.5 w-3.5" />
                  <span>¿Es tu cumpleaños hoy?</span>
                  <select
                    onChange={(e) => {
                      const matched = members.find(m => m.id === e.target.value);
                      if (matched) handleSelectSelfAndCheck(matched);
                    }}
                    value=""
                    className="bg-transparent border-0 outline-hidden text-xs font-bold text-blue-600 focus:ring-0 px-0 cursor-pointer font-sans"
                  >
                    <option value="" disabled>Identifícate</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* Birthday Day Simulator Settings Overlay Panel */}
      {isSimulatorOpen && (
        <div className="bg-orange-50 border-b border-orange-200 p-4">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h4 className="font-bold text-orange-800 text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                Laboratorio de Simulación de Fechas
              </h4>
              <p className="text-xs text-orange-700 mt-0.5">
                ¿Quieres probar cómo reacciona la app el día de tu cumpleaños? Cambia la fecha simulada hoy para activar notificaciones de cumpleaños. El día real de hoy es **25 de Mayo (05-25)**.
              </p>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <select
                value={simulatedToday}
                onChange={(e) => {
                  setSimulatedToday(e.target.value);
                  showTemporaryToast("Fecha Simulada Cambiada 📆", e.target.value ? `Se ha reajustado el día del reloj parroquial al mes/día: ${e.target.value}` : "Reloj reajustado a la hora real");
                }}
                className="bg-white border border-orange-300 rounded-xl px-3 py-1.5 text-xs text-orange-950 font-semibold focus:ring-1 focus:ring-orange-500 font-mono"
              >
                <option value="">Fecha Real (25 de Mayo)</option>
                <option value="05-25">Miércoles 25 de Mayo (Hna. Ester / Samuel hoy)</option>
                <option value="05-26">Jueves 26 de Mayo (Santiago / Mateo mañana)</option>
                <option value="09-15">15 de Septiembre (Pastor Daniel)</option>
                <option value="03-10">10 de Marzo (Sofía Ruiz)</option>
              </select>
              <button 
                onClick={() => setSimulatedToday("")}
                className="py-1.5 px-3 bg-white text-orange-800 border border-orange-200 hover:bg-orange-100 rounded-xl text-xs font-semibold"
              >
                Resetear Fecha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        
        {/* HERO CORNER: Check if identified user is having a birthday today */}
        {currentUser && isBirthdayToday(currentUser.birthdate) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-slate-900 via-[#008cd3]/80 to-slate-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6"
            id="identified-celebrate-hero"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="relative text-center md:text-left flex flex-col gap-3">
              <span className="self-center md:self-start bg-amber-400 text-slate-950 px-3.5 py-1 text-xs uppercase font-extrabold tracking-widest rounded-full flex items-center gap-1 shadow-sm">
                <Gift className="h-3 w-3" /> ¡CELEBRACIÓN DEL DÍA!
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-200">
                ¡Feliz Cumpleaños, {currentUser.name}!
              </h2>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed max-w-xl text-justify">
                Toda la congregación de Comunidad de Esperanza celebra tu vida en Cristo este día. Eres parte valiosa de nuestra familia. Que disfrutes de esta bendición única generada para tu vida hoy.
              </p>
              {currentUser.prayerRequest && (
                <p className="text-xs bg-slate-950/40 p-3 rounded-xl border border-white/5 italic text-slate-300">
                  🙏 <span className="font-bold">Tu Petición:</span> "{currentUser.prayerRequest}"
                </p>
              )}
            </div>

            <div className="relative flex flex-col gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  setSelectedMember(currentUser);
                  setShowBlessingGenerator(true);
                  setActiveBlessing(null);
                }}
                className="w-full md:w-auto py-3.5 px-6 bg-amber-400 hover:bg-amber-300 text-slate-900 hover:scale-105 active:scale-95 text-sm font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10"
                id="my-own-blessing-btn"
              >
                <Sparkles className="h-5 w-5 fill-slate-950" />
                <span>Recibir Mi Bendición IA</span>
              </button>
              <button
                onClick={triggerCelebrationConfetti}
                className="w-full md:w-auto py-2.5 px-6 bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-semibold rounded-2xl transition-all"
              >
                Lanzar Confeti 🎉
              </button>
            </div>
          </motion.div>
        )}

        {/* TOP STATUS GRID: Celeb cards & quick summary */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="summary-section">
          
          {/* Birthdays TODAY Panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-150 shadow-xs flex flex-col gap-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-900 text-base sm:text-lg flex items-center gap-2">
                <Cake className="h-5 w-5 text-blue-600" />
                Celebraciones de Hoy ({todayCelebrants.length})
              </h3>
              <div className="flex items-center gap-1 text-xs text-gray-500 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Reloj: {simulatedToday ? `${formatBirthdateToSpanish(`2026-${simulatedToday}`)} (Simulado)` : "Día Actual"}</span>
              </div>
            </div>

            {todayCelebrants.length === 0 ? (
              <div className="text-center py-10 text-gray-400 flex flex-col items-center justify-center gap-2.5">
                <span className="text-3xl">🕊️</span>
                <div>
                  <p className="font-semibold text-sm text-gray-700">Hoy no hay cumpleaños registrados.</p>
                  <p className="text-xs text-gray-500 mt-0.5 max-w-xs">Introduce el Simulador arriba para probar o registra un nuevo miembro con la fecha de hoy para testear.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {todayCelebrants.map((celeb) => (
                  <div 
                    key={celeb.id} 
                    className="p-4 bg-gradient-to-tr from-blue-50/50 to-indigo-50/20 border border-blue-100 rounded-xl relative overflow-hidden flex flex-col justify-between gap-4 shadow-xs hover:shadow-xs transition-shadow"
                    id={`celeb-card-${celeb.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-3xl p-2 bg-white rounded-lg shadow-sm border border-blue-50">{celeb.avatarEmoji}</div>
                      <div>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full uppercase tracking-wider">
                          {celeb.ministry}
                        </span>
                        <h4 className="font-bold text-gray-900 text-base mt-1 leading-tight">{celeb.name}</h4>
                        <p className="text-xs text-gray-500 font-mono mt-0.5">Cumple {calculateAge(celeb.birthdate)} años</p>
                      </div>
                    </div>

                    {celeb.prayerRequest && (
                      <p className="text-xs bg-white/70 p-2.5 rounded-lg border border-blue-50/60 text-slate-600 line-clamp-2 italic" title={celeb.prayerRequest}>
                        🙏 "{celeb.prayerRequest}"
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedMember(celeb);
                          setShowBlessingGenerator(true);
                          setActiveBlessing(null);
                        }}
                        className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold leading-none cursor-pointer flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                        id={`generate-blessing-celeb-${celeb.id}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Bendecir IA</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedMember(celeb);
                          setActiveBlessing(null);
                          setShowBlessingGenerator(false);
                        }}
                        className="py-2 px-3 bg-white hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-bold border border-gray-200 cursor-pointer flex items-center justify-center gap-1"
                        id={`view-guestbook-celeb-${celeb.id}`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Felicitaciones ({celeb.congratulations.length})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats Panel */}
          <div className="bg-white rounded-2xl p-6 border border-gray-150 shadow-xs flex flex-col justify-between gap-5">
            <div>
              <h3 className="font-extrabold text-gray-900 text-base sm:text-lg pb-3 border-b border-gray-100 flex items-center gap-2">
                <Compass className="h-5 w-5 text-indigo-600" />
                Resumen de Altar
              </h3>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-150">
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Total Miembros</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1 font-mono">{members.length}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-150">
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Cumpleaños Mayo</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1 font-mono">
                    {members.filter((m) => getBirthMonthNumber(m.birthdate) === 5).length}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick church devotional quote */}
            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/60">
              <p className="text-xs uppercase tracking-widest text-indigo-600 font-bold">Inspiración del Altar</p>
              <p className="font-serif italic text-xs text-indigo-900 leading-relaxed mt-1">
                "Te daré fuerzas como las del búfalo; seré ungido con aceite fresco."
              </p>
              <p className="text-[10px] text-indigo-505 font-medium mt-1 text-right font-mono">Salmos 92:10</p>
            </div>

            <button
              onClick={() => {
                setShowRegisterForm(true);
                setSelectedMember(null);
                setActiveBlessing(null);
              }}
              className="w-full py-3 bg-slate-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 hover:scale-102"
              id="register-birthday-btn"
            >
              <Plus className="h-4 w-4" />
              <span>Inscribir Nuevo Cumpleaños</span>
            </button>
          </div>

        </section>

        {/* ACTIVE MODAL CONTAINER: Card or Generator or Register */}
        <AnimatePresence>
          {(showBlessingGenerator || activeBlessing || showRegisterForm || selectedMember) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 p-1 max-h-[90vh] overflow-y-auto"
              >
                
                {/* Modal Header with Close Button */}
                <div className="flex justify-end p-2 bg-gray-50/50 border-b border-gray-100">
                  <button 
                    onClick={() => {
                      setShowBlessingGenerator(false);
                      setActiveBlessing(null);
                      setShowRegisterForm(false);
                      setSelectedMember(null);
                    }}
                    className="p-1 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-900 cursor-pointer"
                    id="modal-master-close-btn"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="p-4 sm:p-6">
                  {/* Option 1: AI Blessing Postcard View */}
                  {activeBlessing && selectedMember && (
                    <BirthdayCard 
                      member={selectedMember} 
                      blessing={activeBlessing} 
                      onClose={() => {
                        setActiveBlessing(null);
                        setSelectedMember(null);
                      }} 
                    />
                  )}

                  {/* Option 2: Blessing Generator Selector Form */}
                  {showBlessingGenerator && selectedMember && !activeBlessing && (
                    <BlessingGenerator 
                      member={selectedMember} 
                      onBlessingGenerated={handleGeneratedBlessingSuccess}
                      onCancel={() => setShowBlessingGenerator(false)}
                    />
                  )}

                  {/* Option 3: Guest Member Profile detail Card & Congratulations Guestbook Inbox combined inside card! */}
                  {selectedMember && !showBlessingGenerator && !activeBlessing && (
                    <div className="flex flex-col gap-6" id="member-profile-detail">
                      <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-gray-100">
                        <div className="text-5xl p-4 bg-blue-50 rounded-2xl border border-blue-100 shadow-sm leading-none">
                          {selectedMember.avatarEmoji}
                        </div>
                        <div className="text-center sm:text-left flex-grow">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full uppercase tracking-wider">
                            Ministerio de {selectedMember.ministry}
                          </span>
                          <h3 className="font-extrabold text-2xl text-gray-900 mt-2 leading-tight">
                            {selectedMember.name}
                          </h3>
                          <p className="text-sm text-gray-500 font-mono mt-1 flex items-center justify-center sm:justify-start gap-1">
                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                            <span>{formatBirthdateToSpanish(selectedMember.birthdate)} (Cumple {calculateAge(selectedMember.birthdate)} años)</span>
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => setShowBlessingGenerator(true)}
                            className="py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                            id="detail-card-bless-ai"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Generar Bendición IA</span>
                          </button>
                          {selectedMember.phone && (
                            <a
                              href={`https://api.whatsapp.com/send?phone=${selectedMember.phone.replace(/\s+/g, '')}&text=${encodeURIComponent(`¡Hola ${selectedMember.name}! Deseándote un muy feliz cumpleaños. ¡Que el Señor te bendiga grandemente hoy en tu día! 🎉`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>WhatsApp Personal</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Prayer request detail if present */}
                      {selectedMember.prayerRequest && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-150">
                          <h4 className="font-bold text-amber-805 text-sm flex items-center gap-1.5 pb-1 border-b border-amber-200/50 mb-2">
                            🙏 Cama de Oración de Cumpleaños
                          </h4>
                          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed italic">
                            "{selectedMember.prayerRequest}"
                          </p>
                        </div>
                      )}

                      {/* Contributions Inbox Guestbook */}
                      <CongratulationsInbox 
                        member={selectedMember} 
                        onPostSuccess={handleCongratulationAdd} 
                      />
                    </div>
                  )}

                  {/* Option 4: Birthday Registration Form */}
                  {showRegisterForm && (
                    <RegisterForm 
                      onRegisterSuccess={handleRegisterSuccess} 
                      onCancel={() => setShowRegisterForm(false)} 
                    />
                  )}

                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FULL DIRECTORY TABLE: Filters, Search & grid cards */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150 shadow-xs flex flex-col gap-6" id="church-member-directory">
          
          {/* Section title & description */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-5 border-b border-gray-100">
            <div>
              <h2 className="font-extrabold text-blue-950 text-xl tracking-tight flex items-center gap-2">
                <Calendar className="h-5.5 w-5.5 text-blue-600" />
                Libro de Cumpleaños de la Iglesia
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Filtra y busca a tus hermanos para no perderte ninguna celebración
              </p>
            </div>
            <button
              onClick={() => {
                setShowRegisterForm(true);
                setSelectedMember(null);
                setActiveBlessing(null);
              }}
              className="py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm scale-102 hover:scale-105 active:scale-95 transition-all self-start sm:self-auto"
              id="directory-add-button"
            >
              <Plus className="h-4 w-4" />
              <span>Registrar Hermano</span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-center">
            {/* Search inputs */}
            <div className="relative flex-grow w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca por Nombre de Hermano o Ministerio..."
                className="w-full pl-11 pr-4 py-2 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
                id="search-input-field"
              />
            </div>

            {/* Selector Filters controls */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto" id="directory-filters-controls">
              
              {/* Ministry Filter selector dropdown */}
              <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs text-gray-700 flex-grow sm:flex-grow-0">
                <Filter className="h-3 w-3 text-gray-400" />
                <span className="font-semibold text-[10px] uppercase tracking-wider text-gray-500 mr-1">Min:</span>
                <select
                  value={ministryFilter}
                  onChange={(e) => setMinistryFilter(e.target.value)}
                  className="bg-transparent border-0 focus:ring-0 text-xs font-bold cursor-pointer"
                  id="ministry-filter-dropdown"
                >
                  <option value="Todos">Todos</option>
                  <option value="Pastores">Pastores</option>
                  <option value="Alabanza">Alabanza</option>
                  <option value="Jóvenes">Jóvenes</option>
                  <option value="Servidores">Servidores</option>
                  <option value="Niños">Niños</option>
                  <option value="Intercesión">Intercesión</option>
                  <option value="Miembros">Miembros</option>
                </select>
              </div>

              {/* Month Selector filter */}
              <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs text-gray-700 flex-grow sm:flex-grow-0">
                <Calendar className="h-3 w-3 text-gray-400" />
                <span className="font-semibold text-[10px] uppercase tracking-wider text-gray-500 mr-1">Mes:</span>
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="bg-transparent border-0 focus:ring-0 text-xs font-bold cursor-pointer"
                  id="month-filter-dropdown"
                >
                  <option value="Todos">Todos los Meses</option>
                  {MONTHS_SPANISH.map((m, idx) => (
                    <option key={m} value={String(idx + 1)}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Grid Layout listing cards */}
          {loading ? (
            <div className="text-center py-20 text-gray-400 flex flex-col items-center justify-center gap-3 font-medium">
              <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Consultando Libro Parroquial...</span>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500">
              <p className="font-bold text-gray-650 text-base">No se hallaron hermanos con estos filtros.</p>
              <p className="text-xs text-gray-400 mt-1">Prueba escribiendo otro término o agrega un nuevo hermano al Altar.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" id="members-cards-grid">
              {filteredMembers.map((member, idx) => {
                const remainsDays = calculateDaysUntilBirthday(member.birthdate);
                const isCelebToday = isBirthdayToday(member.birthdate);
                
                return (
                  <div
                    key={member.id}
                    onClick={() => {
                      setSelectedMember(member);
                      setShowBlessingGenerator(false);
                      setActiveBlessing(null);
                    }}
                    className={`bg-white border rounded-2xl p-4 cursor-pointer text-left transition-all hover:-translate-y-1 relative flex flex-col justify-between h-48 shadow-xs hover:shadow-md ${
                      isCelebToday
                        ? "border-amber-400/70 bg-gradient-to-tr from-amber-50/20 to-indigo-50/10 ring-2 ring-amber-400/20"
                        : "border-gray-150 hover:border-gray-300"
                    }`}
                    id={`member-item-${member.id}`}
                  >
                    {/* Ribbon or badge for today birthdays */}
                    {isCelebToday && (
                      <span className="absolute top-3 right-3 bg-amber-400 text-slate-905 text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase tracking-wider animate-bounce">
                        Hoy 🎉
                      </span>
                    )}

                    <div className="flex gap-3">
                      <div className="text-3xl p-2 bg-gray-50 rounded-xl border border-gray-150">{member.avatarEmoji}</div>
                      <div className="min-w-0 flex-grow">
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block truncate">
                          Min. {member.ministry}
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm sm:text-base tracking-tight leading-tight mt-0.5 truncate">
                          {member.name}
                        </h4>
                        <p className="text-xs text-gray-500 font-medium font-mono mt-1">
                          {formatBirthdateToSpanish(member.birthdate)}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-xs text-gray-500">
                      <div>
                        <span className="text-gray-900 font-bold font-mono">{calculateAge(member.birthdate)}</span> años
                      </div>
                      
                      {/* Days remaining badge styling */}
                      <div className="text-right">
                        {isCelebToday ? (
                          <span className="text-amber-600 font-bold">¡Hoy de Fiesta! 🎉</span>
                        ) : (
                          <span>Faltan <span className="text-blue-600 font-bold font-mono">{remainsDays}</span> días</span>
                        )}
                      </div>
                    </div>

                    {/* Footer indicators (Congratulations left, etc) */}
                    <div className="mt-2 text-[10px] text-gray-400 flex items-center gap-1">
                      <MessageSquare className="h-3 w-3 inline" />
                      <span>{member.congratulations.length} mensajes en muro</span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </section>

      </main>

      {/* Humble Footer with zero clutter */}
      <footer className="bg-slate-900 text-slate-400 py-6 mt-16 border-t border-slate-800 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-medium text-slate-300">© 2026 Iglesia Comunidad de Esperanza. Asamblea de Dios Río de Vida.</p>
          <p className="text-slate-500 font-mono text-[10px]">Desarrollado con fe y compromiso comunitario.</p>
        </div>
      </footer>

    </div>
  );
}
