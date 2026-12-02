import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';
import { Recipe, RecipeSummary } from '../models/recipe';

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  [key: string]: string | undefined;
}

@Injectable({ providedIn: 'root' })
export class MealApiService {
  private readonly baseUrl = 'https://www.themealdb.com/api/json/v1/1';

  private readonly storage = inject(StorageService);

  async listIngredients(): Promise<string[]> {
    const data = await this.fetchJson<{ meals: Array<{ strIngredient: string }> }>(
      `${this.baseUrl}/list.php?i=list`
    );
    return (data.meals ?? [])
      .map(meal => meal.strIngredient?.trim())
      .filter((name): name is string => !!name)
      .sort((a, b) => a.localeCompare(b));
  }

  async searchByName(q: string): Promise<RecipeSummary[]> {
    const term = q.trim();
    if (!term) return [];
    const data = await this.fetchJson<{ meals: MealDbMeal[] | null }>(
      `${this.baseUrl}/search.php?s=${encodeURIComponent(term)}`
    );
    return (data.meals ?? []).map(meal => this.toSummary(meal));
  }

  async listCategories(): Promise<string[]> {
    const data = await this.fetchJson<{ categories: Array<{ strCategory: string }> }>(
      `${this.baseUrl}/categories.php`
    );
    return (data.categories ?? []).map(category => category.strCategory).filter(Boolean);
  }

  async filterByCategory(c: string): Promise<RecipeSummary[]> {
    const data = await this.fetchJson<{ meals: MealDbMeal[] | null }>(
      `${this.baseUrl}/filter.php?c=${encodeURIComponent(c)}`
    );
    return (data.meals ?? []).map(meal => this.toSummary(meal));
  }

  async findByFridge(names: string[]): Promise<RecipeSummary[]> {
    const cleanNames = [...new Set(names.map(name => name.trim()).filter(Boolean))];
    if (!cleanNames.length) return [];

    const results = await Promise.all(
      cleanNames.map(name =>
        this.fetchJson<{ meals: MealDbMeal[] | null }>(
          `${this.baseUrl}/filter.php?i=${encodeURIComponent(name.replace(/\s+/g, '_'))}`
        )
      )
    );

    const counts = new Map<string, number>();
    const summariesById = new Map<string, RecipeSummary>();
    for (const result of results) {
      for (const meal of result.meals ?? []) {
        counts.set(meal.idMeal, (counts.get(meal.idMeal) ?? 0) + 1);
        summariesById.set(meal.idMeal, this.toSummary(meal));
      }
    }

    const summaries: RecipeSummary[] = [];
    for (const [id, matched] of counts) {
      if (matched >= cleanNames.length - 1 && summariesById.has(id)) {
        summaries.push({
          ...summariesById.get(id)!,
          matched,
          total: cleanNames.length
        });
      }
    }
    return summaries.sort((a, b) =>
      (b.matched ?? 0) - (a.matched ?? 0) ||
      a.title.localeCompare(b.title)
    );
  }

  async lookup(id: string): Promise<Recipe> {
    const cached = await this.storage.cache.get(id);
    if (cached) return cached;

    const data = await this.fetchJson<{ meals: MealDbMeal[] | null }>(
      `${this.baseUrl}/lookup.php?i=${encodeURIComponent(id)}`
    );
    const meal = data.meals?.[0];
    if (!meal) throw new Error('Recipe not found.');
    const recipe = this.toRecipe(meal);
    await this.storage.cache.put(recipe);
    return recipe;
  }

  getStepDurationMinutes(step: string): number | undefined {
    const match = step.match(/(\d+)\s*(?:-\s*\d+\s*)?(min|minute|hour|hr|sec)/i);
    if (!match) return undefined;
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    if (unit.startsWith('hour') || unit === 'hr') return amount * 60;
    if (unit.startsWith('sec')) return amount / 60;
    return amount;
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`TheMealDB request failed (${response.status}).`);
    return await response.json() as T;
  }

  private toSummary(meal: MealDbMeal): RecipeSummary {
    return {
      id: meal.idMeal,
      title: meal.strMeal,
      thumb: meal.strMealThumb
    };
  }

  private toRecipe(meal: MealDbMeal): Recipe {
    const ingredients: Recipe['ingredients'] = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`]?.trim();
      if (!name) continue;
      const measure = meal[`strMeasure${i}`]?.trim() ?? '';
      ingredients.push({ name, measure });
    }

    return {
      id: meal.idMeal,
      title: meal.strMeal,
      thumb: meal.strMealThumb,
      category: meal.strCategory,
      area: meal.strArea,
      ingredients,
      steps: this.splitInstructions(meal.strInstructions ?? ''),
      source: 'api'
    };
  }

  private splitInstructions(instructions: string): string[] {
    const lines = instructions
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !/^step\s*\d+[\s.):-]*$/i.test(line));

    if (lines.length > 1) return lines;
    return (instructions.match(/[^.!?]+[.!?]?/g) ?? [instructions])
      .map(step => step.trim())
      .filter(Boolean);
  }
}
