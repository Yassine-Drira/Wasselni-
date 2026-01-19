import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval, switchMap } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class MessagesService {
  private api = 'http://localhost:3000/messages'; // change to your backend URL

  constructor(private http: HttpClient) {}

  /** =====================
   *  SEND MESSAGE
   *  ===================== */
  sendMessage(sender_id: number, receiver_id: number, content: string): Observable<any> {
    return this.http.post(`${this.api}`, {
      sender_id,
      receiver_id,
      content
    });
  }

  /** =====================
   *  FETCH ALL MESSAGES BETWEEN TWO USERS
   *  ===================== */
  getConversationMessages(user1_id: number, user2_id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/${user1_id}/${user2_id}`);
  }

  /** =====================
   *  FETCH LATEST MESSAGES (pagination)
   *  ===================== */
  getLatestMessages(
    user1_id: number,
    user2_id: number,
    limit: number = 10,
    offset: number = 0
  ): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.api}/latest/${user1_id}/${user2_id}?limit=${limit}&offset=${offset}`
    );
  }

  /** =====================
   *  MARK AS READ
   *  ===================== */
  markAsRead(message_id: number): Observable<any> {
    return this.http.put(`${this.api}/read/${message_id}`, {});
  }

  pollMessages(user1: number, user2: number, limit = 10) {
  return interval(5000).pipe(
    switchMap(() =>
      this.getLatestMessages(user1, user2, limit, 0)
    )
  );
}
}
