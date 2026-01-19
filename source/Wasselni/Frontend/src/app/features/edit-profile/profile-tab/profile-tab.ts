import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserProfile } from '../../../shared/models/userprofile';
import { UserStats } from '../../../shared/models/userstats';



@Component({
  selector: 'app-profile-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile-tab.html',
  styleUrls: ['./profile-tab.css']
})
export class ProfileTabComponent implements OnInit, OnChanges {
  @Input() userProfile!: UserProfile;
  @Input() userStats!: UserStats;
  @Output() profileSaved = new EventEmitter<UserProfile>();

  formData: UserProfile = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    profilePhoto: ''
  };

  ngOnInit(): void {
    this.formData = { ...this.userProfile };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userProfile'] && changes['userProfile'].currentValue) {
      this.formData = { ...changes['userProfile'].currentValue };
    }
  }

  onPhotoChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.formData.profilePhoto = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  saveChanges(): void {
    this.profileSaved.emit(this.formData);
  }
}
