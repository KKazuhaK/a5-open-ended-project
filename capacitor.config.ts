import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'edu.uci.in4matx133.cookingassistant',
  appName: 'Cooking Assistant',
  webDir: 'www',
  plugins: {
    Keyboard: {
      // Keep the web view full height and shrink only ion-app. With the
      // default "native" mode the web view itself shrinks, and the black
      // window behind it shows around the keyboard's rounded corners.
      resize: KeyboardResize.Ionic
    }
  }
};

export default config;
