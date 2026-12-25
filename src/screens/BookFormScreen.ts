import { AppScreen } from './AppScreen';

/** Form Modify book và hộp thoại Confirm delete. */
export class BookFormScreen extends AppScreen {
  get nameInput() {
    return this.byResourceId('book-form-name');
  }

  get deleteButton() {
    return this.byResourceId('book-form-delete');
  }

  get dialogTitle() {
    return this.byText('Confirm delete');
  }

  get dialogMessage() {
    return this.byTextContains('Do you want delete');
  }

  get dialogCancel() {
    return this.byResourceId('dialog-delete-cancel');
  }

  get dialogDelete() {
    return this.byResourceId('dialog-delete-action');
  }

  get deletedToast() {
    return this.byTextContains('Deleted successfully');
  }

  async openDeleteDialog(): Promise<void> {
    await this.scrollTo(this.deleteButton, 'nút Delete');
    await this.tap(this.deleteButton, 'nút Delete');
  }
}
