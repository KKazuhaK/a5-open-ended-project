import { Component, ElementRef, OnInit, computed, inject, signal } from '@angular/core';
import { MealApiService } from '../services/meal-api.service';
import { StorageService } from '../services/storage.service';
import { RecipeSummary } from '../models/recipe';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit {
  private readonly api = inject(MealApiService);
  private readonly storage = inject(StorageService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // Signals, not plain fields: the app runs without zone.js, so a value that
  // arrives from an await has to tell the view about itself.
  readonly ingredientQuery = signal('');
  readonly allIngredients = signal<string[]>([]);
  readonly fridge = signal<string[]>([]);
  readonly exactMatches = signal<RecipeSummary[]>([]);
  readonly closeMatches = signal<RecipeSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  /** Autocomplete is limited to names TheMealDB actually indexes. */
  readonly suggestions = computed(() => {
    const query = this.ingredientQuery().trim().toLowerCase();
    if (!query) return [];
    const fridge = this.fridge();
    return this.allIngredients()
      .filter(name => name.toLowerCase().includes(query) && !fridge.includes(name))
      .slice(0, 8);
  });

  readonly hasResults = computed(() => !!this.exactMatches().length || !!this.closeMatches().length);

  async ngOnInit(): Promise<void> {
    const [allIngredients, fridge] = await Promise.all([
      this.api.listIngredients(),
      this.storage.fridge.list()
    ]);
    this.allIngredients.set(allIngredients);
    this.fridge.set(fridge);
  }

  async addIngredient(name: string): Promise<void> {
    const cleanName = name.trim();
    if (!cleanName || !this.allIngredients().includes(cleanName)) return;
    await this.storage.fridge.add(cleanName);
    this.fridge.set(await this.storage.fridge.list());
    this.ingredientQuery.set('');
  }

  async removeIngredient(name: string): Promise<void> {
    // Removing a chip destroys the focused element. For keyboard and
    // VoiceOver users, move focus to the chip that takes its place (or the
    // search field once the fridge is empty) instead of losing it to <body>.
    const removedFocus = !!document.activeElement?.closest('app-ingredient-chip');
    const index = this.fridge().indexOf(name);
    await this.storage.fridge.remove(name);
    this.fridge.set(await this.storage.fridge.list());
    if (!removedFocus) return;
    setTimeout(() => {
      const chips = this.host.nativeElement.querySelectorAll<HTMLElement>('app-ingredient-chip ion-chip');
      const next = chips[Math.min(index, chips.length - 1)];
      if (next) next.focus();
      else void this.host.nativeElement.querySelector<HTMLIonSearchbarElement>('ion-searchbar')?.setFocus();
    });
  }

  async findRecipes(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const fridge = this.fridge();
      const matches = await this.api.findByFridge(fridge);
      this.exactMatches.set(matches.filter(item => item.matched === fridge.length));
      this.closeMatches.set(matches.filter(item => item.matched !== fridge.length));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not search recipes.');
    } finally {
      this.loading.set(false);
    }
  }
}
