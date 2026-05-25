import { useState } from "react";
import { Sparkles, Heart, Star, BookOpen, Coffee, Sun, ChevronRight } from "lucide-react";
import { Member, GeneratedBlessing } from "../types";
import { motion } from "motion/react";

interface BlessingGeneratorProps {
  member: Member;
  onBlessingGenerated: (blessing: GeneratedBlessing) => void;
  onCancel?: () => void;
}

export function BlessingGenerator({ member, onBlessingGenerated, onCancel }: BlessingGeneratorProps) {
  const [theme, setTheme] = useState<'Sabiduría' | 'Esperanza' | 'Fortaleza' | 'Gratitud' | 'Amor' | 'Salud'>("Gratitud");
  const [tone, setTone] = useState<'Cálido y Pastoral' | 'Alegre e Inspirador' | 'Corto y Solemne'>("Cálido y Pastoral");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const themes = [
    { value: 'Gratitud', label: 'Gratitud', icon: Sun, desc: 'Agradecimiento por las bendiciones transcurridas', color: 'text-amber-500 bg-amber-50' },
    { value: 'Sabiduría', label: 'Sabiduría', icon: BookOpen, desc: 'Discernimiento y guía espiritual para el futuro', color: 'text-blue-500 bg-blue-50' },
    { value: 'Esperanza', label: 'Esperanza', icon: Star, desc: 'Ánimo para conquistar nuevos retos en fe', color: 'text-purple-500 bg-purple-50' },
    { value: 'Fortaleza', label: 'Fortaleza', icon: Coffee, desc: 'Sostén divino para mantenerse firme y perseverante', color: 'text-orange-500 bg-orange-50' },
    { value: 'Amor', label: 'Amor', icon: Heart, desc: 'Consuelo y tierno afecto en la familia de la fe', color: 'text-rose-500 bg-rose-50' },
    { value: 'Salud', label: 'Salud y Vigor', icon: Sparkles, desc: 'Protección corporal, larga vida y vitalidad', color: 'text-emerald-500 bg-emerald-50' },
  ];

  const tones = [
    { value: 'Cálido y Pastoral', label: 'Pastoral', desc: 'Como un tierno consejo de padre o consejero espiritual' },
    { value: 'Alegre e Inspirador', label: 'Inspirador', desc: 'Lleno de energía y motivación triunfante en Cristo' },
    { value: 'Corto y Solemne', label: 'Solemne', desc: 'Breve, bíblico y de profunda reverencia al altar' },
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/blessings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          memberName: member.name,
          ministry: member.ministry,
          theme,
          tone,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo conectar con el servidor de bendiciones.");
      }

      const data = await response.json();
      onBlessingGenerated(data);
    } catch (err: any) {
      console.error(err);
      setError("Error al inspirar la bendición. Por favor, asegúrate de que el servidor esté activo e inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-xl max-w-xl mx-auto flex flex-col gap-6 animate-fade-in" id="blessing-generator-container">
      {/* Target Member Header */}
      <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-150">
        <div className="text-3xl p-2 bg-white rounded-lg shadow-sm border border-gray-100">{member.avatarEmoji}</div>
        <div>
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest">Generando bendición para</p>
          <h3 className="font-bold text-gray-900 text-lg leading-tight">{member.name}</h3>
          <p className="text-xs text-gray-500">Ministerio: <span className="font-medium text-gray-700">{member.ministry}</span></p>
        </div>
      </div>

      {/* Select Spiritual Theme */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1">
          <span>1. Tema Bíblico Principal</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="theme-selector-grid">
          {themes.map((t) => {
            const IconComponent = t.icon;
            const isSelected = theme === t.value;
            return (
              <button
                key={t.value}
                onClick={() => setTheme(t.value as any)}
                className={`flex items-start gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-100"
                    : "border-gray-150 hover:border-gray-300 hover:bg-gray-50"
                }`}
                id={`selector-${t.value}`}
              >
                <div className={`p-2 rounded-lg mt-0.5 ${t.color}`}>
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 leading-tight">{t.label}</h4>
                  <p className="text-xs text-gray-500 leading-tight mt-1">{t.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Select Pastoral Tone */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-bold text-gray-800 uppercase tracking-wider">
          2. Enfoque y Tono Pastoral
        </label>
        <div className="flex flex-col gap-2" id="tone-selector">
          {tones.map((ton) => {
            const isSelected = tone === ton.value;
            return (
              <button
                key={ton.value}
                onClick={() => setTone(ton.value as any)}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 px-4 rounded-xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/40 font-medium"
                    : "border-gray-150 hover:border-gray-200 hover:bg-gray-50/50"
                }`}
                id={`tone-${ton.value.replace(/\s+/g, '-')}`}
              >
                <span className="text-sm font-semibold text-gray-900">{ton.label}</span>
                <span className="text-xs text-gray-500 sm:text-right mt-1 sm:mt-0">{ton.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-100 flex items-center justify-center text-center">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-sm rounded-xl transition-colors cursor-pointer border border-gray-200"
            id="cancel-blessing-btn"
          >
            Cancelar
          </button>
        )}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
          id="generate-blessing-btn"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Inspirando bendición...</span>
            </div>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Generar Bendición con IA</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
