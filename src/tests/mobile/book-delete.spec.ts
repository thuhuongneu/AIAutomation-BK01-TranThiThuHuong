import { test, expect } from '../../fixtures/mobile.fixture';
import { describeBookMobile } from '../../utils/book-mobile.meta';
import { expectShown } from '../../utils/mobile-assertions';

/* Chỉ bấm Delete thật trên sách mồ côi do chính test tạo (TC_188). */
test.describe('BOOK · Android · Xoá sách', () => {
  test.beforeEach(async ({ signedInApp, bookList }) => {
    await test.step(`Arrange: ${signedInApp.name} mở tab Book`, () => bookList.open());
  });

  test('BK_BOOK_TC_146 — bấm Cancel trong hộp Confirm delete thì sách còn nguyên', { tag: ['@Android', '@Smoke', '@CriticalPath'] }, async ({
    createBook,
    bookList,
    bookForm,
  }) => {
    await describeBookMobile('BK_BOOK_TC_146', 'Bấm Cancel trong hộp Confirm delete thì sách không bị xoá', 'critical');
    const book = await test.step('Arrange: Tạo SM-A qua API, mở form Modify', async () => {
      const created = await createBook('tc146');
      await bookList.openFilter();
      await bookList.search(created.name);
      await bookList.waitForResult(/of 1 books/);
      await bookList.scrollTo(bookList.editButton(created.slug), 'nút bút');
      await bookList.tap(bookList.editButton(created.slug), 'nút bút');
      return created;
    });

    await test.step('Act: Cuộn cuối form, bấm Delete', () => bookForm.openDeleteDialog());

    await test.step('Assert: Hộp Confirm delete có Cancel và Delete', async () => {
      await expectShown(bookForm.dialogTitle, 'Tiêu đề hộp thoại');
      expect(await bookForm.dialogMessage.getText()).toContain("after delete you can't undo");
      await expectShown(bookForm.dialogCancel, 'Nút Cancel');
      await expectShown(bookForm.dialogDelete, 'Nút Delete');
    });

    await test.step('Act + Assert: Bấm Cancel, tìm lại vẫn còn sách', async () => {
      await bookForm.tap(bookForm.dialogCancel, 'nút Cancel');
      await bookForm.dialogTitle.waitForExist({ reverse: true, timeout: 15_000 });
      await expectShown(bookForm.deleteButton, 'Vẫn ở form Modify book');
      await bookList.open();
      await bookList.openFilter();
      await bookList.search(book.name);
      await bookList.waitForResult(/of 1 books/);
      await bookList.scrollTo(bookList.card(book.id), 'thẻ SM-A');
    });
  });

  test('BK_BOOK_TC_188 — xoá sách sau khi xác nhận thì sách biến mất', { tag: ['@Android', '@Regression', '@CriticalPath'] }, async ({
    bookApi,
    createAccount,
    createBook,
    bookList,
    bookForm,
  }) => {
    await describeBookMobile('BK_BOOK_TC_188', 'Xoá sách sau khi xác nhận thì sách biến mất khỏi danh sách', 'critical');
    const book = await test.step('Arrange: TK-MC tạo SM-C rồi tự xoá tài khoản (sách mồ côi)', async () => {
      const temp = await createAccount('tc188');
      const created = await createBook('tc188', temp.token);
      expect((await bookApi.deleteUser(temp.token, temp.id)).status(), 'Xoá TK-MC').toBe(200);
      bookApi.recorder.markDeleted(temp.email);
      return created;
    });

    await test.step('Act: Mở form SM-C, Delete rồi xác nhận', async () => {
      await bookList.openFilter();
      await bookList.search(book.name);
      await bookList.waitForResult(/of 1 books/);
      await bookList.scrollTo(bookList.editButton(book.slug), 'nút bút');
      await bookList.tap(bookList.editButton(book.slug), 'nút bút');
      await bookForm.waitUntilDisplayed(bookForm.nameInput, 'ô Book name');
      // Bắt buộc đúng tên SM-C trước khi xoá.
      expect(await bookForm.nameInput.getText(), 'Đang mở đúng sách của test').toBe(book.name);
      await bookForm.openDeleteDialog();
      await bookForm.tap(bookForm.dialogDelete, 'nút Delete trong hộp thoại');
    });

    await test.step('Assert: Thông báo, về danh sách, sách không còn', async () => {
      await bookForm.deletedToast.waitForExist({ timeout: 15_000, interval: 200 });
      await expectShown(bookList.filterToggle, 'Đã về danh sách');
      await bookList.openFilter();
      await bookList.search(book.name);
      await bookList.waitForResult(/of 0 books/);
      await bookList.scrollTo(bookList.noData, 'No Data');
      const found = await bookApi.searchBooks({ name: { contains: book.name } });
      expect(((await found.json()) as { list: unknown[] }).list, 'API không còn SM-C').toEqual([]);
    });
  });
});
