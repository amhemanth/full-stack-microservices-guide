import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({
  selector: '[appHighlightOnHover]',
  standalone: true
})
export class HighlightOnHoverDirective {
  @HostBinding('class.highlight') private isHighlighted = false;

  @HostListener('mouseenter')
  handleEnter() {
    // TODO: toggle the highlight class when the pointer enters
  }

  @HostListener('mouseleave')
  handleLeave() {
    // TODO: remove the highlight class when the pointer leaves
  }
}
