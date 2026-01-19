import { ComponentFixture, TestBed } from '@angular/core/testing';

<<<<<<< HEAD
import { AdminComponent } from './admin';

describe('Admin', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
=======
import { Admin } from './admin';

describe('Admin', () => {
  let component: Admin;
  let fixture: ComponentFixture<Admin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Admin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Admin);
>>>>>>> 77c25858989f22c369489a4e39a6ccd639581aa8
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
