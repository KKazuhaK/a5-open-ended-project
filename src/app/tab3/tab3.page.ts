import { Component, OnInit, inject, signal } from '@angular/core';
import { StorageService } from '../services/storage.service';
import { MyRecipe, Recipe } from '../models/recipe';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page implements OnInit {
  private readonly storage = inject(StorageService);

  // Signals: both lists are read from IndexedDB after the first render.
  readonly segment = signal<'favorites' | 'mine'>('favorites');
  readonly favorites = signal<Recipe[]>([]);
  readonly myRecipes = signal<MyRecipe[]>([]);

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  /** Also re-run after a delete, so the list matches storage. */
  async load(): Promise<void> {
    const [favorites, myRecipes] = await Promise.all([
      this.storage.favorites.list(),
      this.storage.myRecipes.list()
    ]);
    this.favorites.set(favorites);
    this.myRecipes.set(myRecipes);
  }

  async removeFavorite(recipe: Recipe): Promise<void> {
    await this.storage.favorites.toggle(recipe);
    await this.load();
  }

  async removeMine(recipe: MyRecipe): Promise<void> {
    await this.storage.myRecipes.remove(recipe.id);
    await this.load();
  }
}
