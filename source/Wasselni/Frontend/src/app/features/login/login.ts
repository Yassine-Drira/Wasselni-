import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true,
  imports: [CustomInputComponent, CustomButtonComponent, ReactiveFormsModule, RouterLink, CommonModule]
})
export class BaseLoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  isLoading = false;
  currentBgIndex = 0;
  private bgInterval: any;

  backgroundImages = [
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80',
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1920&q=80',
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1920&q=80',
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=80',
    'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=1920&q=80'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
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

  onSubmit(): void {
    if (!this.loginForm.valid) return;

    this.isLoading = true;
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (res) => {
        // Login successful
        this.isLoading = false;
        console.log('Logged in user:', res.user);
        localStorage.setItem('user', JSON.stringify(res.user));
        // Navigate to dashboard
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Login failed:', err);
        alert(err.error?.error || 'Login failed. Please try again.');
      }
    });
  }
}
