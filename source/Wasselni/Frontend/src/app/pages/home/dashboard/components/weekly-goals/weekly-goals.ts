// weekly-goals.component.ts
import { Component, Input } from '@angular/core';

interface WeeklyGoalsc {
  ridesTaken: { current: number; target: number };
  co2Saved: { current: number; target: number };
  moneySaved: { current: number; target: number };
}

@Component({
  selector: 'app-weekly-goals',
  template: `
    <div class="weekly-goals card">
      <h3 class="card-title">Weekly Goals</h3>
      <p class="card-subtitle">Track your progress this week</p>

      <div class="goals-grid">
        <div class="goal-item">
          <div class="goal-header">
            <span class="goal-label">Rides Taken</span>
            <span class="goal-value">{{ goals.ridesTaken.current }}/{{ goals.ridesTaken.target }}</span>
          </div>
          <div class="goal-progress">
            <div class="goal-progress-bar" 
                 [style.width.%]="getProgressPercentage(goals.ridesTaken.current, goals.ridesTaken.target)"
                 style="background-color: #3b82f6;"></div>
          </div>
        </div>

        <div class="goal-item">
          <div class="goal-header">
            <span class="goal-label">CO₂ Saved</span>
            <span class="goal-value">{{ goals.co2Saved.current }}/{{ goals.co2Saved.target }} kg</span>
          </div>
          <div class="goal-progress">
            <div class="goal-progress-bar" 
                 [style.width.%]="getProgressPercentage(goals.co2Saved.current, goals.co2Saved.target)"
                 style="background-color: #10b981;"></div>
          </div>
        </div>

        <div class="goal-item">
          <div class="goal-header">
            <span class="goal-label">Money Saved</span>
            <span class="goal-value">{{ goals.moneySaved.current }}/{{ goals.moneySaved.target }} TND</span>
          </div>
          <div class="goal-progress">
            <div class="goal-progress-bar" 
                 [style.width.%]="getProgressPercentage(goals.moneySaved.current, goals.moneySaved.target)"
                 style="background-color: #a78bfa;"></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .card-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }

    .card-subtitle {
      color: #64748b;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
    }

    .goals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
    }

    .goal-item {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .goal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .goal-label {
      color: #64748b;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .goal-value {
      color: #1e293b;
      font-size: 0.875rem;
      font-weight: 700;
    }

    .goal-progress {
      width: 100%;
      height: 8px;
      background-color: #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
    }

    .goal-progress-bar {
      height: 100%;
      border-radius: 10px;
      transition: width 0.5s ease;
    }
  `]
})
export class WeeklyGoals {
  @Input() goals!: WeeklyGoalsc;

  getProgressPercentage(current: number, target: number): number {
    return Math.min((current / target) * 100, 100);
  }
}