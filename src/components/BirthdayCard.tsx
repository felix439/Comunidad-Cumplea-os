import { useState, useRef } from "react";
import { Copy, Check, ChevronDown, Share2, Printer, Download, Sparkles } from "lucide-react";
import { GeneratedBlessing, Member } from "../types";
import { motion } from "motion/react";

interface BirthdayCardProps {
  member: Member;
  blessing: GeneratedBlessing;
  onClose?: () => void;
}

type CardTheme = 'royal-gold' | 'emerald-rose' | 'warm-sunset' | 'celestial';

export function BirthdayCard({ member, blessing, onClose }: BirthdayCardProps) {
  const [theme, setTheme] = useState<CardTheme>("royal-gold");
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const themeClasses: Record<CardTheme, { bg: string, text: string, accent: string, border: string, badge: string }> = {
    'royal-gold': {
      bg: 'bg-slate-900 border-amber-500/30 text-slate-100',
      text: 'text-amber-100/90',
      accent: 'text-amber-400 font-serif',
      border: 'border-amber-400/40',
      badge: 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
    },
    'emerald-rose': {
      bg: 'bg-emerald-950 border-rose-400/30 text-emerald-50',
      text: 'text-rose-100/90',
      accent: 'text-rose-300 font-serif',
      border: 'border-rose-300/40',
      badge: 'bg-rose-400/10 text-rose-300 border border-rose-400/20'
    },
    'warm-sunset': {
      bg: 'bg-gradient-to-br from-orange-950 via-amber-900 to-red-950 border-orange-400/30 text-orange-50',
      text: 'text-orange-100/90',
      accent: 'text-orange-300 font-serif',
      border: 'border-orange-300/40',
      badge: 'bg-orange-400/10 text-orange-300 border border-orange-400/20'
    },
    'celestial': {
      bg: 'bg-indigo-950 border-cyan-400/30 text-indigo-50',
      text: 'text-cyan-100/90',
      accent: 'text-cyan-300 font-serif',
      border: 'border-cyan-300/40',
      badge: 'bg-cyan-400/10 text-cyan-300 border border-cyan-400/20'
    }
  };

  const activeTheme = themeClasses[theme];

  const handleCopy = async () => {
    const textToCopy = `🌟 ¡Felicidades, ${member.name}! 🌟\n\n📖 Versículo Bíblico para tu nuevo año:\n${blessing.bibleVerse}\n\n🕊️ Mensaje Pastoral:\n${blessing.message}\n\n🙏 Oración de Bendición:\n${blessing.prayer}\n\nCon amor, tu familia de la Iglesia. ¡Dios te bendiga grandemente! ❤️`;
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("No se pudo copiar el texto", err);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `🌟 *¡Feliz Cumpleaños, ${member.name}!* 🌟\n\n📖 *Cita Bíblica:*\n_${blessing.bibleVerse}_\n\n🕊️ *Mensaje Pastoral:*\n${blessing.message}\n\n🙏 *Oración de Bendición:*\n${blessing.prayer}\n\nCon todo el aprecio de tu Iglesia. ¡Dios te bendiga grandemente! 💖`;
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-white border border-gray-100 p-6 sm:p-8 animate-fade-in" id="birthday-card-container">
      {/* Theme Selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-gray-100">
        <div>
          <h3 className="font-semibold text-gray-800 text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Tarjeta de Bendición
          </h3>
          <p className="text-sm text-gray-500">Elige un estilo visual para personalizar la tarjeta</p>
        </div>
        <div className="flex gap-2">
          {(Object.keys(themeClasses) as CardTheme[]).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                t === 'royal-gold' ? 'bg-slate-900 border-amber-400' :
                t === 'emerald-rose' ? 'bg-emerald-950 border-rose-300' :
                t === 'warm-sunset' ? 'bg-orange-900 border-orange-400' :
                'bg-indigo-950 border-cyan-300'
              } ${theme === t ? 'scale-125 ring-2 ring-blue-500 ring-offset-2' : 'hover:scale-110'}`}
              title={t.replace('-', ' ').toUpperCase()}
              id={`theme-btn-${t}`}
            />
          ))}
        </div>
      </div>

      {/* The Printable/Viewable Birthday Canvas Card */}
      <div 
        ref={cardRef}
        className={`relative p-8 sm:p-12 rounded-2xl border transition-all duration-300 overflow-hidden shadow-lg ${activeTheme.bg}`}
        id="pastoral-birthday-card"
      >
        {/* Elegant Background watermarks/elements */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-56 h-56 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative flex flex-col gap-6 items-center text-center">
          {/* Tag indicating target member */}
          <span className={`px-3 py-1 text-xs uppercase font-semibold tracking-widest rounded-full ${activeTheme.badge}`}>
            Ministerio de {member.ministry}
          </span>

          {/* Title Header */}
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold tracking-tight">
              ¡Feliz Cumpleaños!
            </h2>
            <p className={`text-lg font-medium opacity-90 ${activeTheme.text}`}>
              {member.name}
            </p>
          </div>

          {/* Divider with cross/star */}
          <div className="flex items-center gap-4 w-full">
            <div className={`flex-grow h-[1px] ${theme === 'royal-gold' ? 'bg-gradient-to-r from-transparent to-amber-500/40' : 'bg-gradient-to-r from-transparent to-white/20'}`} />
            <span className="text-lg opacity-80">🕊️</span>
            <div className={`flex-grow h-[1px] ${theme === 'royal-gold' ? 'bg-gradient-to-l from-transparent to-amber-500/40' : 'bg-gradient-to-l from-transparent to-white/20'}`} />
          </div>

          {/* Scripture Verse Card */}
          <div className="w-full bg-black/10 backdrop-blur-xs p-5 sm:p-6 rounded-xl border border-white/5 flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest opacity-60 font-medium">Cita Bíblica para Tu Año</p>
            <p className={`text-lg sm:text-xl font-serif italic font-medium leading-relaxed ${activeTheme.accent}`}>
              {blessing.bibleVerse}
            </p>
          </div>

          {/* Pastoral Message */}
          <div className="flex flex-col gap-2 w-full text-left">
            <p className="text-xs uppercase tracking-widest opacity-60 font-medium text-center">Mensaje de Bendición</p>
            <div className="space-y-3 font-sans text-sm sm:text-base leading-relaxed opacity-95 text-justify">
              {blessing.message.split('\n\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="w-full border-t border-white/5 my-2" />

          {/* Special Prayer */}
          <div className="flex flex-col gap-2 w-full text-center">
            <p className="text-xs uppercase tracking-widest opacity-60 font-medium">Oración de Cobertura</p>
            <p className="font-serif text-base sm:text-lg italic leading-relaxed text-amber-200/90 max-w-xl mx-auto">
              "{blessing.prayer}"
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center gap-1 opacity-40 text-[10px] tracking-wider font-mono">
            <span>PASTORAL AI BLESSING ENGINE</span>
            <span>IGLESIA COMUNIDAD DE ESPERANZA</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
        <button
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-gray-50 hover:bg-gray-150 active:bg-gray-200 text-gray-700 font-medium text-sm rounded-xl transition-colors cursor-pointer border border-gray-200"
          id="copy-card-text-btn"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-600">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copiar Texto</span>
            </>
          )}
        </button>

        <button
          onClick={handleShareWhatsApp}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium text-sm rounded-xl transition-colors cursor-pointer border border-emerald-200"
          id="whatsapp-share-btn"
        >
          <Share2 className="h-4 w-4" />
          <span>WhatsApp</span>
        </button>

        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-sm rounded-xl transition-colors cursor-pointer border border-blue-200"
          id="print-card-btn"
        >
          <Printer className="h-4 w-4" />
          <span>Imprimir</span>
        </button>

        {onClose && (
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-gray-900 hover:bg-black text-white font-medium text-sm rounded-xl transition-colors cursor-pointer col-span-2 sm:col-span-1"
            id="close-card-btn"
          >
            <span>Cerrar</span>
          </button>
        )}
      </div>
    </div>
  );
}
