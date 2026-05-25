import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({
  selector: '[appHighlightOnHover]',
  standalone: true
})
export class HighlightOnHoverDirective {
  @HostBinding('class.highlight')
  private isHighlighted = false;

  @HostListener('mouseenter')
  handleEnter() {
    this.isHighlighted = true;
  }

  @HostListener('mouseleave')
  handleLeave() {
    this.isHighlighted = false;
  }
}
