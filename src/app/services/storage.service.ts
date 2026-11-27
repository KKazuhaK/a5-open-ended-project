import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { MyRecipe, Recipe } from '../models/recipe';

interface FridgeRow {
  name: string;
  addedAt: number;
}

class AppDatabase extends Dexie {
  fridgeRows!: Table<FridgeRow, string>;
  favoritesRows!: Table<Recipe, string>;
  myRecipeRows!: Table<MyRecipe, string>;
  cacheRows!: Table<Recipe, string>;

  constructor() {
    super('CookingAssistant');
    this.version(1).stores({
      fridgeRows: 'name, addedAt',
      favoritesRows: 'id',
      myRecipeRows: 'id, baseId, updatedAt',
      cacheRows: 'id'
    });
  }
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly db = new AppDatabase();

  readonly fridge = {
    list: async (): Promise<string[]> =>
      (await this.db.fridgeRows.orderBy('addedAt').toArray()).map(row => row.name),
    add: async (name: string): Promise<void> => {
      const cleanName = name.trim();
      if (cleanName) await this.db.fridgeRows.put({ name: cleanName, addedAt: Date.now() });
    },
    remove: async (name: string): Promise<void> =>
      await this.db.fridgeRows.delete(name)
  };

  readonly favorites = {
    list: async (): Promise<Recipe[]> =>
      await this.db.favoritesRows.toArray(),
    toggle: async (recipe: Recipe): Promise<boolean> => {
      const existing = await this.db.favoritesRows.get(recipe.id);
      if (existing) {
        await this.db.favoritesRows.delete(recipe.id);
        return false;
      }
      await this.db.favoritesRows.put(recipe);
      return true;
    },
    has: async (id: string): Promise<boolean> =>
      !!(await this.db.favoritesRows.get(id))
  };

  readonly myRecipes = {
    list: async (): Promise<MyRecipe[]> =>
      await this.db.myRecipeRows.orderBy('updatedAt').reverse().toArray(),
    get: async (id: string): Promise<MyRecipe | undefined> =>
      await this.db.myRecipeRows.get(id),
    save: async (recipe: MyRecipe): Promise<void> => {
      await this.db.myRecipeRows.put(recipe);
    },
    remove: async (id: string): Promise<void> =>
      await this.db.myRecipeRows.delete(id)
  };

  readonly cache = {
    get: async (id: string): Promise<Recipe | undefined> =>
      await this.db.cacheRows.get(id),
    put: async (recipe: Recipe): Promise<void> => {
      await this.db.cacheRows.put(recipe);
    }
  };
}
