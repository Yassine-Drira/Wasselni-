import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface UserPersonality {
  ridePersonality: 'chatty' | 'quiet' | 'friendly';
  musicPreference: 'no-music' | 'quiet-music' | 'varied-genres' | 'specific-genre';
  smokingAllowed: boolean;
  petsAllowed: boolean;
}

@Component({
  selector: 'app-personality-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personality-tab.html',
  styleUrls: ['./personality-tab.css']
})
export class PersonalityTabComponent implements OnInit, OnChanges {
  @Input() userPersonality!: UserPersonality;
  @Output() personalitySaved = new EventEmitter<UserPersonality>();

  formData: UserPersonality = {
    ridePersonality: 'friendly',
    musicPreference: 'varied-genres',
    smokingAllowed: false,
    petsAllowed: true
  };

  petsAllowed: boolean = true;
  smokingAllowed: boolean = false;
  matchScore: number = 85;
  selectedPersonality: string = 'friendly';
  selectedMusic: string = 'varied-genres';

  // Font Awesome Icons
 

  ngOnInit(): void {
    this.formData = { ...this.userPersonality };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userPersonality'] && changes['userPersonality'].currentValue) {
      this.formData = { ...changes['userPersonality'].currentValue };
      this.selectedPersonality = this.formData.ridePersonality;
      this.selectedMusic = this.formData.musicPreference;
      this.smokingAllowed = this.formData.smokingAllowed;
      this.petsAllowed = this.formData.petsAllowed;
    }
  }

  selectPersonality(personality: 'chatty' | 'quiet' | 'friendly'): void {
    this.formData.ridePersonality = personality;
    this.selectedPersonality = personality;
  }
  

  selectMusic(preference: 'no-music' | 'quiet-music' | 'varied-genres' | 'specific-genre'): void {
    this.formData.musicPreference = preference;
    this.selectedMusic = preference;
  }

  toggleSmoking(): void {
    this.formData.smokingAllowed = !this.formData.smokingAllowed;
  }

  togglePets(): void {
    this.formData.petsAllowed = !this.formData.petsAllowed;
  }

  savePreferences(): void {
    this.personalitySaved.emit(this.formData);
  }
}
