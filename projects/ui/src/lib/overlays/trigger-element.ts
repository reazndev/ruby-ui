import { ElementRef, type Injector } from '@angular/core';

export function triggerElement(injector: Injector): HTMLElement | undefined {
  const trigger: ElementRef<HTMLElement> | null = injector.get(ElementRef<HTMLElement>, null);
  return trigger?.nativeElement;
}
