import { Component, OnInit } from '@angular/core';
import { MealApiService } from '../services/meal-api.service';
import { RecipeSummary } from '../models/recipe';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  query = '';
  categories: string[] = [];
  recipes: RecipeSummary[] = [];
  loading = false;

  constructor(private api: MealApiService) {}

  async ngOnInit(): Promise<void> {
    this.categories = await this.api.listCategories();
  }

  async search(): Promise<void> {
    if (!this.query.trim()) return;
    this.loading = true;
    try { this.recipes = await this.api.searchByName(this.query); }
    finally { this.loading = false; }
  }

  async browse(category: string): Promise<void> {
    this.loading = true;
    try { this.recipes = await this.api.filterByCategory(category); }
    finally { this.loading = false; }
  }

}
