import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

export interface ConfirmDialogData {
  title: string;
  message: string;
  cancelText?: string;
  confirmText?: string;
  isDangerous?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-out', style({ opacity: 0 }))
      ])
    ]),
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'scale(0.95)', opacity: 0 }),
        animate('200ms ease-out', style({ transform: 'scale(1)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'scale(0.95)', opacity: 0 }))
      ])
    ])
  ]
})
export class ConfirmDialogComponent implements OnInit {
  data = signal<ConfirmDialogData>({
    title: '¿Confirmar?',
    message: '¿Estás seguro?',
    cancelText: 'Cancelar',
    confirmText: 'Confirmar',
    isDangerous: false
  });

  isVisible = signal(false);
  resolveCallback: ((value: boolean) => void) | null = null;

  ngOnInit(): void {}

  show(config: ConfirmDialogData): Promise<boolean> {
    return new Promise((resolve) => {
      this.data.set({
        title: config.title,
        message: config.message,
        cancelText: config.cancelText || 'Cancelar',
        confirmText: config.confirmText || 'Confirmar',
        isDangerous: config.isDangerous || false
      });
      this.isVisible.set(true);
      this.resolveCallback = resolve;
    });
  }

  onConfirm(): void {
    if (this.resolveCallback) {
      this.resolveCallback(true);
    }
    this.close();
  }

  onCancel(): void {
    if (this.resolveCallback) {
      this.resolveCallback(false);
    }
    this.close();
  }

  close(): void {
    this.isVisible.set(false);
    this.resolveCallback = null;
  }
}
