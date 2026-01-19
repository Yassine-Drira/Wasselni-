import { Component,Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recherche',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recherche.html',
  styleUrls: ['./recherche.css'],
})
export class Recherche {
  depart: string = '';
  destination: string = '';
  date: string = '';
  passagers: number = 1;
  @Output() search = new EventEmitter<{depart:string,destination:string,date:string,passagers:number}>();
  constructor(private router: Router) {
    // Initialiser la date au jour actuel
    const today = new Date();
    this.date = today.toISOString().split('T')[0]; // format yyyy-MM-dd
  }
    
    rechercher(): void {
    this.search.emit({
      depart: this.depart,
      destination: this.destination,
      date: this.date,
      passagers: this.passagers
    });
  }
}
