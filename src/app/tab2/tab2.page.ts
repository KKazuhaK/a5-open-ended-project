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
  readonly activeCategory = signal('');
  readonly recipes = signal<RecipeSummary[]>([]);
  readonly loading = signal(false);

  /**
   * Counts requests so a slow response for "chi" cannot land after the one
   * for "chicken" and overwrite it.
   */
  private requestId = 0;

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.api.listCategories());
  }

  /** Bound to the searchbar's ionInput, which Ionic debounces (see template). */
  async search(): Promise<void> {
    const term = this.query().trim();
    this.activeCategory.set('');
    if (!term) {
      this.recipes.set([]);
      return;
    }
    await this.load(() => this.api.searchByName(term));
  }

  async browse(category: string): Promise<void> {
    this.query.set('');
    this.activeCategory.set(category);
    await this.load(() => this.api.filterByCategory(category));
  }

  private async load(fetch: () => Promise<RecipeSummary[]>): Promise<void> {
    const id = ++this.requestId;
    this.loading.set(true);
    try {
      const results = await fetch();
      if (id === this.requestId) this.recipes.set(results);
    } finally {
      if (id === this.requestId) this.loading.set(false);
    }
  }
}
