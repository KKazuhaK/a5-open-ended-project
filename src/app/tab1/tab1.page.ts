import { Component, OnInit } from '@angular/core';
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
  ingredientQuery = '';
  allIngredients: string[] = [];
  fridge: string[] = [];
  exactMatches: RecipeSummary[] = [];
  closeMatches: RecipeSummary[] = [];
  loading = false;
  error = '';

  constructor(private api: MealApiService, private storage: StorageService) {}

  async ngOnInit(): Promise<void> {
    [this.allIngredients, this.fridge] = await Promise.all([
      this.api.listIngredients(),
      this.storage.fridge.list()
    ]);
  }

  get suggestions(): string[] {
    const query = this.ingredientQuery.trim().toLowerCase();
    if (!query) return [];
    return this.allIngredients
      .filter(name => name.toLowerCase().includes(query) && !this.fridge.includes(name))
      .slice(0, 8);
  }

  async addIngredient(name: string): Promise<void> {
    const cleanName = name.trim();
    if (!cleanName || !this.allIngredients.includes(cleanName)) return;
    await this.storage.fridge.add(cleanName);
    this.fridge = await this.storage.fridge.list();
    this.ingredientQuery = '';
  }

  async removeIngredient(name: string): Promise<void> {
    await this.storage.fridge.remove(name);
    this.fridge = await this.storage.fridge.list();
  }

  async findRecipes(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const matches = await this.api.findByFridge(this.fridge);
      this.exactMatches = matches.filter(item => item.matched === this.fridge.length);
      this.closeMatches = matches.filter(item => item.matched !== this.fridge.length);
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Could not search recipes.';
    } finally {
      this.loading = false;
    }
  }

}
