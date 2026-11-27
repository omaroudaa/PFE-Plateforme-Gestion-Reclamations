import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuivreReclamation } from './suivre-reclamation';

describe('SuivreReclamation', () => {
  let component: SuivreReclamation;
  let fixture: ComponentFixture<SuivreReclamation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuivreReclamation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuivreReclamation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
