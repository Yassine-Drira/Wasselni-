import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultRide } from './consult-ride';

describe('ConsultRide', () => {
  let component: ConsultRide;
  let fixture: ComponentFixture<ConsultRide>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultRide]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultRide);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
