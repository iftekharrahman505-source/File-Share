export interface Message {
  id: string;
  message: string;
  type: 'text' | 'file';
  senderName: string;
  timestamp: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
}

export const APP_THEME = {
  bg: 'bg-[#0A0A0B]',
  card: 'bg-[#121214]',
  accent: 'text-[#3E94FF]',
  accentBg: 'bg-[#3E94FF]',
  secondary: 'text-[#8E9299]',
  border: 'border-[#1E1E21]',
};
