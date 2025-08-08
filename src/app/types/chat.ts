// Extract all interface definitions from ChatInterface.tsx
export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string;
  role: 'admin' | 'agent' | 'member';
}

export interface Attachment {
  id: number;
  type: 'image' | 'video' | 'pdf';
  url: string;
  thumbnail_url?: string;
  filename: string;
  size: number;
}

export interface Message {
  id: number;
  sender_id: string;
  message: string;
  type: 'text' | 'image' | 'video' | 'pdf';
  created_at: string;
  attachments: Attachment[];
}

export interface Room {
  id: number;
  name: string;
  type: 'single' | 'group';
  image_url: string;
  created_at: string;
}

export interface ChatRoom {
  room: Room;
  participants: User[];
  messages: Message[];
}