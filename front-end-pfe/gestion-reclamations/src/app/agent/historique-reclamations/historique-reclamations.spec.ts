import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoriqueReclamations } from './historique-reclamations';

describe('HistoriqueReclamations', () => {
  let component: HistoriqueReclamations;
  let fixture: ComponentFixture<HistoriqueReclamations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoriqueReclamations]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistoriqueReclamations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
