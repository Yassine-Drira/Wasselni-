import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversationService, Conversation } from '../../core/services/conversation-service';
import { MessagesService} from '../../core/services/messages-service';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';
import { Subscription } from 'rxjs';

interface Message {
  id: number;
  text: string;
  timestamp: Date;
  isSent: boolean;
}

@Component({
  selector: 'app-messaging',
  templateUrl: './messaging.html',
  styleUrls: ['./messaging.css'],
  imports: [CommonModule, FormsModule, NavbarComponent]
})
export class MessagingComponent implements OnInit, OnDestroy {
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: Message[] = [];
  newMessage: string = '';
  searchQuery: string = '';
  isMobileView: boolean = false;
  showSidebar: boolean = true;

  private pollSub: Subscription | null = null;

  constructor(
    private conversationService: ConversationService,
    private messagesService: MessagesService
  ) {}

  ngOnInit(): void {
    this.loadConversations();
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  ngOnDestroy(): void {
    if (this.pollSub) this.pollSub.unsubscribe();
  }

  checkScreenSize(): void {
    this.isMobileView = window.innerWidth <= 768;
    if (!this.isMobileView) this.showSidebar = true;
  }

  getCurrentUserId(): number | null {
    const user = localStorage.getItem('user');
    if (!user) return null;
    try {
      return JSON.parse(user).id;
    } catch {
      return null;
    }
  }

  loadConversations(): void {
    const userId = this.getCurrentUserId();
    if (userId === null) return;

    this.conversationService.getUserConversations(userId).subscribe({
      next: (data) => {
        this.conversations = data.map(conv => ({
          ...conv,
          userName: conv.other_user_name,
          userAvatar: conv.other_user_profile_picture
            ? `${conv.other_user_profile_picture}`
            : 'assets/default-avatar.png',
          lastMessageTime: this.formatRelativeTime(conv.last_message_at),
          unreadCount: 0, // handle later with backend
          
        }));
      },
      error: (err) => console.error('Failed to load conversations', err)
    });
  }

selectConversation(conversation: Conversation): void {
  this.selectedConversation = conversation;
  conversation.unreadCount = 0;

  const currentUserId = this.getCurrentUserId();
  if (!currentUserId) return;

  const receiverId = conversation.other_user_id;

  // Unsubscribe previous poll if any
  if (this.pollSub) {
    this.pollSub.unsubscribe();
    this.pollSub = null;
  }

  // Initial load of messages
  this.messagesService.getConversationMessages(currentUserId, receiverId).subscribe({
    next: (msgs) => {
      this.messages = msgs.map(m => ({
        id: m.id,
        text: m.content,
        timestamp: new Date(m.created_at),
        isSent: m.sender_id === currentUserId
      }));
    },
    error: (err) => console.error('Failed to load messages', err)
  });

  // Start polling every 5s
  this.pollSub = this.messagesService.pollMessages(currentUserId, receiverId)
    .subscribe(newMsgs => {
      newMsgs.forEach(msg => {
        if (!this.messages.find(m => m.id === msg.id)) {
          this.messages.push({
            id: msg.id,
            text: msg.content,
            timestamp: new Date(msg.created_at),
            isSent: msg.sender_id === currentUserId
          });
        }
      });
    });

  if (this.isMobileView) this.showSidebar = false;
}


  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedConversation) return;

    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) return;

    const receiverId = this.selectedConversation.other_user_id;

    console.log('Sending message to', receiverId, ':', this.newMessage , 'from', currentUserId);

    this.messagesService.sendMessage(currentUserId, receiverId, this.newMessage).subscribe({
      next: (msg) => {
        this.messages.push({
          id: msg.id,
          text: msg.content,
          timestamp: new Date(msg.created_at),
          isSent: true
        });

        // Update last message in conversation
       
        this.newMessage = '';

        // Scroll to bottom
        setTimeout(() => {
          const container = document.querySelector('.messages-container');
          if (container) container.scrollTop = container.scrollHeight;
        }, 50);
      },
      error: (err) => console.error('Failed to send message', err)
    });
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  formatRelativeTime(dateStr: string): string {
    const date = new Date(dateStr);
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }

  get filteredConversations(): Conversation[] {
    if (!this.searchQuery.trim()) return this.conversations;
    const query = this.searchQuery.toLowerCase();
    return this.conversations.filter(conv =>
      conv.other_user_name.toLowerCase().includes(query) ||
      (conv.last_message && conv.last_message.toLowerCase().includes(query)
    ));
  }

  backToConversations(): void {
    this.showSidebar = true;
    if (this.isMobileView) this.selectedConversation = null;
  }
}
