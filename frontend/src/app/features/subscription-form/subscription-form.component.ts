import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SubscriptionService } from '../../core/services/subscription.service';
import { Subscription, CATEGORIES } from '../../core/models/subscription.model';

@Component({
  selector: 'app-subscription-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './subscription-form.component.html',
  styleUrl: './subscription-form.component.scss'
})
export class SubscriptionFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private subscriptionService = inject(SubscriptionService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form!: FormGroup;
  categories = CATEGORIES;
  isSubmitting = false;
  isEditMode = false;
  editingId: number | null = null;
  billingCycles = [
    { value: 'monthly', label: 'Mensual' },
    { value: 'annual', label: 'Anual' }
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      billingCycle: ['monthly', Validators.required],
      category: ['software', Validators.required],
      nextPaymentDate: ['', Validators.required],
      color: ['#0056D2']
    });

    // Detectar si es modo edición
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.editingId = +id;
      this.loadSubscription(this.editingId);
    }
  }

  loadSubscription(id: number): void {
    this.subscriptionService.getById(id).subscribe({
      next: (subscription) => {
        this.form.patchValue({
          name: subscription.name,
          price: subscription.price,
          billingCycle: subscription.billingCycle,
          category: subscription.category,
          nextPaymentDate: subscription.nextPaymentDate.split('T')[0], // Formato YYYY-MM-DD
          color: subscription.color
        });
      },
      error: (err) => {
        console.error('Error cargando suscripción:', err);
        this.router.navigate(['/subscriptions']);
      }
    });
  }

  get name() {
    return this.form.get('name');
  }

  get price() {
    return this.form.get('price');
  }

  get billingCycle() {
    return this.form.get('billingCycle');
  }

  get category() {
    return this.form.get('category');
  }

  get nextPaymentDate() {
    return this.form.get('nextPaymentDate');
  }

  get color() {
    return this.form.get('color');
  }

  getCategoryLabel(value: string): string {
    return this.categories.find(c => c.value === value)?.label || value;
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    const formValue = this.form.value;
    
    const payload: Omit<Subscription, 'id' | 'createdAt'> = {
      name: formValue.name,
      price: parseFloat(formValue.price),
      billingCycle: formValue.billingCycle,
      category: formValue.category,
      nextPaymentDate: formValue.nextPaymentDate,
      color: formValue.color || '#0056D2',
      icon: this.getIconForCategory(formValue.category),
      status: 'active'
    };

    if (this.isEditMode && this.editingId) {
      this.subscriptionService.update(this.editingId, payload).subscribe({
        next: () => {
          this.router.navigate(['/subscriptions']);
        },
        error: (err) => {
          console.error('Error actualizando suscripción:', err);
          this.isSubmitting = false;
        }
      });
    } else {
      this.subscriptionService.create(payload).subscribe({
        next: () => {
          this.router.navigate(['/subscriptions']);
        },
        error: (err) => {
          console.error('Error creando suscripción:', err);
          this.isSubmitting = false;
        }
      });
    }
  }

  private getIconForCategory(category: string): string {
    const iconMap: Record<string, string> = {
      entertainment: 'movie',
      software: 'code',
      utilities: 'build',
      lifestyle: 'favorite'
    };
    return iconMap[category] || 'subscriptions';
  }

  onCancel(): void {
    this.router.navigate(['/subscriptions']);
  }
}
