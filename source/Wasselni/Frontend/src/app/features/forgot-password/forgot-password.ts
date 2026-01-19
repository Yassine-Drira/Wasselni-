import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { ForgotPasswordService } from '../../core/services/forgot-password';

type ResetStep = 'email' | 'reset';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css'],
  standalone: true,
  imports: [CustomInputComponent, CustomButtonComponent, ReactiveFormsModule, RouterLink, CommonModule]
})
export class BaseForgotPasswordComponent implements OnInit, OnDestroy {
  currentStep: ResetStep = 'email';
  isLoading = false;
  isAnimating = false;
  animationDirection: 'forward' | 'backward' = 'forward';
  errorMessage: string = '';
  successMessage: string = '';
  userEmail: string = '';
  
  // Resend
  resendCountdown = 0;
  canResend = true;
  isResending = false;
  private countdownInterval: any;
  private bgInterval: any;

  backgroundImages = [
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80',
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1920&q=80',
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1920&q=80',
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=80',
    'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=1920&q=80'
  ];
  currentBgIndex = 0;

  emailForm: FormGroup;
  resetForm: FormGroup;
  
  // Code inputs
  codeInputs: string[] = ['', '', '', '', '', ''];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private forgotPasswordService: ForgotPasswordService
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.resetForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.bgInterval = setInterval(() => {
      this.currentBgIndex = (this.currentBgIndex + 1) % this.backgroundImages.length;
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.bgInterval) clearInterval(this.bgInterval);
    if (this.countdownInterval) clearInterval(this.countdownInterval);
  }

  get currentBackground(): string {
    return this.backgroundImages[this.currentBgIndex];
  }

  // Step 1: Send code
  onSubmitEmail(): void {
    if (!this.emailForm.valid) {
      this.emailForm.get('email')?.markAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.userEmail = this.emailForm.get('email')?.value;

    this.forgotPasswordService.requestPasswordReset(this.userEmail).subscribe({
      next: (response) => {
        console.log('Reset code sent:', response);
        this.successMessage = 'Code sent! Check your email.';
        this.isLoading = false;
        this.moveToStep('reset');
        this.startResendCountdown();
      },
      error: (error) => {
        console.error('Request failed:', error);
        this.errorMessage = error.message || 'Failed to send code.';
        this.isLoading = false;
      }
    });
  }

  // Step 2: Reset password
  onResetPassword(): void {
    if (!this.resetForm.valid) {
      Object.keys(this.resetForm.controls).forEach(key => {
        this.resetForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (!this.isPasswordMatchValid()) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const code = this.resetForm.value.code;
    const newPassword = this.resetForm.value.password;

    this.forgotPasswordService.resetPassword(this.userEmail, code, newPassword).subscribe({
      next: (response) => {
        console.log('Password reset successful:', response);
        this.successMessage = 'Password reset successfully! Redirecting...';
        this.isLoading = false;
        
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Reset failed:', error);
        this.errorMessage = error.message || 'Failed to reset password.';
        this.isLoading = false;
      }
    });
  }

  onCodeInput(index: number, event: any): void {
    const value = event.target.value;
    
    if (value && !/^\d$/.test(value)) {
      event.target.value = '';
      return;
    }

    this.codeInputs[index] = value;

    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`) as HTMLInputElement;
      if (nextInput) nextInput.focus();
    }

    const fullCode = this.codeInputs.join('');
    this.resetForm.patchValue({ code: fullCode });
  }

  onCodeKeyDown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.codeInputs[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`) as HTMLInputElement;
      if (prevInput) prevInput.focus();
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
        if (input) input.value = digit;
      }
    });

    const lastIndex = Math.min(digits.length, 5);
    const lastInput = document.getElementById(`code-${lastIndex}`) as HTMLInputElement;
    if (lastInput) lastInput.focus();

    const fullCode = this.codeInputs.join('');
    this.resetForm.patchValue({ code: fullCode });
  }

  onResendCode(): void {
    if (!this.canResend) return;

    this.isResending = true;
    this.errorMessage = '';

    this.forgotPasswordService.resendCode(this.userEmail).subscribe({
      next: (response) => {
        console.log('Code resent:', response);
        this.successMessage = 'New code sent!';
        this.isResending = false;
        this.startResendCountdown();
      },
      error: (error) => {
        console.error('Resend failed:', error);
        this.errorMessage = error.message || 'Failed to resend code.';
        this.isResending = false;
      }
    });
  }

  moveToStep(step: ResetStep): void {
    if (this.isAnimating) return;

    this.animationDirection = 'forward';
    this.isAnimating = true;
    this.errorMessage = '';
    this.successMessage = '';

    setTimeout(() => {
      this.currentStep = step;
      this.isAnimating = false;
    }, 500);
  }

  goBack(): void {
    if (this.isAnimating) return;

    this.animationDirection = 'backward';
    this.isAnimating = true;
    this.errorMessage = '';

    setTimeout(() => {
      this.currentStep = 'email';
      this.resetForm.reset();
      this.codeInputs = ['', '', '', '', '', ''];
      if (this.countdownInterval) clearInterval(this.countdownInterval);
      this.isAnimating = false;
    }, 500);
  }

  startResendCountdown(): void {
    this.canResend = false;
    this.resendCountdown = 60;
    
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    
    this.countdownInterval = setInterval(() => {
      this.resendCountdown--;
      if (this.resendCountdown <= 0) {
        this.canResend = true;
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }

  isPasswordMatchValid(): boolean {
    const password = this.resetForm.get('password')?.value;
    const confirmPassword = this.resetForm.get('confirmPassword')?.value;
    return password === confirmPassword && password !== '';
  }

  getMaskedEmail(): string {
    if (!this.userEmail) return '';
    const [localPart, domain] = this.userEmail.split('@');
    const maskedLocal = localPart.slice(0, 2) + '***' + localPart.slice(-1);
    return `${maskedLocal}@${domain}`;
  }
}