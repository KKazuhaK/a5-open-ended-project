import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { AppHeaderComponent } from '../components/app-header/app-header.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Tab3Page } from './tab3.page';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';

import { Tab3PageRoutingModule } from './tab3-routing.module';
import { RecipeCardComponent } from '../components/recipe-card/recipe-card.component';
import { EmptyStateComponent } from '../components/empty-state/empty-state.component';

@NgModule({
  imports: [
    AppHeaderComponent,
    IonicModule,
    CommonModule,
    FormsModule,
    // The improved-recipe cards link to the editor; RouterModule.forChild
    // in the routing module does not re-export the directives.
    RouterModule,
    ExploreContainerComponentModule,
    Tab3PageRoutingModule,
    RecipeCardComponent,
    EmptyStateComponent
  ],
  declarations: [Tab3Page]
})
export class Tab3PageModule {}
