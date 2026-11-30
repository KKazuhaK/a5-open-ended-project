import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { AppHeaderComponent } from '../components/app-header/app-header.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Tab2Page } from './tab2.page';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';

import { Tab2PageRoutingModule } from './tab2-routing.module';
import { RecipeCardComponent } from '../components/recipe-card/recipe-card.component';
import { EmptyStateComponent } from '../components/empty-state/empty-state.component';

@NgModule({
  imports: [
    AppHeaderComponent,
    IonicModule,
    CommonModule,
    FormsModule,
    ExploreContainerComponentModule,
    Tab2PageRoutingModule,
    RecipeCardComponent,
    EmptyStateComponent
  ],
  declarations: [Tab2Page]
})
export class Tab2PageModule {}
