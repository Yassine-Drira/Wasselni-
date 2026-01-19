import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Conversation {
  unreadCount: number;
  id: number;
  user1_id: number;
  user2_id: number;
  last_message: string | null;
  last_message_at: string;
  last_message_sender: number | null;
  userAvatar?: string;
  userName: string;
  // other user info
  other_user_id: number;
  other_user_name: string;
  other_user_profile_picture: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ConversationService {

  private readonly API_URL = 'http://localhost:3000/conversations'; 
  // change base URL if needed

  constructor(private http: HttpClient) {}

  /**
   * Get all conversations for a user
   * GET /conversations/:user_id
   */
  getUserConversations(userId: number): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.API_URL}/${userId}`);
  }

  /**
   * Create or get existing conversation
   * POST /conversations
   */
  addConversation(user1_id: number, user2_id: number): Observable<Conversation> {
    return this.http.post<Conversation>(this.API_URL, {
      user1_id,
      user2_id
    });
  }
}
