import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { Subscription } from '../../core/models/subscription.model';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-subscription-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './subscription-detail.component.html',
  styleUrl: './subscription-detail.component.scss',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class SubscriptionDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private subscriptionService = inject(SubscriptionService);

  subscription = signal<Subscription | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  get sub(): Subscription {
    return this.subscription()!;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadSubscription(id);
    } else {
      this.error.set('ID de suscripción inválido');
      this.isLoading.set(false);
    }
  }

  loadSubscription(id: number): void {
    this.subscriptionService.getById(id).subscribe({
      next: (data) => {
        this.subscription.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar la suscripción');
        this.isLoading.set(false);
        console.error('Error loading subscription:', err);
      }
    });
  }

  onEdit(): void {
    const id = this.subscription()?.id;
    if (id) {
      this.router.navigate(['/subscriptions/edit', id]);
    }
  }

  onDelete(): void {
    const sub = this.subscription();
    if (sub) {
      if (confirm(`¿Estás seguro de que deseas eliminar "${sub.name}"? Esta acción no se puede deshacer.`)) {
        this.subscriptionService.delete(sub.id).subscribe({
          next: () => {
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Error deleting subscription:', err);
          }
        });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
