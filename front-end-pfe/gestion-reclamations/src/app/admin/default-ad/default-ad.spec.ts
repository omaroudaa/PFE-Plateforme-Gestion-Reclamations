import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultAd } from './default-ad';

describe('DefaultAd', () => {
  let component: DefaultAd;
  let fixture: ComponentFixture<DefaultAd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultAd]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultAd);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
