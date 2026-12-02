import { Component, OnInit, inject, signal } from '@angular/core';
import { MealApiService } from '../services/meal-api.service';
import { RecipeSummary } from '../models/recipe';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  private readonly api = inject(MealApiService);

  // Signals: without zone.js, results assigned after an await never render.
  readonly query = signal('');
  readonly categories = signal<string[]>([]);
  readonly recipes = signal<RecipeSummary[]>([]);
  readonly loading = signal(false);

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.api.listCategories());
  }

  async search(): Promise<void> {
    if (!this.query().trim()) return;
    this.loading.set(true);
    try {
      this.recipes.set(await this.api.searchByName(this.query()));
    } finally {
      this.loading.set(false);
    }
  }

  async browse(category: string): Promise<void> {
    this.loading.set(true);
    try {
      this.recipes.set(await this.api.filterByCategory(category));
    } finally {
      this.loading.set(false);
    }
  }
}
