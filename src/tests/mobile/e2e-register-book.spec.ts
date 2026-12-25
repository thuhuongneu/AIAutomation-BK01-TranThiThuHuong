import { test, expect } from '../../fixtures/mobile.fixture';
import { DashboardPage } from '../../pages/DashboardPage';
import { SignInPage } from '../../pages/SignInPage';
import { SignInScreen } from '../../screens/SignInScreen';
import { describeTest } from '../../utils/allure.meta';
import { expectShown } from '../../utils/mobile-assertions';

test.describe('E2E · API → Web → Android', () => {
  test('E2E_BK_01 — đăng ký API, đăng nhập Web, tạo sách API, thấy trên app rồi xoá', { tag: ['@E2E', '@Smoke'] }, async ({
    page,
    driver,
    bookApi,
    createAccount,
    createBook,
    bookList,
  }) => {
    await describeTest({
      title: 'Đăng ký API, đăng nhập Web, tạo sách API, sách hiện trên app Android rồi xoá',
      description: 'Luồng liên nền tảng ghép BK_AUTH_TC_106 → BK_AUTH_TC_112 → BK_BOOK_TC_137.',
      severity: 'blocker',
      tcId: 'E2E_BK_01',
      tags: ['E2E', 'Android', 'book'],
    });

    const account = await test.step('Arrange: Đăng ký tài khoản qua API', () => createAccount('e2e'));

    await test.step('Act + Assert: Đăng nhập trên Web', async () => {
      const signIn = new SignInPage(page);
      await signIn.navigate();
      await signIn.login(account.email, account.password);
      await expect(new DashboardPage(page).welcomeHeading).toHaveText(`Welcome ${account.name}`);
    });

    const book = await test.step('Act: Tạo sách bằng tài khoản đó qua API', () => createBook('e2e', account.token));

    await test.step('Assert: App Android đăng nhập cùng tài khoản thấy đúng sách', async () => {
      await new SignInScreen(driver).login(account.email, account.password);
      await bookList.open();
      await bookList.openFilter();
      await bookList.search(book.name);
      await bookList.waitForResult(/of 1 books/);
      await bookList.scrollTo(bookList.card(book.id), 'thẻ sách vừa tạo');
      await expectShown(bookList.card(book.id), 'Sách trên app');
      expect(await bookList.card(book.id).getAttribute('content-desc')).toBe(book.name);
    });

    await test.step('Assert: Xoá sách qua API, không còn trên hệ thống', async () => {
      expect((await bookApi.deleteBook(account.token, book.id)).status(), 'DELETE /api/book').toBe(200);
      const found = await bookApi.searchBooks({ name: { contains: book.name } });
      expect(((await found.json()) as { list: unknown[] }).list).toEqual([]);
    });
  });
});
