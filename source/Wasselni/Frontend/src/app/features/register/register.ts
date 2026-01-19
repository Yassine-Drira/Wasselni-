import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { AuthService, RegisterRequest } from '../../core/services/register';

type UserRole = 'PASSENGER' | 'DRIVER' | null;

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  standalone: true,
  imports: [CustomInputComponent, CustomButtonComponent, ReactiveFormsModule, RouterLink, CommonModule]
})
export class BaseRegisterComponent implements OnInit, OnDestroy {
  currentStep: number = 0;
  userRole: UserRole = null;
  isLoading = false;
  isAnimating = false;
  private bgInterval: any;
  animationDirection: 'forward' | 'backward' = 'forward';
  errorMessage: string = '';
  pendingUserId: number | null = null;

  backgroundImages = [
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80',
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1920&q=80',
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1920&q=80',
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=80',
    'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=1920&q=80'
  ];
  
  currentBgIndex = 0;

  roleForm: FormGroup;
  personalForm: FormGroup;
  contactForm: FormGroup;
  preferencesForm: FormGroup;
  driverForm: FormGroup;
  profileForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.roleForm = this.fb.group({
      role: ['', Validators.required]
    });

    this.personalForm = this.fb.group({
      fullname: ['', [Validators.required, Validators.minLength(2)]],
      cin: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]]
    });

    this.contactForm = this.fb.group({
      phone: ['', [Validators.required, Validators.pattern(/^[9524]\d{7}$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });

    this.preferencesForm = this.fb.group({
      mood: ['', Validators.required],
      music: ['', Validators.required]
    });

    this.driverForm = this.fb.group({
      bio: ['', [Validators.required, Validators.minLength(20)]]
    });

    this.profileForm = this.fb.group({
      profile_picture: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.bgInterval = setInterval(() => {
      this.currentBgIndex = (this.currentBgIndex + 1) % this.backgroundImages.length;
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.bgInterval) {
      clearInterval(this.bgInterval);
    }
  }

  get currentBackground(): string {
    return this.backgroundImages[this.currentBgIndex];
  }

  selectRole(role: UserRole): void {
    this.userRole = role;
    this.roleForm.patchValue({ role });
    this.moveToNextStep();
  }

  selectPreference(field: string, value: string): void {
    this.preferencesForm.patchValue({ [field]: value });
  }

  moveToNextStep(): void {
    if (this.isAnimating) return;

    const currentForm = this.getCurrentForm();
    if (currentForm && !currentForm.valid) {
      Object.keys(currentForm.controls).forEach(key => {
        currentForm.get(key)?.markAsTouched();
      });
      alert("Veuillez remplir correctement tous les champs obligatoires.");
      return;
    }

    // ▶️ CONTROLE DE SAISIE (step-by-step)
    if (this.currentStep === 1) {
      const cin = this.personalForm.value.cin;
      if (!/^\d{8}$/.test(cin)) {
        alert("❌ CIN invalide — Il doit contenir exactement 8 chiffres.");
        return;
      }
    }

    if (this.currentStep === 2) {
      const phone = this.contactForm.value.phone;
      if (!/^[9524]\d{7}$/.test(phone)) {
        alert("❌ Numéro invalide — 8 chiffres et doit commencer par 9, 5, 2 ou 4.");
        return;
      }

      if (!this.isPasswordMatchValid()) {
        alert("❌ Les mots de passe ne correspondent pas.");
        return;
      }
    }

    this.errorMessage = '';
    this.animationDirection = 'forward';
    this.isAnimating = true;

    setTimeout(() => {
      this.currentStep++;
      this.isAnimating = false;
    }, 500);
  }

  moveToPreviousStep(): void {
    if (this.isAnimating || this.currentStep === 0) return;

    this.errorMessage = '';
    this.animationDirection = 'backward';
    this.isAnimating = true;

    setTimeout(() => {
      this.currentStep--;
      this.isAnimating = false;
    }, 500);
  }

  getCurrentForm(): FormGroup | null {
    switch (this.currentStep) {
      case 0: return this.roleForm;
      case 1: return this.personalForm;
      case 2: return this.contactForm;
      case 3: return this.preferencesForm;
      case 4: return this.userRole === 'DRIVER' ? this.driverForm : this.profileForm;
      case 5: return this.userRole === 'DRIVER' ? this.profileForm : null;
      default: return null;
    }
  }

  getTotalSteps(): number {
    return this.userRole === 'DRIVER' ? 6 : 5;
  }

  onFileSelected(event: Event, fieldName: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (fieldName === 'profile_picture') {
          this.profileForm.patchValue({ profile_picture: e.target?.result });
        }
      };

      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    // FINAL VALIDATION (prof-friendly contrôle de saisie)
    if (!/^\d{8}$/.test(this.personalForm.value.cin)) {
      alert("❌ CIN invalide — 8 chiffres obligatoires.");
      return;
    }

    if (!/^[9524]\d{7}$/.test(this.contactForm.value.phone)) {
      alert("❌ Numéro de téléphone invalide — doit commencer par 9/5/2/4.");
      return;
    }

    if (!this.isPasswordMatchValid()) {
      alert("❌ Les mots de passe ne correspondent pas.");
      return;
    }

    if (!this.profileForm.valid) {
      alert("❌ Veuillez ajouter une photo de profil.");
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const registrationData: RegisterRequest = {
      cin: this.personalForm.value.cin,
      fullname: this.personalForm.value.fullname,
      email: this.contactForm.value.email,
      phone: this.contactForm.value.phone,
      profile_picture: this.profileForm.value.profile_picture,
      password_hash: this.contactForm.value.password,
      role: this.userRole as 'DRIVER' | 'PASSENGER',
      mood: this.preferencesForm.value.mood,
      music: this.preferencesForm.value.music
    };

    if (this.userRole === 'DRIVER') {
      registrationData.bio = this.driverForm.value.bio;
    }

    this.authService.register(registrationData).subscribe({
      next: (response) => {
        this.pendingUserId = response.pending_id;
        this.isLoading = false;

        this.router.navigate(['/verify-email'], { 
          queryParams: { 
            email: registrationData.email,
            pending_id: response.pending_id 
          } 
        });
      },
      error: (error) => {
        this.errorMessage = error.message || 'Registration failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  getProgressPercentage(): number {
    return (this.currentStep / this.getTotalSteps()) * 100;
  }

  isPasswordMatchValid(): boolean {
    const password = this.contactForm.get('password')?.value;
    const confirmPassword = this.contactForm.get('confirmPassword')?.value;
    return password === confirmPassword && password !== '';
  }

  musicOptions = [
    { value: 'MUSIC', label: 'Music On', icon: 'fa-music', description: 'I enjoy music' },
    { value: 'NO_MUSIC', label: 'No Music', icon: 'fa-volume-mute', description: 'Prefer silence' }
  ];

  moodOptions = [
    { value: 'TALKATIVE', label: 'Talkative', icon: 'fa-comments', description: 'Love to chat' },
    { value: 'SILENT', label: 'Silent', icon: 'fa-volume-off', description: 'Prefer quiet rides' }
  ];
}
