import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginAdmn } from './login-admn';

describe('LoginAdmn', () => {
  let component: LoginAdmn;
  let fixture: ComponentFixture<LoginAdmn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginAdmn]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginAdmn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
