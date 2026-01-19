// level-progress.component.ts
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-level-progress',
  template: `
    <div class="level-progress card">
      <h3 class="card-title">Your Level Progress</h3>
      <p class="card-subtitle">Keep riding to unlock rewards</p>

      <div class="level-info">
        <div class="level-badge">
          Level {{ level }}
        </div>
        <span class="level-title">{{ title }}</span>
      </div>

      <div class="xp-info">
        <span class="xp-text">{{ currentXP }} / {{ targetXP }} XP</span>
      </div>

      <div class="progress-bar">
        <div class="progress-fill" [style.width.%]="getProgressPercentage()"></div>
      </div>

      <div class="next-reward">
        <span class="reward-label">Next Reward:</span>
        <span class="reward-text">{{ nextReward }}</span>
        <div class="reward-subtext">Complete 5 more rides to reach Level 6</div>
      </div>
    </div>
  `,imports: [CommonModule],
  styles: [`
    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }

    .card-subtitle {
      color: #64748b;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
    }

    .level-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .level-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.375rem 0.875rem;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .level-title {
      color: #1e293b;
      font-weight: 500;
      font-size: 0.95rem;
    }

    .xp-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .xp-text {
      color: #64748b;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .progress-bar {
      width: 100%;
      height: 10px;
      background-color: #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 1.5rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 10px;
      transition: width 0.5s ease;
    }

    .next-reward {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
    }

    .reward-label {
      color: #92400e;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: block;
      margin-bottom: 0.25rem;
    }

    .reward-text {
      color: #78350f;
      font-size: 1rem;
      font-weight: 700;
      display: block;
      margin-bottom: 0.25rem;
    }

    .reward-subtext {
      color: #92400e;
      font-size: 0.75rem;
    }
  `]
})
export class LevelProgress {
  @Input() level: number = 1;
  @Input() title: string = '';
  @Input() currentXP: number = 0;
  @Input() targetXP: number = 100;
  @Input() nextReward: string = '';

  getProgressPercentage(): number {
    return (this.currentXP / this.targetXP) * 100;
  }
}
