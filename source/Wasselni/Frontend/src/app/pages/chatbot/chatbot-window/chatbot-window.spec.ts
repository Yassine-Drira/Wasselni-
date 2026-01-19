import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatbotWindow } from './chatbot-window';

describe('ChatbotWindow', () => {
  let component: ChatbotWindow;
  let fixture: ComponentFixture<ChatbotWindow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotWindow]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatbotWindow);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
