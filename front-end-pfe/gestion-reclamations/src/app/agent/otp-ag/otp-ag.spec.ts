import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OtpAg } from './otp-ag';

describe('OtpAg', () => {
  let component: OtpAg;
  let fixture: ComponentFixture<OtpAg>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OtpAg]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OtpAg);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
