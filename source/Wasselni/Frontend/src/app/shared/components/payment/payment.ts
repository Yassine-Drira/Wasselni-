import { Component } from '@angular/core';
import { FormBuilder,Validators,ReactiveFormsModule, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-payment',
  imports: [ReactiveFormsModule],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css'],
})
export class Payment {

  paymentForm:any;

  ngOnInit():void{
  /////////
      this.paymentForm= this.fb.group({
    cardHolder:['',Validators.required],
    cardNumber:['',[Validators.required,Validators.pattern(/^\d{16}$/)]],
    expirationDate: ['',Validators.required],
    paymentMethod:['',Validators.required]
    })
  }
  //paymentForm:FormGroup;
 
  constructor(private fb:FormBuilder){}
  
  processPayment(){
    if (this.paymentForm.invalid){
      alert('please fill alll fields correctly');
      return;
    }
    alert('success')
 console.log ('Payment Data: ' , this.paymentForm.value);
  }
 

  //TODO : Integrate with payment gateway
  
}
