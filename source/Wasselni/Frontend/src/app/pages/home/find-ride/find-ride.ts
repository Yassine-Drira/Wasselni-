import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../../shared/components/Landing-pageSub/navbar/navbar';
import { Recherche } from '../../../features/comp-consult-ride/recherche/recherche';
import { RideDispo } from '../../../features/comp-consult-ride/ride-dispo/ride-dispo';
import { FiltersColumn } from '../../../features/filtres/filtres-column';
import { Ride } from '../../../features/rides/ride/ride';
import { FilterEvent } from '../../../features/filtres/filtres';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { FooterComponent } from '../../../shared/components/Landing-pageNotSub/footer/footer';
import { ChatbotButton } from '../../chatbot/chatbot-button/chatbot-button';
@Component({
  selector: 'app-find-ride',
  standalone: true,
  imports: [RouterModule, ChatbotButton, NavbarComponent,FooterComponent, Recherche, RideDispo,FormsModule, FiltersColumn, CommonModule],
  templateUrl: './find-ride.html',
  styleUrls: ['./find-ride.css'],
})
export class FindRide implements OnInit {

  rides: Ride[] = [];
  filteredRides: Ride[] = [];
  paginatedRides: Ride[] = [];
  loading: boolean = false;

  activeFilters: { [key: string]: boolean } = {};
  currentSort: string | null = null;

  depart: string = '';
  destination: string = '';
  date: string = '';
  passagers: number = 1;

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalPages: number = 1;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadRidesFromDB();
  }

  loadRidesFromDB() {
    this.loading = true;
    this.http.get<Ride[]>('http://localhost:3000/api/rides').subscribe({
      next: (data) => {
        console.log('Rides from DB:', data);
        this.rides = data;
        this.filteredRides = [...this.rides];
        this.updatePagination();  // Initialize pagination after loading
        this.loading = false;
      },
      error: (err) => {
        console.error('Backend error:', err);
        alert('Error loading rides!');
        this.loading = false;
      }
    });
  }

  onSearch(event: { depart: string; destination: string; date: string; passagers: number }) {
    this.depart = event.depart;
    this.destination = event.destination;
    this.date = event.date;
    this.passagers = event.passagers;

    this.applySearchAndFilters();
  }

  onResetFilters() {
    this.activeFilters = {};
    this.currentSort = null;
    this.applySearchAndFilters();
  }

  onFilterChange(event: FilterEvent) {

    const heuresFilters = ['Before 06:00', '06:00 - 12:00', '12:01 - 18:00', 'After 18:00'];

    if (event.type === 'radio') {
      this.currentSort = event.label;
    } else if (event.type === 'checkbox') {
      if (heuresFilters.includes(event.label)) {
        heuresFilters.forEach(f => this.activeFilters[f] = false);
        this.activeFilters[event.label] = event.selected;
      } else {
        this.activeFilters[event.label] = event.selected;
      }
    }

    this.applySearchAndFilters();
  }

  applySearchAndFilters() {

    // 1️⃣ Search
    let rides = this.rides.filter(ride => {

      const matchDepart = this.depart
        ? ride.departure.toLowerCase().includes(this.depart.toLowerCase())
        : true;

      const matchDestination = this.destination
        ? ride.destination.toLowerCase().includes(this.destination.toLowerCase())
        : true;

      const matchDate = this.date ? ride.date === this.date : true;
      const matchPassagers = ride.seats >= this.passagers;

      return matchDepart && matchDestination && matchDate && matchPassagers;
    });

    // 2️⃣ Advanced Filters
    rides = rides.filter(ride => {
      const f = ride.filters;
      const filters = this.activeFilters;

      const [h, m] = ride.time.split(':').map(Number);
      const minutes = h * 60 + m;

      if (filters['Before 06:00'] && !(minutes < 360)) return false;
      if (filters['06:00 - 12:00'] && !(minutes >= 360 && minutes <= 720)) return false;
      if (filters['12:01 - 18:00'] && !(minutes > 720 && minutes <= 1080)) return false;
      if (filters['After 18:00'] && !(minutes > 1080)) return false;

      if (filters['Pets allowed'] && !f.animals) return false;
      if (filters['Wheelchair accessible'] && !f.disabled) return false;
      if (filters['Power outlets'] && !f.plugs) return false;
      if (filters['Reclining seats'] && !f.recliningSeats) return false;
      if (filters['Air conditioning'] && !f.ac) return false;
      if (filters['Smoking allowed'] && !f.smoker) return false;
      if (filters['Max 2 in back'] && !f.max2) return false;
      if (filters['Instant booking'] && !f.instantBooking) return false;
      if (filters['Women only'] && !f.femmes) return false;

      return true;
    });

    // 3️⃣ Sorting
    if (this.currentSort) {
      const sortFunctions: Record<string, (a: Ride, b: Ride) => number> = {
        'Earliest departure': (a, b) => a.time.localeCompare(b.time),
        'Lowest price': (a, b) => a.price - b.price,
        'Closest to departure point': (a, b) => a.departure.localeCompare(b.departure),
        'Closest to arrival point': (a, b) => a.destination.localeCompare(b.destination),
        'Shortest trip': (a, b) => a.distance - b.distance
      };
      const sortFn = sortFunctions[this.currentSort];
      if (sortFn) rides.sort(sortFn);
    }

    this.filteredRides = rides;
    this.currentPage = 1;  // Reset to first page when filters change
    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredRides.length / this.itemsPerPage);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedRides = this.filteredRides.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  previousPage() {
    this.goToPage(this.currentPage - 1);
  }

  nextPage() {
    this.goToPage(this.currentPage + 1);
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
}