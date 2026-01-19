import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { AuthService } from '../../core/services/register';

@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.html',
  styleUrls: ['./verify-email.css'],
  standalone: true,
  imports: [CustomInputComponent, CustomButtonComponent, ReactiveFormsModule, RouterLink, CommonModule]
})
export class VerifyEmailComponent implements OnInit, OnDestroy {
  verifyForm: FormGroup;
  isLoading = false;
  errorMessage: string = '';
  successMessage: string = '';
  email: string = '';
  pendingId: number | null = null;
  isResending = false;
  canResend = true;
  resendCountdown = 0;
  private bgInterval: any;
  private countdownInterval: any;

  backgroundImages = [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&q=80',
    'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1920&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80',
    'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1920&q=80'
  ];
  currentBgIndex = 0;

  // Code input array for 6 digits
  codeInputs: string[] = ['', '', '', '', '', ''];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.verifyForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  ngOnInit(): void {
    // Get email and pending_id from query params
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
      this.pendingId = params['pending_id'] ? parseInt(params['pending_id']) : null;

      if (!this.email || !this.pendingId) {
        this.router.navigate(['/register']);
      }
    });


    // Background slider
    this.bgInterval = setInterval(() => {
      this.currentBgIndex = (this.currentBgIndex + 1) % this.backgroundImages.length;
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.bgInterval) {
      clearInterval(this.bgInterval);
    }
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  get currentBackground(): string {
    return this.backgroundImages[this.currentBgIndex];
  }

  onCodeInput(index: number, event: any): void {
    const value = event.target.value;
    
    // Only allow digits
    if (value && !/^\d$/.test(value)) {
      event.target.value = '';
      return;
    }

    this.codeInputs[index] = value;

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }

    // Update form value
    const fullCode = this.codeInputs.join('');
    this.verifyForm.patchValue({ code: fullCode });
  }

  onCodeKeyDown(index: number, event: KeyboardEvent): void {
    // Handle backspace
    if (event.key === 'Backspace' && !this.codeInputs[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`) as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  onCodePaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text') || '';
    const digits = pastedData.replace(/\D/g, '').slice(0, 6).split('');

    digits.forEach((digit, index) => {
      if (index < 6) {
        this.codeInputs[index] = digit;
        const input = document.getElementById(`code-${index}`) as HTMLInputElement;
        if (input) {
          input.value = digit;
        }
      }
    });

    // Focus last filled input
    const lastIndex = Math.min(digits.length, 5);
    const lastInput = document.getElementById(`code-${lastIndex}`) as HTMLInputElement;
    if (lastInput) {
      lastInput.focus();
    }

    // Update form value
    const fullCode = this.codeInputs.join('');
    this.verifyForm.patchValue({ code: fullCode });
  }

  onVerify(): void {
    if (!this.verifyForm.valid) {
      this.errorMessage = 'Please enter a valid 6-digit code';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const verificationCode = this.verifyForm.value.code;

    this.authService.verifyEmail(this.email, verificationCode).subscribe({
      next: (response) => {
        console.log('Verification successful:', response);
        this.successMessage = 'Email verified successfully! Redirecting...';
        this.isLoading = false;

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Verification failed:', error);
        this.errorMessage = error.message || 'Invalid verification code. Please try again.';
        this.isLoading = false;
        
        // Clear the code inputs
        this.codeInputs = ['', '', '', '', '', ''];
        this.verifyForm.patchValue({ code: '' });
        
        // Clear all input values
        for (let i = 0; i < 6; i++) {
          const input = document.getElementById(`code-${i}`) as HTMLInputElement;
          if (input) {
            input.value = '';
          }
        }
        
        // Focus first input
        const firstInput = document.getElementById('code-0') as HTMLInputElement;
        if (firstInput) {
          firstInput.focus();
        }
      }
    });
  }

  onResendCode(): void {
    if (!this.canResend) return;

    this.isResending = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.resendVerificationCode(this.email).subscribe({
      next: (response) => {
        console.log('Code resent:', response);
        this.successMessage = 'Verification code sent! Check your email.';
        this.isResending = false;
        
        // Start countdown
        this.canResend = false;
        this.resendCountdown = 60;
        
        this.countdownInterval = setInterval(() => {
          this.resendCountdown--;
          if (this.resendCountdown <= 0) {
            this.canResend = true;
            clearInterval(this.countdownInterval);
          }
        }, 1000);
      },
      error: (error) => {
        console.error('Resend failed:', error);
        this.errorMessage = error.message || 'Failed to resend code. Please try again.';
        this.isResending = false;
      }
    });
  }
 
  getMaskedEmail(): string {
    if (!this.email) return '';
    const [localPart, domain] = this.email.split('@');
    const maskedLocal = localPart.slice(0, 2) + '***' + localPart.slice(-1);
    return `${maskedLocal}@${domain}`;
  }
    
}