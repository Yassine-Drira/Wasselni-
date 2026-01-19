import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileTabComponent } from './profile-tab/profile-tab';
import { PersonalityTabComponent } from './personality-tab/personality-tab';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';
import { UserProfile } from '../../shared/models/userprofile';
import { UserPersonality } from '../../shared/models/userpersonality';
import { ProfileService } from '../../core/services/profile.service';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [
    CommonModule,
    ProfileTabComponent,
    PersonalityTabComponent,
    NavbarComponent,
  ],
  templateUrl: './edit-profile.html',
  styleUrls: ['./edit-profile.css']
})
export class EditProfileComponent implements OnInit {
  activeTab: string = 'profile';
  isLoading = true;
  
  userProfile: UserProfile = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    profilePhoto: ''
  };

  userPersonality: UserPersonality = {
    ridePersonality: 'friendly',
    musicPreference: 'varied-genres',
    smokingAllowed: false,
    petsAllowed: true
  };

  userStats = {
    ridesTaken: 0,
    ridesOffered: 0,
    rating: 0,
    memberLevel: 'Member'
  };

  constructor(private profileService: ProfileService, private authService: AuthService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  onProfileSaved(updatedProfile: UserProfile): void {
    const fullname = `${updatedProfile.firstName} ${updatedProfile.lastName}`.trim();
    this.profileService.updateMe({
      fullname,
      phone: updatedProfile.phone,
      profile_picture: updatedProfile.profilePhoto,
      email: updatedProfile.email,
      bio: updatedProfile.bio
    }).subscribe({
      next: (res) => {
        if (res?.user) {
          this.authService.setCurrentUser(res.user);
        }
        // Reload profile to ensure UI is in sync with server
        this.loadProfile();
        alert('✅ Profile updated successfully');
      },
      error: (err) => {
        console.error('Failed to update profile', err);
        alert('❌ Could not update profile');
      }
    });
  }

  onPersonalitySaved(updatedPersonality: UserPersonality): void {
    this.profileService.updatePreferences({ preferences: updatedPersonality }).subscribe({
      next: () => {
        // Reload to keep UI in sync
        this.loadProfile();
        alert('✅ Preferences saved');
      },
      error: (err) => {
        console.error('Failed to save preferences', err);
        alert('❌ Could not save preferences');
      }
    });
  }

  private loadProfile(): void {
    this.isLoading = true;
    this.profileService.getMe().subscribe({
      next: (res) => {
        const user = res.user;
        if (user?.fullname) {
          const parts = user.fullname.split(' ');
          this.userProfile.firstName = parts.shift() || '';
          this.userProfile.lastName = parts.join(' ');
        }
        this.userProfile.email = user?.email || '';
        this.userProfile.phone = user?.phone || '';
        this.userProfile.profilePhoto = user?.profile_picture || '';
        this.userProfile.bio = res?.driverProfile?.bio || '';

        if (res?.passengerPreferences) {
          this.userPersonality = {
            ...this.userPersonality,
            ...res.passengerPreferences
          };
        }

        // Basic stats placeholders (could be enhanced later)
        this.userStats = {
          ridesTaken: this.userStats.ridesTaken,
          ridesOffered: this.userStats.ridesOffered,
          rating: res?.driverProfile?.rating || 0,
          memberLevel: user?.status || 'Member'
        };
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        this.isLoading = false;
      }
    });
  }
}
