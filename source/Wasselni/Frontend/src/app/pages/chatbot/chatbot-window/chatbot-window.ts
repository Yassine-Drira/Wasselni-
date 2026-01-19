// src/app/chatbot/chatbot-window.ts
import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, AfterViewChecked, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatMessage } from '../services/chatbot';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chatbot-window',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="wb-chat-window" role="dialog" aria-label="Wasselni chat" [attr.aria-hidden]="!visible" (click)="$event.stopPropagation()">
    <header class="wb-chat-header">
      <div class="wb-avatar" aria-hidden="true">
        <img class="wb-avatar-img" src="assets/icons/logo.png" alt="RideBot"/>
      </div>
      <div class="wb-header-info">
        <div class="wb-bot-name">RideBot</div>
      </div>
      <div class="wb-header-actions">
        <button class="wb-clear" (click)="clear()" title="Effacer">Effacer</button>
        <button class="wb-close" (click)="close()" aria-label="Close">✕</button>
      </div>
    </header>

    <section class="wb-messages" #messagesContainer tabindex="0" aria-live="polite">
      <div *ngFor="let m of messages" class="wb-msg" [ngClass]="{'wb-user': m.user === 'user', 'wb-bot': m.user === 'bot', 'wb-system': m.user === 'system'}">
        <div class="wb-msg-avatar" aria-hidden="true">
          <img *ngIf="m.user === 'bot'" class="wb-msg-avatar-img" src="assets/icons/logo.png" alt="bot"/>
          <svg *ngIf="m.user === 'user'" viewBox="0 0 24 24" class="wb-user-svg" aria-hidden="true"><path d="M12 12c2.5 0 4 1 4 3v1H8v-1c0-2 1.5-3 4-3z"></path></svg>
        </div>

        <div class="wb-msg-content" [class.loading]="m.loading">
          <div *ngIf="m.loading" class="wb-typing" aria-hidden="true">
            <span class="wb-dot-anim"></span><span class="wb-dot-anim" style="animation-delay:0.12s"></span><span class="wb-dot-anim" style="animation-delay:0.24s"></span>
          </div>
          <div *ngIf="!m.loading">{{ m.text }}</div>
        </div>
        <time class="wb-msg-time" *ngIf="m.timestamp">{{ m.timestamp | date:'shortTime' }}</time>
      </div>
    </section>

    <nav class="wb-quick-replies" *ngIf="quickReplies.length">
      <button *ngFor="let q of quickReplies" (click)="quick(q)" type="button" class="wb-quick">{{ q }}</button>
    </nav>

    <footer class="wb-input">
      <input #inputEl type="text" [(ngModel)]="draft" (keydown.enter)="send()" placeholder="Écris un message..." aria-label="Message"/>
      <button class="wb-send" (click)="send()" [disabled]="sending" aria-label="Send message">
        <svg viewBox="0 0 24 24" class="wb-send-svg" aria-hidden="true"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
      </button>
    </footer>
  </div>
  `,
  styles: [`
  :host { all: initial; }
  :host { --wb-bg: #ffffff; --wb-accent-1: #2E8BFF; --wb-accent-2: #0066FF; --wb-ink: #08304b; --wb-muted: #8b9bb3; --wb-radius: 16px; }

  .wb-chat-window {
    width: 420px;
    max-width: calc(100vw - 32px);
    height: 640px;
    background: var(--wb-bg);
    border-radius: var(--wb-radius);
    box-shadow: 0 30px 80px rgba(8, 22, 48, 0.28);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transform-origin: bottom right;
    animation: wb-pop 320ms cubic-bezier(.2,.9,.25,1);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
  }
  @keyframes wb-pop { from { transform: translateY(12px) scale(.98); opacity: 0 } to { transform: translateY(0) scale(1); opacity: 1 } }

  .wb-chat-header { display:flex; align-items:center; gap:12px; padding:12px 16px; border-bottom: 1px solid rgba(10,20,40,0.04); background: linear-gradient(90deg, rgba(46,139,255,0.06), rgba(0,102,255,0.02)); }
  .wb-avatar { width:48px; height:48px; border-radius:12px; background: linear-gradient(180deg,#f8fbff,#eef6ff); display:flex; align-items:center; justify-content:center; box-shadow: 0 6px 20px rgba(8,20,40,0.06); overflow:hidden; }
  .wb-avatar-img { width:48px; height:48px; object-fit:contain; display:block; }

  .wb-header-info { flex:1; min-width:0; }
  .wb-bot-name { font-weight:700; color: var(--wb-ink); font-size:16px; }
  /* removed .wb-bot-status */

  .wb-header-actions { display:flex; gap:8px; align-items:center; }
  .wb-close, .wb-clear { border:none; background:transparent; cursor:pointer; color:var(--wb-muted); padding:8px; border-radius:8px; font-weight:600; }
  .wb-close:hover, .wb-clear:hover { background: rgba(2,6,23,0.04); color:var(--wb-ink); }

  .wb-messages { flex:1; overflow:auto; padding:18px; display:flex; flex-direction:column; gap:12px; background: linear-gradient(180deg,#f8fbff00,#fbfdff); }
  .wb-msg { display:flex; gap:10px; align-items:flex-end; max-width:100%; }
  .wb-msg.wb-bot { align-self:flex-start; }
  .wb-msg.wb-user { align-self:flex-end; flex-direction:row-reverse; }
  .wb-msg-avatar { width:36px; height:36px; border-radius:999px; display:flex; align-items:center; justify-content:center; background:linear-gradient(180deg,#eef7ff,#f5fbff); color:var(--wb-ink); flex-shrink:0; overflow:hidden; }
  .wb-msg-avatar-img { width:32px; height:32px; object-fit:contain; display:block; }

  .wb-user-svg { width:20px; height:20px; fill:none; stroke:var(--wb-ink); stroke-width:1.1; }

  .wb-msg-content { max-width:74%; padding:12px 14px; border-radius:14px; font-size:14px; line-height:1.45; box-shadow: 0 6px 18px rgba(10,30,60,0.06); position:relative; background: #fff; color:var(--wb-ink); }
  .wb-msg.wb-user .wb-msg-content { background: linear-gradient(90deg,var(--wb-accent-1),var(--wb-accent-2)); color: #fff; box-shadow: 0 10px 30px rgba(12,30,60,0.12); }
  .wb-msg .wb-msg-time { font-size:11px; color:var(--wb-muted); margin-left:6px; align-self:flex-end; }

  .wb-msg-content.loading { min-width:72px; height:34px; display:flex; align-items:center; justify-content:center; background:linear-gradient(90deg,#fbfdff,#f3f8ff); }

  .wb-typing { display:flex; gap:6px; padding:6px 10px; }
  .wb-dot-anim { width:8px; height:8px; border-radius:50%; background:#9aa9c6; animation: wb-typing 1.2s infinite; }
  .wb-dot-anim:nth-child(2) { animation-delay: .08s }
  .wb-dot-anim:nth-child(3) { animation-delay: .16s }
  @keyframes wb-typing { 0% { transform: translateY(0); opacity:1 } 40% { transform: translateY(-6px); opacity:.6 } 80% { transform: translateY(0); opacity:1 } }

  .wb-quick-replies { padding:12px 16px; display:flex; gap:8px; flex-wrap:wrap; border-top: 1px solid rgba(10,20,40,0.03); background: linear-gradient(180deg,#fff,#fbfdff); }
  .wb-quick { padding:8px 12px; border-radius:24px; border:1px solid rgba(10,20,40,0.04); cursor:pointer; background:#fff; color:var(--wb-ink); font-weight:600; transition:transform .12s ease, box-shadow .12s ease; }
  .wb-quick:hover { transform: translateY(-4px); box-shadow: 0 8px 26px rgba(8,22,48,0.08); }

  .wb-input { display:flex; gap:8px; padding:14px; border-top: 1px solid rgba(10,20,40,0.04); background: linear-gradient(180deg,#fff,#fcfeff); }
  .wb-input input { flex:1; border-radius:999px; padding:12px 16px; border:1px solid rgba(10,20,40,0.06); outline:none; font-size:14px; }
  .wb-send { width:48px; height:48px; border-radius:12px; border:none; background:linear-gradient(90deg,var(--wb-accent-1),var(--wb-accent-2)); display:inline-grid; place-items:center; cursor:pointer; color:#fff; box-shadow: 0 12px 36px rgba(2,6,23,0.12); }
  .wb-send-svg { width:18px; height:18px; fill:none; stroke:#fff; stroke-width:1.2; }

  /* Responsive adjustments */
  @media (max-width:520px) {
    .wb-chat-window { width: 92vw; height: 74vh; border-radius:12px; }
    .wb-avatar { width:40px; height:40px; }
    .wb-avatar-img { width:40px; height:40px; }
    .wb-messages { padding:12px; }
  }
  `]
})
export class ChatbotWindow implements OnInit, AfterViewChecked, OnDestroy {
  visible = true;
  draft = '';
  sending = false;
  messages: ChatMessage[] = [];
  quickReplies = ['Trouver un trajet', 'Proposer un trajet', 'Mes trajets'];

  private sub = new Subscription();

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef<HTMLElement>;

  @Output() closed = new EventEmitter<void>();

  constructor(private svc: ChatService) {}

  ngOnInit() {
    this.sub.add(this.svc.getMessages().subscribe(ms => { this.messages = ms; }));
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom() {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight - el.clientHeight + 20;
    } catch {}
  }

  async send() {
    if (!this.draft?.trim() || this.sending) return;
    const text = this.draft.trim();
    this.draft = '';
    this.sending = true;

    // push user message frontend
    this.svc.pushMessage({ id: undefined, text, user: 'user', timestamp: new Date().toISOString() });

    try {
      // call backend / AI
      await this.svc.sendToBackend(text);
    } finally {
      this.sending = false;
    }
  }

  quick(q: string) {
    this.draft = q;
    this.send();
  }

  close() {
    this.visible = false;
    this.closed.emit(); // this triggers parent
  }

  clear() {
    this.svc.clear();
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  // close on escape
  @HostListener('document:keydown.escape')
  onEsc() {
    this.close();
  }
}
