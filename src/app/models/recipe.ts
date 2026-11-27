export interface Ingredient {
  name: string;
  measure: string;
}

export interface Recipe {
  id: string;
  title: string;
  thumb: string;
  category?: string;
  area?: string;
  ingredients: Ingredient[];
  steps: string[];
  source: 'api' | 'mine';
}

export interface MyRecipe extends Recipe {
  baseId: string;
  notes: string;
  rating: 1 | 2 | 3 | 4 | 5;
  updatedAt: number;
}

export interface RecipeSummary {
  id: string;
  title: string;
  thumb: string;
  matched?: number;
  total?: number;
}
