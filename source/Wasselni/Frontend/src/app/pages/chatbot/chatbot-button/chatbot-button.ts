// src/app/chatbot/chatbot-button.ts
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotWindow } from '../chatbot-window/chatbot-window';

@Component({
  selector: 'app-chatbot-button',
  standalone: true,
  imports: [CommonModule, FormsModule, ChatbotWindow],
  template: `
  <div class="wb-chat-wrapper" (click)="$event.stopPropagation()">
    <!-- The floating circular button is hidden when open -->
    <button *ngIf="!open" class="wb-btn wb-attention" (click)="toggle()" [attr.aria-expanded]="open" aria-label="Open support chat">
      <span class="wb-btn-icon" aria-hidden="true">
        <img class="wb-btn-img" src="assets/icons/logo.png"  alt="Chatbot"/>
      </span>
    </button>

    <div class="wb-window-holder" *ngIf="open">
      <app-chatbot-window (closed)="onWindowClosed()"></app-chatbot-window>
    </div>
  </div>
  `,
  styles: [`
  :host { all: initial; }
  .wb-chat-wrapper { position: fixed; bottom: 26px; right: 26px; z-index: 1400; display:flex; align-items:flex-end; gap:12px; }
  .wb-btn { width:56px; height:56px; display:inline-grid; place-items:center; border-radius:999px; border:none; background: linear-gradient(90deg,#2E8BFF,#0066FF); color:#fff; box-shadow: 0 18px 46px rgba(2,12,40,0.18); cursor:pointer; transform-origin:center; transition: transform .18s ease, box-shadow .18s ease, opacity .18s ease; }
  .wb-btn:hover { transform: translateY(-6px) scale(1.02); box-shadow: 0 28px 64px rgba(2,12,40,0.2); }
  .wb-btn-icon { width:40px; height:40px; display:inline-grid; place-items:center; background: transparent; border-radius:10px; overflow:hidden; }
  .wb-btn-img { width:40px; height:40px; object-fit:contain; display:block; }

  .wb-window-holder { transform-origin: bottom right; margin-bottom: 10px; animation: wb-fade-in .16s ease; }
  /**/
  .wb-attention {
  animation: wb-pulse 2.6s ease-in-out infinite,
             wb-bounce 3.2s ease-in-out infinite;
}

/* Smooth breathing pulse */
@keyframes wb-pulse {
  0%   { transform: scale(1); box-shadow: 0 0 0 rgba(46,139,255,0.45); }
  50%  { transform: scale(1.08); box-shadow: 0 0 14px rgba(46,139,255,0.35); }
  100% { transform: scale(1); box-shadow: 0 0 0 rgba(46,139,255,0.45); }
}

/* Light floating bounce */
@keyframes wb-bounce {
  0%   { transform: translateY(0); }
  50%  { transform: translateY(-6px); }
  100% { transform: translateY(0); }
}
/**/
  @keyframes wb-fade-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: translateY(0) } }

  @media (max-width:520px) {
    .wb-chat-wrapper { right: 12px; bottom: 18px; }
    .wb-btn { width:52px; height:52px; }
    .wb-btn-icon { width:36px; height:36px; }
    .wb-btn-img { width:36px; height:36px; }
  }
  `]
})
export class ChatbotButton {
  open = false;
  @Output() toggled = new EventEmitter<boolean>();

  toggle() {
    this.open = !this.open;
    this.toggled.emit(this.open);
  }

  onWindowClosed() {
    // when the child window emits closed, re-show the button
    this.open = false;
    this.toggled.emit(this.open);
  }
}
