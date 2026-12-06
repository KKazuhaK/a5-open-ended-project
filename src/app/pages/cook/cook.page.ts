import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { MealApiService } from '../../services/meal-api.service';
import { StorageService } from '../../services/storage.service';
import { CookFeedbackService } from '../../services/cook-feedback.service';
import { Recipe } from '../../models/recipe';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { StepTimerComponent } from '../../components/step-timer/step-timer.component';

/** Below this horizontal travel a drag is treated as a tap, not a swipe. */
const SWIPE_THRESHOLD_PX = 60;

/**
 * Cooking mode: one step per screen.
 *
 * Design brief: the cook's hands are wet or greasy and the phone is propped up
 * across the counter. So there is one instruction at a time in large type, the
 * next/previous controls are full-width buttons rather than small arrows, and
 * the screen is held awake for as long as this page is open.
 *
 * State is held in signals because the app runs without zone.js: values that
 * arrive from an await would otherwise never reach the view.
 */
@Component({
  selector: 'app-cook',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, AppHeaderComponent, StepTimerComponent],
  template: `
    <app-header
      [title]="recipe()?.title ?? 'Cooking'"
      [backHref]="'/recipe/' + recipeId"
      [showSettings]="false"></app-header>

    <!--
      scrollY="false": the page itself never scrolls, so the timer cannot be
      pushed below the fold by a long instruction. Only the step text scrolls,
      inside its own box.
    -->
    <ion-content
      class="cook"
      [scrollY]="false"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)">
      @if (recipe(); as loaded) {
        <div class="step-wrap">
          <ion-progress-bar [value]="progress()" aria-hidden="true"></ion-progress-bar>
          <p class="counter">Step {{ stepIndex() + 1 }} of {{ steps().length }}</p>

          <!--
            The live region carries the whole step so VoiceOver reads the new
            instruction when the cook moves on, without them hunting for it.
          -->
          <div class="step" role="region" aria-live="polite" aria-atomic="true">
            <p>Step {{ stepIndex() + 1 }} of {{ steps().length }}: {{ currentStep() }}</p>
          </div>

          @if (stepMinutes(); as minutes) {
            <app-step-timer [minutes]="minutes" [stepIndex]="stepIndex()"></app-step-timer>
          }
        </div>
      } @else {
        <div class="loading">
          @if (error()) {
            <ion-text color="danger"><p>{{ error() }}</p></ion-text>
          } @else {
            <ion-spinner name="crescent" aria-label="Loading recipe"></ion-spinner>
          }
        </div>
      }
    </ion-content>

    @if (recipe()) {
      <ion-footer>
        <ion-toolbar>
          <div class="nav">
            <ion-button
              fill="outline"
              [disabled]="stepIndex() === 0"
              (click)="previous()"
              aria-label="Previous step">
              <ion-icon slot="start" name="chevron-back" aria-hidden="true"></ion-icon>
              Back
            </ion-button>
            @if (stepIndex() < steps().length - 1) {
              <ion-button (click)="next()" aria-label="Next step">
                Next
                <ion-icon slot="end" name="chevron-forward" aria-hidden="true"></ion-icon>
              </ion-button>
            } @else {
              <ion-button
                color="secondary"
                [routerLink]="['/recipe', recipeId]"
                aria-label="Finish cooking">
                Finish
                <ion-icon slot="end" name="checkmark" aria-hidden="true"></ion-icon>
              </ion-button>
            }
          </div>
          <p class="hint">Swipe left or right to move between steps.</p>
        </ion-toolbar>
      </ion-footer>
    }
  `,
  styles: [`
    /* Fills the content box exactly: the step text takes what is left and
       scrolls inside itself, so the timer keeps its place on screen. */
    .step-wrap {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: 0 20px 12px;
      box-sizing: border-box;
    }
    /* Runs edge to edge across the wrap's 20px side padding. Ionic sets
       width: 100% on the bar, so the width must grow by the same 40px or the
       negative margins only shift it left and the right end stops short. */
    .step-wrap ion-progress-bar {
      margin: 0 -20px;
      width: calc(100% + 40px);
      flex: 0 0 auto;
    }
    .step {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    app-step-timer { flex: 0 0 auto; }
    .counter {
      font-size: 0.9rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ion-color-primary);
      font-weight: 700;
      margin: 8px 0 4px;
    }
    .step p {
      font-size: 1.45rem;
      line-height: 1.5;
      margin: 0 0 16px;
    }
    .nav {
      display: flex;
      gap: 12px;
      padding: 4px 12px 0;
    }
    .nav ion-button { flex: 1; }
    .hint {
      text-align: center;
      font-size: 0.8rem;
      color: var(--ion-color-medium);
      margin: 4px 0 2px;
    }
    .loading { display: grid; place-items: center; padding: 48px 16px; }
  `]
})
export class CookPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(MealApiService);
  private readonly storage = inject(StorageService);
  private readonly feedback = inject(CookFeedbackService);

  recipeId = '';
  readonly recipe = signal<Recipe | undefined>(undefined);
  readonly steps = signal<string[]>([]);
  readonly stepIndex = signal(0);
  readonly error = signal('');

  readonly currentStep = computed(() => this.steps()[this.stepIndex()] ?? '');
  readonly progress = computed(() =>
    this.steps().length ? (this.stepIndex() + 1) / this.steps().length : 0
  );
  /** Minutes mentioned in the current step, if any. */
  readonly stepMinutes = computed(() => {
    const step = this.currentStep();
    return step ? this.api.getStepDurationMinutes(step) : undefined;
  });

  private touchStartX?: number;

  async ngOnInit(): Promise<void> {
    this.recipeId = this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.recipeId) {
      this.error.set('No recipe to cook.');
      return;
    }
    try {
      // An improved recipe lives only in IndexedDB; anything else comes from
      // the API layer, which serves its own cache first so a recipe already
      // opened once still cooks with no network.
      const recipe = this.recipeId.startsWith('my-')
        ? await this.storage.myRecipes.get(this.recipeId)
        : await this.api.lookup(this.recipeId);
      if (!recipe) throw new Error('Recipe not found.');
      this.steps.set(recipe.steps.length ? recipe.steps : ['No steps for this recipe.']);
      this.recipe.set(recipe);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load this recipe.');
    }
  }

  /** Ionic lifecycle: the screen stays on only while this page is showing. */
  ionViewDidEnter(): void {
    void this.feedback.keepAwake(true);
  }

  ionViewWillLeave(): void {
    void this.feedback.keepAwake(false);
  }

  ngOnDestroy(): void {
    void this.feedback.keepAwake(false);
  }

  next(): void {
    if (this.stepIndex() < this.steps().length - 1) this.stepIndex.update(index => index + 1);
  }

  previous(): void {
    if (this.stepIndex() > 0) this.stepIndex.update(index => index - 1);
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX;
  }

  /**
   * Swiping is a shortcut, never the only way through: with VoiceOver on, iOS
   * takes single-finger swipes for focus navigation, so the Back / Next
   * buttons stay the primary control.
   */
  onTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === undefined) return;
    const deltaX = (event.changedTouches[0]?.clientX ?? this.touchStartX) - this.touchStartX;
    this.touchStartX = undefined;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    deltaX < 0 ? this.next() : this.previous();
  }
}
