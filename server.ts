import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to persist church members list
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "members.json");

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to get raw clock date to match "today's birthdays"
const getTodayDateString = () => {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${month}-${day}`;
};

// Default seed data for church members. Pre-populate to make the app complete and beautiful.
// Some birthdays are set to today dynamically so they have active celebrations straight away.
const getInitialMembers = () => {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  
  // Custom helper to set birthday today (UTC) formatted as YYYY-MM-DD
  const formatBirthdate = (month: number, day: number, offsetYear = 30) => {
    const yr = currentYear - offsetYear;
    return `${yr}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const todayMonth = now.getUTCMonth() + 1;
  const todayDay = now.getUTCDate();
  
  // Yesterday and Tomorrow dates
  const yesterday = new Date(now);
  yesterday.setUTCDate(now.getUTCDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(now.getUTCDate() + 1);

  return [
    {
      id: "mem-1",
      name: "Pastor Daniel Mendoza",
      birthdate: formatBirthdate(9, 15, 45),
      ministry: "Pastores",
      avatarEmoji: "👴",
      email: "pastor.daniel@comunidadesperanza.org",
      phone: "+52 55 1234 5678",
      prayerRequest: "Sabiduría y dirección espiritual para guiar a la congregación este año.",
      congratulations: [
        { id: "c-1", author: "Hna. Ester Beltrán", message: "¡Feliz cumpleaños Pastor! Su vida es de gran testimonio para todos nosotros.", createdAt: "2026-05-24T18:30:00Z" }
      ]
    },
    {
      id: "mem-2",
      name: "Hna. Ester Beltrán",
      // Set to TODAY so the user immediately sees a live birthday celebrant!
      birthdate: formatBirthdate(todayMonth, todayDay, 52),
      ministry: "Intercesión",
      avatarEmoji: "👵",
      email: "ester.beltran@gmail.com",
      phone: "+34 612 345 678",
      prayerRequest: "Salud para seguir sirviendo fielmente en el ministerio de oración intercesora.",
      congratulations: []
    },
    {
      id: "mem-3",
      name: "Mateo González",
      // Set to TOMORROW so the user sees upcoming birthdays
      birthdate: formatBirthdate(tomorrow.getUTCMonth() + 1, tomorrow.getUTCDate(), 21),
      ministry: "Jóvenes",
      avatarEmoji: "👦",
      email: "mateo.gonzalez@hotmail.com",
      phone: "+54 9 11 5555 4321",
      prayerRequest: "Dirección en mis estudios universitarios y fuerza espiritual para el liderazgo de jóvenes.",
      congratulations: []
    },
    {
      id: "mem-4",
      name: "Sofía Ruiz",
      birthdate: formatBirthdate(3, 10, 28),
      ministry: "Alabanza",
      avatarEmoji: "👩",
      email: "sofia.ruiz.alabanza@comunidadesperanza.org",
      phone: "+57 321 987 6543",
      prayerRequest: "Inspiración divina para componer nuevos cánticos de adoración para la iglesia.",
      congratulations: [
        { id: "c-2", author: "Pastor Daniel", message: "Sofía, gracias por tu entrega en cada servicio de adoración. Dios te bendiga mucho.", createdAt: "2026-03-10T11:20:00Z" }
      ]
    },
    {
      id: "mem-5",
      name: "Hno. Lucas Ortega",
      birthdate: formatBirthdate(1, 5, 38),
      ministry: "Servidores",
      avatarEmoji: "👨",
      email: "lucas.ortega.servicios@outlook.com",
      phone: "+56 9 8765 4321",
      prayerRequest: "Provisión de trabajo y estabilidad familiar.",
      congratulations: []
    },
    {
      id: "mem-6",
      name: "María Elena Paz",
      birthdate: formatBirthdate(7, 12, 60),
      ministry: "Miembros",
      avatarEmoji: "👩",
      email: "maria.elena.paz@gmail.com",
      phone: "+52 81 2233 4455",
      prayerRequest: "Paz espiritual y salud de mis seres queridos.",
      congratulations: []
    },
    {
      id: "mem-7",
      name: "Samuel Rojas",
      // Also TODAY (child birthday) so there are multiple kinds of today matches!
      birthdate: formatBirthdate(todayMonth, todayDay, 10),
      ministry: "Niños",
      avatarEmoji: "👦",
      email: "padres.samuel@gmail.com",
      phone: "+52 55 9876 5432",
      prayerRequest: "Crecimiento espiritual y obediencia.",
      congratulations: []
    }
  ];
};

// Initialize file if not exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(getInitialMembers(), null, 2), "utf-8");
}

// Read members function
const readMembers = () => {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading members, returning default seed", error);
    return getInitialMembers();
  }
};

// Write members function
const writeMembers = (members: any[]) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(members, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving members to disk", error);
  }
};

// API route: Get all members
app.get("/api/members", (req, res) => {
  const members = readMembers();
  res.json(members);
});

// API route: Create/Register member
app.post("/api/members", (req, res) => {
  const { name, birthdate, ministry, avatarEmoji, email, phone, prayerRequest } = req.body;
  if (!name || !birthdate || !ministry) {
    return res.status(400).json({ error: "El nombre, la fecha de nacimiento y el ministerio son requeridos." });
  }

  const members = readMembers();
  const newMember = {
    id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    birthdate,
    ministry,
    avatarEmoji: avatarEmoji || "👤",
    email: email || "",
    phone: phone || "",
    prayerRequest: prayerRequest || "",
    congratulations: []
  };

  members.push(newMember);
  writeMembers(members);
  res.status(201).json(newMember);
});

// API route: Left congratulation message in inbox
app.post("/api/members/:id/congratulate", (req, res) => {
  const { id } = req.params;
  const { author, message } = req.body;
  
  if (!author || !message) {
    return res.status(400).json({ error: "Autor y mensaje son obligatorios." });
  }

  const members = readMembers();
  const mIndex = members.findIndex((m: any) => m.id === id);
  if (mIndex === -1) {
    return res.status(404).json({ error: "Miembro no encontrado." });
  }

  const newCongratulation = {
    id: `c-${Date.now()}`,
    author,
    message,
    createdAt: new Date().toISOString()
  };

  members[mIndex].congratulations.unshift(newCongratulation);
  writeMembers(members);
  res.json(newCongratulation);
});

// Initialize Gemini SDK with lazy loading
let aiClient: GoogleGenAI | null = null;
const getGeminiClient = () => {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Falling back to local template blessings.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
};

// Local templates bank (dynamic Spanish blessing fallback so it never fails even if API key is not present)
const getFallbackBlessing = (name: string, ministry: string, theme: string, tone: string) => {
  const verses: Record<string, string> = {
    'Sabiduría': 'Santiago 1:5 - "Si alguno de vosotros tiene falta de sabiduría, pídala a Dios, el cual da a todos abundantemente y sin reproche, y le será dada."',
    'Esperanza': 'Jeremías 29:11 - "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis."',
    'Fortaleza': 'Isaías 40:29 - "Él da esfuerzo al cansado, y multiplica las fuerzas al que no tiene ningunas."',
    'Gratitud': '1 Tesalonicenses 5:18 - "Dad gracias en todo, porque esta es la voluntad de Dios para con vosotros en Cristo Jesús."',
    'Amor': '1 Corintios 16:14 - "Todas vuestras cosas sean hechas con amor."',
    'Salud': '3 Juan 1:2 - "Amado, yo deseo que tú seas prosperado en todas las cosas, y que tengas salud, así como prospera tu alma."'
  };

  const verse = verses[theme] || 'Salmos 20:4 - "Te dé conforme al deseo de tu corazón, y cumpla todo tu consejo."';
  
  return {
    bibleVerse: verse,
    message: `¡Feliz cumpleaños, amado hermano ${name}! En este día tan especial en el que celebramos tu vida, queremos honrar también tu valioso servicio en el ministerio de ${ministry}. El Señor te ha llamado a brillar en Su santuario y es de profunda bendición tenerte con nosotros. Recordando el tema de la ${theme}, te animas a seguir adelante con la mirada puesta en Su altar. ¡Disfruta tu día en el amor de Dios!`,
    prayer: `Amado Dios celestial, hoy levantamos una oración por nuestro hermano ${name}. Te damos gracias por su vida, por su salud y por el corazón dadivoso con el que sirve en ${ministry}. Te pedimos que derrames sobre él una unción fresca de tu Espíritu, abundante ${theme} y protección santa. Suple cada una de sus necesidades conforme a tus riquezas en gloria. En el dulce nombre de Jesús, Amén.`
  };
};

// API route: Generate personalized pastoral birthday blessing using Gemini AI
app.post("/api/blessings", async (req, res) => {
  const { memberName, ministry, theme, tone } = req.body;
  
  if (!memberName || !ministry || !theme || !tone) {
    return res.status(400).json({ error: "Faltan datos obligatorios para generar la bendición pastoral." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // If Gemini key is missing, safely send highly elegant local mock pastoral response
    console.log(`Using fallback blessing for ${memberName} (${theme})`);
    const fallback = getFallbackBlessing(memberName, ministry, theme, tone);
    return res.json(fallback);
  }

  try {
    const prompt = `Genera una bendición pastoral de cumpleaños inspiradora en español para un miembro de la iglesia llamado "${memberName}" que pertenece al ministerio o servicio de "${ministry}".
    El tema espiritual seleccionado es: "${theme}". El tono requerido debe ser: "${tone}".
    
    Genera EXACTAMENTE 3 secciones:
    1. Un versículo bíblico relevante al tema espiritual, citando libro, capítulo, versículo y el texto completo en español (ej. Salmos 20:4 - "Te dé conforme al deseo de tu corazón...").
    2. Un mensaje pastoral de cumpleaños profundo, de unos 3-4 párrafos cálidos que celebre su vida y alabe su rol ministerial en "${ministry}" conectándolo con el tema "${theme}".
    3. Una oración de bendición y salud, escrita de manera poética pero sincera, para que la congregación o el pastor puedan proclamarla sobre su vida hoy.
    
    Por favor devuelve el resultado estrictamente en formato JSON utilizando el esquema requerido.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bibleVerse: {
              type: Type.STRING,
              description: "Un versículo bíblico adecuado al tema en español (" + theme + ")."
            },
            message: {
              type: Type.STRING,
              description: "Mensaje pastoral cálido y profundo de felicitación."
            },
            prayer: {
              type: Type.STRING,
              description: "Una oración de cobertura espiritual y bendición pastoral para el nuevo año de vida del miembro."
            }
          },
          required: ["bibleVerse", "message", "prayer"]
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text.trim());
      res.json(data);
    } else {
      throw new Error("No text response from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini blessing generation failed, falling back to local template", err);
    const fallback = getFallbackBlessing(memberName, ministry, theme, tone);
    res.json(fallback);
  }
});

// Configure Vite integration or production static serving
const startServer = async () => {
  // If in development, mount Vite's dev server middleware
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // If in production, serve built files static folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Church Birthday App backend server listening on http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error("Failed to start server", err);
});
