import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RideDispo } from './ride-dispo';

describe('RideDispo', () => {
  let component: RideDispo;
  let fixture: ComponentFixture<RideDispo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RideDispo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RideDispo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
