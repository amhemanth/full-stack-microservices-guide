import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HighlightOnHoverDirective } from './highlight-on-hover.directive';

@Component({
  standalone: true,
  imports: [HighlightOnHoverDirective],
  template: `<div appHighlightOnHover>Hover me</div>`
})
class HostComponent {}

describe('HighlightOnHoverDirective (Lab TODO)', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('adds highlight class on enter and removes on leave', () => {
    const div = fixture.debugElement.query(By.directive(HighlightOnHoverDirective));

    div.triggerEventHandler('mouseenter');
    fixture.detectChanges();
    expect(div.nativeElement.classList).toContain('highlight');

    div.triggerEventHandler('mouseleave');
    fixture.detectChanges();
    expect(div.nativeElement.classList).not.toContain('highlight');
  });
});
