export interface Conversation {
  id: number;
  userName: string;
  userAvatar: string;
  route: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline: boolean;
}