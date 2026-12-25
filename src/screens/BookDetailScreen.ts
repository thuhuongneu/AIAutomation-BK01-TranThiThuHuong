import { AppScreen } from './AppScreen';

export class BookDetailScreen extends AppScreen {
  get backButton() {
    return this.byResourceId('book-back');
  }

  get newLabel() {
    return this.byText('NEW');
  }

  get authorLabel() {
    return this.byTextContains('Author');
  }
}
