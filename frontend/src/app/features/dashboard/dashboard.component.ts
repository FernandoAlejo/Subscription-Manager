import { Component, OnInit, ViewChild, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { SubscriptionService } from '../../core/services/subscription.service';
import { Subscription, SubscriptionStats } from '../../core/models/subscription.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { MonthlySummaryComponent } from './components/monthly-summary/monthly-summary.component';
import { UpcomingRenewalsComponent } from './components/upcoming-renewals/upcoming-renewals.component';
import { SubscriptionCardComponent } from './components/subscription-card/subscription-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ConfirmDialogComponent,
    EmptyStateComponent,
    MonthlySummaryComponent,
    UpcomingRenewalsComponent,
    SubscriptionCardComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  animations: [
    trigger('cardAnimation', [
      transition(':enter', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger(100, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ]),
      transition(':leave', [
        query(':leave', [
          animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' }))
        ], { optional: true })
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit {
  private subscriptionService = inject(SubscriptionService);
  private router = inject(Router);

  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  // === Signals para estado reactivo ===
  subscriptions = signal<Subscription[]>([]);
  stats = signal<SubscriptionStats>({ totalMonthly: 0, count: 0, annualProjection: 0 });
  isLoading = signal(true);

  // === Signals para filtros ===
  searchTerm = signal('');
  selectedCategory = signal<Subscription['category'] | 'all'>('all');
  sortByPrice = signal(false);
  sortOrder = signal<'asc' | 'desc'>('asc');

  // === Computed signals ===
  activeSubscriptions = computed(() => {
    let subs = this.subscriptions().filter(s => s.status === 'active');

    if (this.searchTerm()) {
      subs = subs.filter(s => s.name.toLowerCase().includes(this.searchTerm().toLowerCase()));
    }

    if (this.selectedCategory() !== 'all') {
      subs = subs.filter(s => s.category === this.selectedCategory());
    }

    if (this.sortByPrice()) {
      subs.sort((a, b) => (a.price - b.price) * (this.sortOrder() === 'asc' ? 1 : -1));
    } else {
      subs.sort((a, b) => a.name.localeCompare(b.name));
    }

    return subs;
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.subscriptionService.getAll().subscribe({
      next: (data) => this.subscriptions.set(data),
      error: (err) => console.error('Error cargando suscripciones:', err),
    });
    this.subscriptionService.getStats().subscribe({
      next: (data) => this.stats.set(data),
      error: (err) => console.error('Error cargando estadisticas:', err),
      complete: () => this.isLoading.set(false),
    });
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  setCategory(category: Subscription['category'] | 'all'): void {
    this.selectedCategory.set(category);
  }

  toggleSortByPrice(): void {
    this.sortByPrice.set(!this.sortByPrice());
    if (this.sortByPrice()) {
      this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
    }
  }

  handleEdit(subscription: Subscription): void {
    this.router.navigate(['/subscriptions', subscription.id, 'edit']);
  }

  handleView(subscription: Subscription): void {
    this.router.navigate(['/subscriptions', subscription.id]);
  }

  handleToggleStatus(subscription: Subscription): void {
    const nextStatus = subscription.status === 'active' ? 'paused' : 'active';
    this.subscriptionService.update(subscription.id, { status: nextStatus }).subscribe({
      next: () => {
        this.loadData();
      },
      error: (err) => {
        console.error('Error actualizando estado de suscripción:', err);
      }
    });
  }

  async handleDelete(subscription: Subscription): Promise<void> {
    const confirmed = await this.confirmDialog.show({
      title: 'Eliminar suscripción',
      message: `¿Estás seguro de que deseas eliminar "${subscription.name}"? Esta acción no se puede deshacer.`,
      cancelText: 'Cancelar',
      confirmText: 'Eliminar',
      isDangerous: true
    });

    if (confirmed) {
      this.subscriptionService.delete(subscription.id).subscribe({
        next: () => {
          this.loadData(); // Recargar datos después de eliminar
        },
        error: (err) => {
          console.error('Error eliminando suscripción:', err);
        }
      });
    }
  }
}
