import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {
  @Input() title = 'Nada por aquí';
  @Input() description = 'No hay contenido disponible en este momento.';
  @Input() icon = 'inbox';
  @Input() actionText?: string;
  @Output() action = new EventEmitter<void>();

  handleAction(): void {
    this.action.emit();
  }
}
