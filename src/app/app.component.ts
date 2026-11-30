import { Component } from '@angular/core';
import { SettingsService } from './services/settings.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(settings: SettingsService) {
    // Apply the saved large-text / high-contrast choices before the first page
    // paints, so the app never flashes the default sizing.
    void settings.load();
  }
}
