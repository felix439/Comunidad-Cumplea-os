export interface Member {
  id: string;
  name: string;
  birthdate: string; // YYYY-MM-DD
  ministry: 'Pastores' | 'Alabanza' | 'Jóvenes'| 'Servidores' | 'Niños' | 'Intercesión' | 'Miembros';
  avatarEmoji: string;
  email: string;
  phone: string;
  prayerRequest?: string;
  congratulations: Congratulation[];
}

export interface Congratulation {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface BlessingRequest {
  memberName: string;
  ministry: string;
  theme: 'Sabiduría' | 'Esperanza' | 'Fortaleza' | 'Gratitud' | 'Amor' | 'Salud';
  tone: 'Cálido y Pastoral' | 'Alegre e Inspirador' | 'Corto y Solemne';
}

export interface GeneratedBlessing {
  bibleVerse: string;
  message: string;
  prayer: string;
}
