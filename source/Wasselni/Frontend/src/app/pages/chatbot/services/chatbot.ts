// src/app/pages/chatbot/services/chatbot.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
export interface ChatMessage {
  id?: string;
  text: string;
  user: 'bot' | 'user' | 'system';
  timestamp?: string;
  loading?: boolean; // for typing/loading state
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private isOpen = false;

  openChatbot() {
    this.isOpen = true;
  }

  closeChatbot() {
    this.isOpen = false;
  }

  getChatbotState() {
    return this.isOpen;
  }
  constructor(private http: HttpClient) {}
  private messages$ = new BehaviorSubject<ChatMessage[]>([
    { id: 'welcome', text: 'Bonjour — comment puis-je vous aider pour un trajet ?', user: 'bot', timestamp: new Date().toISOString() }
  ]);

  getMessages(): Observable<ChatMessage[]> {
    return this.messages$.asObservable();
  }

  pushMessage(msg: ChatMessage) {
    const arr = [...this.messages$.value, msg];
    this.messages$.next(arr);
  }

  replaceMessage(id: string | undefined, patch: Partial<ChatMessage>) {
    const arr = this.messages$.value.map(m => m.id === id ? { ...m, ...patch } : m);
    this.messages$.next(arr);
  }

  clear() {
    this.messages$.next([]);
  }

  // ---------- Backend integration helpers (documented) ----------
  /**
   * sendToBackend:
   * - Implement this to call your backend or AI API (POST /api/chat/send)
   * - The function below is a placeholder showing the expected contract.
   *
   * This placeholder keeps existing behaviour (typing placeholder -> replace).
   */
  /*async sendToBackend(userMessage: string, userId?: string) {
    const fakeId = Math.random().toString(36).slice(2, 9);
    // push a bot "typing" placeholder
    this.pushMessage({ id: fakeId, text: '', user: 'bot', loading: true, timestamp: new Date().toISOString() });

    // simulate latency
    await new Promise(res => setTimeout(res, 700 + Math.random() * 700));
    try{
    // generate a deterministic simple reply (replace in production)
    let reply = "Je suis là pour t'aider. Tu peux chercher un trajet, proposer un trajet ou consulter tes trajets.";
    const lower = userMessage.toLowerCase();
    if (lower.includes('find') || lower.includes('chercher') || lower.includes('trouver')) {
      reply = 'Super, où pars-tu et où veux-tu aller ?';
    } else if (lower.includes('offer') || lower.includes('proposer') || lower.includes('offrir')) {
      reply = 'Merci ! Indique ton itinéraire et l’heure de départ, s’il te plaît.';
    } else if ((lower.includes('trip') || lower.includes('trajet') || lower.includes('mes')) && lower.includes('trajets')) {
      reply = 'Voici tes prochains trajets : 2 covoiturages cette semaine.';
    }
  }
  catch(error){
    console.error('Error in sendToBackend:', error);
  }

   
  }*/
 async sendToBackend(userMessage: string, userId?: string) {
  const fakeId = Math.random().toString(36).slice(2, 9);

  // 1) placeholder "bot typing"
  this.pushMessage({
    id: fakeId,
    text: '',
    user: 'bot',
    loading: true,
    timestamp: new Date().toISOString()
  });

  // small simulated latency (optional)
  await new Promise(res => setTimeout(res, 700 + Math.random() * 700));

  try {
    // 2) call backend (expects { reply: string })
    const resp = await firstValueFrom(
      this.http.post<{ reply: { response: string; queryType: string; timestamp: string }}>('http://localhost:3000/chatbot/api/chat', {
        message: userMessage,
        userId: userId ?? null
      })
    );
    console.log('Backend response:', resp);
    // 3) use backend reply if present, otherwise fallback to local simple logic
      let reply = resp?.reply?.response ?? '';


    if (!reply) {
      const lower = userMessage.toLowerCase();
      if (lower.includes('find') || lower.includes('chercher') || lower.includes('trouver')) {
        reply = 'Super, où pars-tu et où veux-tu aller ?';
      } else if (lower.includes('offer') || lower.includes('proposer') || lower.includes('offrir')) {
        reply = 'Merci ! Indique ton itinéraire et l’heure de départ, s’il te plaît.';
      } else if ((lower.includes('trip') || lower.includes('trajet') || lower.includes('mes')) && lower.includes('trajets')) {
        reply = 'Voici tes prochains trajets : 2 covoiturages cette semaine.';
      } else {
        reply = "Je suis là pour t'aider. Tu peux chercher un trajet, proposer un trajet ou consulter tes trajets.";
      }
    }

    // 4) replace typing placeholder with real text
    this.replaceMessage(fakeId, { loading: false, text: reply });

    return { id: fakeId, text: reply };

  } catch (error) {
    console.error('Error in sendToBackend:', error);

    // on erreur, remplacer le placeholder par un message d'erreur utile
    const fallback = 'Désolé, le serveur ne répond pas pour le moment.';
    this.replaceMessage(fakeId, { loading: false, text: fallback });

    return { id: fakeId, text: fallback };
  }
}

}
