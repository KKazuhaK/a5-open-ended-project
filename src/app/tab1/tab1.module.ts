import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { AppHeaderComponent } from '../components/app-header/app-header.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Tab1Page } from './tab1.page';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';

import { Tab1PageRoutingModule } from './tab1-routing.module';
import { RecipeCardComponent } from '../components/recipe-card/recipe-card.component';
import { IngredientChipComponent } from '../components/ingredient-chip/ingredient-chip.component';
import { EmptyStateComponent } from '../components/empty-state/empty-state.component';

@NgModule({
  imports: [
    AppHeaderComponent,
    IonicModule,
    CommonModule,
    FormsModule,
    ExploreContainerComponentModule,
    Tab1PageRoutingModule,
    RecipeCardComponent,
    IngredientChipComponent,
    EmptyStateComponent
  ],
  declarations: [Tab1Page]
})
export class Tab1PageModule {}
