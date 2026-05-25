import { useState, FormEvent } from "react";
import { Plus, User, Calendar, Mail, Phone, Heart, Cross, CircleCheck } from "lucide-react";
import { Member } from "../types";

interface RegisterFormProps {
  onRegisterSuccess: (newMember: Member) => void;
  onCancel?: () => void;
}

const AVATAR_POOL = ["👨", "👩", "👦", "👧", "👴", "👵", "👶", "🧑‍💼", "🧑‍🏫", "🧑‍🎤", "🕊️", "⛪", "🌟", "📖", "🍷", "🍞"];

export function RegisterForm({ onRegisterSuccess, onCancel }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [ministry, setMinistry] = useState<Member['ministry']>("Miembros");
  const [avatarEmoji, setAvatarEmoji] = useState("👤");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [prayerRequest, setPrayerRequest] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ministries: Member['ministry'][] = [
    "Pastores",
    "Alabanza",
    "Jóvenes",
    "Servidores",
    "Niños",
    "Intercesión",
    "Miembros"
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !birthdate || !ministry) {
      setError("Por favor completa los campos obligatorios (*).");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/members", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          birthdate,
          ministry,
          avatarEmoji,
          email,
          phone,
          prayerRequest,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo registrar el cumpleaños.");
      }

      const freshMember = await response.json();
      onRegisterSuccess(freshMember);
    } catch (err: any) {
      console.error(err);
      setError("Error al guardar en el libro de cumpleaños de la iglesia. Reintenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-xl max-w-xl mx-auto flex flex-col gap-5 animate-fade-in"
      id="register-member-form"
    >
      <div>
        <h3 className="font-bold text-gray-900 text-xl flex items-center gap-2">
          <Cross className="h-5 w-5 text-blue-600" />
          Registrar Feliz Cumpleaños
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Inscribe a un hermano en el registro para que todos recuerden celebrar su vida y recibir bendiciones.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 text-center">
          {error}
        </div>
      )}

      {/* Name Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
          Nombre Completo <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Hermano Juan Pérez"
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
            id="input-member-name"
          />
        </div>
      </div>

      {/* Row: Birthdate & Ministry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Date of Birth */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
            Fecha de Nacimiento <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="date"
              required
              value={birthdate}
              onChange={(e) => setBirthdate(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
              id="input-member-birthdate"
            />
          </div>
        </div>

        {/* Ministry / Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
            Ministerio o Servicio <span className="text-red-500">*</span>
          </label>
          <select
            value={ministry}
            onChange={(e) => setMinistry(e.target.value as any)}
            className="w-full px-3 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
            id="input-member-ministry"
          >
            {ministries.map((min) => (
              <option key={min} value={min}>
                {min}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Select Person Avatar Emoji */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
          Elige tu Avatar Emoji ({avatarEmoji})
        </label>
        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-150 rounded-xl" id="avatar-emoji-pool">
          {AVATAR_POOL.map((emo) => (
            <button
              key={emo}
              type="button"
              onClick={() => setAvatarEmoji(emo)}
              className={`w-9 h-9 flex items-center justify-center text-xl rounded-lg transition-all cursor-pointer ${
                avatarEmoji === emo 
                  ? "bg-blue-600 text-white shadow-md scale-110" 
                  : "bg-white hover:bg-gray-200 border border-gray-150"
              }`}
              id={`avatar-option-${emo}`}
            >
              {emo}
            </button>
          ))}
        </div>
      </div>

      {/* Row: Contact Coordinates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
            <Mail className="h-3 w-3" /> Correo Electrónico
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ejemplo@correo.com"
            className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
            id="input-member-email"
          />
        </div>

        {/* WhatsApp/Phone link */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
            <Phone className="h-3 w-3" /> Teléfono / WhatsApp
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+52 55 ..."
            className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800"
            id="input-member-phone"
          />
        </div>
      </div>

      {/* Prayer Request / Sensation */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
          <Heart className="h-3.5 w-3.5 text-rose-500" /> Petición de Oración de Cumpleaños
        </label>
        <textarea
          value={prayerRequest}
          onChange={(e) => setPrayerRequest(e.target.value)}
          rows={3}
          placeholder="¿Qué te gustaría que la congregación ore o pida para ti en este nuevo año de vida? (Ej. Por salud familiar, dirección ministerial...)"
          className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl outline-hidden text-sm transition-all text-gray-800 resize-none leading-relaxed"
          id="input-member-prayer"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-sm rounded-xl transition-colors cursor-pointer border border-gray-200"
            id="cancel-register-btn"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
          id="submit-register-btn"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Registrando...</span>
            </div>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Inscribir Cumpleaños</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
