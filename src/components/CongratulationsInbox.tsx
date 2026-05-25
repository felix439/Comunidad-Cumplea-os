import { useState, FormEvent } from "react";
import { Send, UserPlus, FileText, Heart, Clock } from "lucide-react";
import { Member, Congratulation } from "../types";

interface CongratulationsInboxProps {
  member: Member;
  onPostSuccess: (updatedCongratulations: Congratulation[]) => void;
}

export function CongratulationsInbox({ member, onPostSuccess }: CongratulationsInboxProps) {
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!author || !message) {
      setError("Por favor escribe tu nombre y el mensaje de felicitación.");
      return;
    }

    setPosting(true);
    setError(null);

    try {
      const response = await fetch(`/api/members/${member.id}/congratulate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          author,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo publicar la felicitación.");
      }

      const newGreeting = await response.json();
      onPostSuccess([newGreeting, ...member.congratulations]);
      setAuthor("");
      setMessage("");
    } catch (err: any) {
      console.error(err);
      setError("No se pudo agregar el mensaje. Reintente.");
    } finally {
      setPosting(false);
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Hace poco";
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col gap-6" id="congratulations-guestbook">
      {/* Label/Header */}
      <div>
        <h4 className="font-bold text-gray-800 text-lg flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-500 fill-rose-50" />
          Muro de Felicitaciones ({member.congratulations.length})
        </h4>
        <p className="text-xs text-gray-500 mt-1">
          Deja un mensaje de ánimo, cariño o versículo a {member.name} por su cumpleaños. Espacio comunitario.
        </p>
      </div>

      {/* Writing Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 bg-gray-50 border border-gray-150 rounded-xl" id="guest-greeting-form">
        {error && (
          <p className="text-xs text-red-600 font-medium text-center">{error}</p>
        )}
        <div className="grid grid-cols-1 gap-2">
          {/* Your Name */}
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Tu Nombre (ej. Hno. Pedro)"
            className="w-full px-3 py-2 bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg outline-hidden text-sm text-gray-800 font-medium"
            id="greeting-author-input"
          />

          {/* Your Celebration message */}
          <textarea
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            placeholder="Mensaje: ¡Deseándote abundantes bendiciones!..."
            className="w-full px-3 py-2 bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg outline-hidden text-sm text-gray-800 resize-none leading-relaxed"
            id="greeting-message-input"
          />
        </div>

        <button
          type="submit"
          disabled={posting}
          className="self-end py-2 px-4 bg-gray-900 hover:bg-black text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
          id="send-greeting-btn"
        >
          {posting ? "Publicando..." : (
            <>
              <Send className="h-3 w-3" />
              <span>Enviar Bendición</span>
            </>
          )}
        </button>
      </form>

      {/* List of Messages */}
      <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1" id="greetings-list">
        {member.congratulations.length === 0 ? (
          <div className="text-center py-6 border-2 border-dashed border-gray-150 rounded-xl text-gray-400 text-sm">
            <p className="font-medium">No hay mensajes todavía.</p>
            <p className="text-xs mt-0.5">¡Sé el primero en bendecir con tus palabras!</p>
          </div>
        ) : (
          member.congratulations.map((greet, index) => (
            <div 
              key={greet.id} 
              className="bg-white p-3 rounded-xl border border-gray-100 flex flex-col gap-1.5 shadow-xs"
              id={`greeting-item-${index}`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900 text-sm flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  {greet.author}
                </span>
                <span className="text-[10px] text-gray-400 flex items-center gap-0.5 font-mono">
                  <Clock className="h-2.5 w-2.5" />
                  {formatDate(greet.createdAt)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed italic text-justify pl-3 border-l-2 border-blue-100">
                "{greet.message}"
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
