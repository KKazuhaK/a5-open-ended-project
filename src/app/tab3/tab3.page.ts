import { Component, OnInit } from '@angular/core';
import { StorageService } from '../services/storage.service';
import { MyRecipe, Recipe } from '../models/recipe';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page implements OnInit {
  segment: 'favorites' | 'mine' = 'favorites';
  favorites: Recipe[] = [];
  myRecipes: MyRecipe[] = [];

  constructor(private storage: StorageService) {}

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    [this.favorites, this.myRecipes] = await Promise.all([
      this.storage.favorites.list(),
      this.storage.myRecipes.list()
    ]);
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
