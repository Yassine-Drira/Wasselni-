import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export type FilterEvent =
 | { type: 'radio'; label: string }
  | { type: 'checkbox'; label: string; selected: boolean; group?: string }
  | { type: 'tag'; label: string; selected: boolean };

@Component({
  selector: 'app-filtres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filtres.html',
  styleUrls: ['./filtres.css']
})
export class FiltresComponent {
  budget = { min: 5, max: 100 };
  departureTime: string = '';
  carType: string = '';
  minRating: string = 'all';

  preferences = {
    noSmoking: false,
    ac: false,
    music: false,
    pets: false,
    luggage: false
  };

  @Output() filtersChanged = new EventEmitter<any>();

  onFilterChange() {
    this.emitFilters();
  }

  applyFilters() {
    this.emitFilters();
  }

  resetFilters() {
    this.budget = { min: 5, max: 100 };
    this.departureTime = '';
    this.carType = '';
    this.minRating = 'all';
    this.preferences = {
      noSmoking: false,
      ac: false,
      music: false,
      pets: false,
      luggage: false
    };
    this.emitFilters();
  }

  private emitFilters() {
    this.filtersChanged.emit({
      budget: this.budget,
      departureTime: this.departureTime,
      carType: this.carType,
      minRating: this.minRating,
      preferences: this.preferences
    });
  }
}

@Component({
  selector: 'app-filter-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      class="filter-item" 
      [class.selected]="selected"
      (click)="selectItem()"
    >
      <i *ngIf="icon" [ngClass]="icon"></i>
      <span>{{ label }}</span>
    </div>
  `,
  styles: [`
    .filter-item {
      display: flex;
      align-items: center;
      padding: 14px 16px;
      border-radius: 10px;
      cursor: pointer;
      font-size: 15px;
      transition: background 0.3s, color 0.3s;
      color: #1e293b;
      width: 100%;
      user-select: none;
      background-color: #f9fafb;
    }
    .filter-item:hover {
      background-color: #e0f2fe;
      color: #1e40af;
    }
    .filter-item.selected {
      background-color: #1e3a8a;
      color: #fff;
    }
    i {
      margin-right: 8px;
      font-size: 18px;
      color: #3b82f6;
    }
  `]
})
export class FilterItem {
 @Input() label!: string;
  @Input() type: 'radio' | 'checkbox' | 'none' = 'radio';
  @Input() selected = false;
  @Input() icon?: string;
  @Input() active: boolean = false;
   @Input() group?: string; 

  @Output() selectedChange = new EventEmitter<FilterEvent>();

  selectItem() {
    if (this.type === 'radio') {
      this.selected = true;
      this.selectedChange.emit({ type: 'radio', label: this.label });
    } else if (this.type === 'checkbox') {
      this.selected = !this.selected;
      this.selectedChange.emit({ type: 'checkbox', label: this.label, selected: this.selected,group: this.group });
    }
  }
}
