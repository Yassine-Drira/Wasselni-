import { Component, Output, EventEmitter,ViewChildren, QueryList } from '@angular/core';
import { FilterItem, FilterEvent } from './filtres';

@Component({
  selector: 'app-filters-column',
  standalone: true,
  imports: [FilterItem],
  template: `
  
    <!-- Div 1 : Trier par + Tout effacer -->
    <div class="filter-group title-group">
      <span class="group-title">Sort by</span>
      <button class="reset-btn" (click)="reset()" >Clear all</button>
    </div>
    <div class="filter-group">
      <app-filter-item type="radio" label="Earliest departure" icon="fa-solid fa-clock" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="radio" label="Lowest price" icon="fa-solid fa-euro-sign" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="radio" label="Closest to departure point" icon="fa-solid fa-location-dot" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="radio" label="Closest to arrival point" icon="fa-solid fa-location-dot" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="radio" label="Shortest trip" icon="fa-solid fa-road" (selectedChange)="onFilterChange($event)"></app-filter-item>
    </div>
  
    <!-- Div 3 : Heure de départ -->
    <div class="filter-group">
  <span class="group-title">Departure time</span>
  <app-filter-item type="checkbox" label="Before 06:00" icon="fa-solid fa-moon" group="time" (selectedChange)="onFilterChange($event)"></app-filter-item>
  <app-filter-item type="checkbox" label="06:00 - 12:00" icon="fa-solid fa-sun" group="time" (selectedChange)="onFilterChange($event)"></app-filter-item>
  <app-filter-item type="checkbox" label="12:01 - 18:00" icon="fa-solid fa-sun" group="time" (selectedChange)="onFilterChange($event)"></app-filter-item>
  <app-filter-item type="checkbox" label="After 18:00" icon="fa-solid fa-moon" group="time" (selectedChange)="onFilterChange($event)"></app-filter-item>
</div>


    <!-- Div 4 : Confiance et sécurité -->
    <div class="filter-group">
      <span class="group-title">Trust and safety</span>
      <app-filter-item type="none" label="Super Driver" icon="fa-solid fa-shield"></app-filter-item>
      <app-filter-item type="none" label="Verified profile" icon="fa-solid fa-check-circle"></app-filter-item>
      <app-filter-item type="checkbox" label="Women only" icon="fa-solid fa-female" (selectedChange)="onFilterChange($event)"></app-filter-item>
    </div>

    <!-- Div 5 : Services et équipements -->
    <div class="filter-group">
      <span class="group-title">Services and amenities</span>
      <app-filter-item type="checkbox" label="Max 2 in back" icon="fa-solid fa-car-side" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Instant booking" icon="fa-solid fa-bolt" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Smoking allowed" icon="fa-solid fa-smoking" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Air conditioning" icon="fa-solid fa-snowflake" (selectedChange)="onFilterChange($event)" ></app-filter-item>
    </div>

    <!-- Div 6 : Options avancées -->
    <div class="filter-group">
      <span class="group-title">Advanced options</span>
      <app-filter-item type="checkbox" label="Pets allowed" icon="fa-solid fa-dog" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Power outlets" icon="fa-solid fa-plug" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Reclining seats" icon="fa-solid fa-chair" (selectedChange)="onFilterChange($event)"></app-filter-item>
      <app-filter-item type="checkbox" label="Wheelchair accessible" icon="fa-solid fa-wheelchair" (selectedChange)="onFilterChange($event)"></app-filter-item>
    </div>
  `,
  styles: [`
    app-filter-item {
    display: block;
    margin-bottom: 8px;
    padding: 16px;
    border-radius: 12px;
    background-color: #f9fafb;
    transition: box-shadow 0.3s;
  }

  app-filter-item:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    background-color: #e0f0ff;
  }

    .group-title {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 12px;
      display: block;
      color: #1e293b;
    }
    .reset-btn {
      margin-left: 12px;
      padding: 6px 12px;
      border-radius: 8px;
      border: none;
      background-color: #f9fafb;
      color: #1e3a8a;
      cursor: pointer;
    }
    .reset-btn:hover {
      background-color: #2563eb;
      color: #fff;
    }
    .title-group { display: flex; align-items: center; }
    app-filter-item {
      width: 100%;
      display: block;
      margin-bottom: 8px;
    }
  `]
})
export class FiltersColumn {
  @ViewChildren(FilterItem) filterItems!: QueryList<FilterItem>;

  @Output() filterChange = new EventEmitter<FilterEvent>();
  @Output() resetFilters = new EventEmitter<void>();

 onFilterChange(ev: FilterEvent) {
    //  Gérer les radios (tri)
    if (ev.type === 'radio') {
      this.filterItems.forEach(item => {
        if (item.type === 'radio' && item.label !== ev.label) {
          item.selected = false;
        }
      });
    }
    
    //  Gérer les checkboxes avec groupe "time"
    if (ev.type === 'checkbox' && ev.group === 'time' && ev.selected) {
      this.filterItems.forEach(item => {
        if (item.group === 'time' && item.label !== ev.label) {
          item.selected = false;
        }
      });
    }
    
    this.filterChange.emit(ev);
  }

  reset() {
    this.filterItems.forEach(item => {
      item.selected = false; // ou item.reset() si vous avez une méthode reset
    });
    this.resetFilters.emit();
  }
}
