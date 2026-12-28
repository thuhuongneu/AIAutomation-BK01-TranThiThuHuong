import { test, expect } from '../../fixtures/mobile.fixture';
import { AppScreen } from '../../screens/AppScreen';
import { describeBookMobile, markAppChanged } from '../../utils/book-mobile.meta';
import { expectAbsent, expectShown } from '../../utils/mobile-assertions';

/** Dòng ngày tạo "dd ThMM yyyy" trên thẻ sách theo Expected. */
const CARD_DATE = 'android=new UiSelector().textMatches("\\\\d{2} Th\\\\d{2} \\\\d{4}")';

test.describe('BOOK · Android · Danh sách và chi tiết', () => {
  test('BK_BOOK_TC_136 — tab Book hiển thị đủ thành phần khi đã đăng nhập', { tag: ['@Android', '@Smoke'] }, async ({
    signedInApp,
    bookList,
  }) => {
    await describeBookMobile('BK_BOOK_TC_136', `Tab Book hiển thị đủ thành phần khi đã đăng nhập (${signedInApp.email})`, 'critical');

    await test.step('Act: Mở tab Book', () => bookList.open());

    await test.step('Assert: Header, nút, hàng lọc, tab danh mục, điều hướng đáy', async () => {
      await expectShown(bookList.accountMenuButton, 'Nút avatar');
      await expectShown(bookList.newBookButton, 'Nút New book');
      await expectShown(bookList.filterToggle, 'Nút Filter');
      await expectShown(bookList.sortButton, 'Nút Sort By');
      expect(await bookList.sortButton.getText(), 'Nhãn sắp xếp').toMatch(/^Sort By:\s+Feature$/);
      await expectShown(bookList.allTab, 'Tab All');
      expect(await bookList.allTab.getAttribute('selected'), 'Tab All đang chọn').toBe('true');
      await expectShown(bookList.categorySettingButton, 'Nút quản lý danh mục');
      expect(await bookList.tab('book-management').getAttribute('selected'), 'Tab Book đang chọn').toBe('true');
    });

    await test.step('Assert: Thẻ sách có nút bút', async () => {
      await bookList.scrollTo(bookList.anyEditButton, 'nút bút trên thẻ');
      await expectShown(bookList.anyEditButton, 'Nút bút');
    });

    await test.step('Assert: Tiêu đề Book Management và mục File ở điều hướng đáy', async () => {
      await bookList.scrollTo(bookList.filterToggle, 'đầu trang', 'up');
      const lastTab = await bookList.byText('Contact').isExisting();
      markAppChanged(lastTab);
      await expectShown(bookList.byText('File'), 'Mục File ở điều hướng đáy');
      await expectShown(bookList.pageTitle, 'Tiêu đề Book Management');
    });
  });

  test('BK_BOOK_TC_137 — thẻ sách hiển thị đủ thông tin chính, xếp 1 cột', { tag: ['@Android', '@Smoke'] }, async ({
    driver,
    signedInApp,
    createBook,
    bookList,
  }) => {
    await describeBookMobile('BK_BOOK_TC_137', `Thẻ sách hiển thị đủ thông tin chính, xếp 1 cột (${signedInApp.email})`, 'critical');
    const book = await test.step('Arrange: Tạo SM-A qua API, mở tab Book', async () => {
      const created = await createBook('tc137');
      await bookList.open();
      return created;
    });

    let cardWidth = 0;
    await test.step('Act: Tìm SM-A rồi đóng khu lọc', async () => {
      await bookList.openFilter();
      await bookList.search(book.name);
      await bookList.waitForResult(/of 1 books/);
      await bookList.tap(bookList.filterToggle, 'nút Filter (đóng khu lọc)');
    });

    await test.step('Assert: Ảnh bìa, tên, giá, nút bút', async () => {
      await bookList.scrollTo(bookList.editButton(book.slug), 'thẻ SM-A');
      await expectShown(bookList.editButton(book.slug), 'Nút bút');
      await expectShown(bookList.cardImage(book.id), 'Vùng ảnh bìa');
      cardWidth = (await bookList.cardImage(book.id).getSize()).width;
      await bookList.scrollTo(bookList.card(book.id), 'tên sách trên thẻ');
      expect(await bookList.card(book.id).getAttribute('content-desc'), 'Tên trên thẻ').toBe(book.name);
      await bookList.scrollTo(bookList.byTextContains('50.000'), 'giá trên thẻ');
    });

    await test.step('Assert: Thẻ 1 cột và có dòng ngày tạo', async () => {
      const screenWidth = (await driver.getWindowSize()).width;
      markAppChanged(cardWidth < screenWidth * 0.55);
      expect(cardWidth, 'Thẻ chiếm hết bề ngang').toBeGreaterThan(screenWidth * 0.7);
      await expectShown(driver.$(CARD_DATE), 'Dòng ngày tạo');
    });
  });

  test('BK_BOOK_TC_138 — kiểu sắp xếp mặc định là Feature', { tag: ['@Android', '@Smoke'] }, async ({ signedInApp, bookList }) => {
    await describeBookMobile('BK_BOOK_TC_138', 'Kiểu sắp xếp mặc định là Feature', 'normal');

    await test.step(`Act: ${signedInApp.name} mở tab Book`, () => bookList.open());

    await test.step('Assert: Nút sắp xếp ghi Sort By: Feature', async () => {
      await expectShown(bookList.sortButton, 'Nút Sort By');
      expect(await bookList.sortButton.getText()).toMatch(/^Sort By:\s+Feature$/);
    });
  });

  test('BK_BOOK_TC_144 — trang chi tiết sách hiển thị đủ thông tin', { tag: ['@Android', '@Smoke', '@NeedsVerify'] }, async ({
    signedInApp,
    createBook,
    bookList,
    bookDetail,
  }) => {
    await describeBookMobile('BK_BOOK_TC_144', 'Trang chi tiết sách hiển thị đủ thông tin', 'critical');
    const book = await test.step('Arrange: Tạo SM-A qua API, tìm trên app', async () => {
      const created = await createBook('tc144');
      await bookList.open();
      await bookList.openFilter();
      await bookList.search(created.name);
      await bookList.waitForResult(/of 1 books/);
      return created;
    });

    await test.step('Act: Bấm tên sách', async () => {
      await bookList.scrollTo(bookList.card(book.id), 'tên sách');
      await bookList.tap(bookList.card(book.id), 'tên sách');
    });

    await test.step('Assert: Ảnh bìa, nhãn NEW, danh mục, tên, giá', async () => {
      await expectShown(bookDetail.byTextContains(book.name), 'Tên sách');
      await expectShown(bookDetail.newLabel, 'Nhãn NEW');
      await expectShown(bookDetail.byText('Technology'), 'Tên danh mục');
      await bookDetail.scrollTo(bookDetail.byTextContains('50.000'), 'giá bán');
    });

    await test.step('Assert: Khối tác giả đúng tên và email', async () => {
      await bookDetail.scrollTo(bookDetail.authorLabel, 'khối tác giả');
      await bookDetail.scrollTo(bookDetail.byTextContains(signedInApp.email), 'email tác giả');
      await expectShown(bookDetail.byTextContains(signedInApp.name), 'Tên tác giả');
    });

    await test.step('Assert: Nút Back đưa về danh sách Book Management', async () => {
      await bookDetail.scrollTo(bookDetail.backButton, 'nút Back', 'up');
      await bookDetail.tap(bookDetail.backButton, 'nút Back');
      await expectShown(bookList.filterToggle, 'Quay lại danh sách');
      markAppChanged(await bookList.heroTitle.isExisting());
      await expectShown(bookList.pageTitle, 'Tiêu đề Book Management');
    });
  });
});

test.describe('BOOK · Android · Khách chưa đăng nhập', () => {
  test('BK_BOOK_TC_181 — khách vẫn xem được danh sách sách', { tag: ['@Android', '@Smoke'] }, async ({ driver, bookList }) => {
    await describeBookMobile('BK_BOOK_TC_181', 'Khách chưa đăng nhập vẫn xem được danh sách sách', 'critical');
    await test.step('Arrange: Mở app ở trạng thái khách', () => new AppScreen(driver).waitForGuestHome());

    await test.step('Act: Mở tab Book', () => bookList.open());

    await test.step('Assert: Filter, Sort, tab All và các thẻ sách', async () => {
      await expectShown(bookList.filterToggle, 'Nút Filter');
      expect(await bookList.sortButton.getText()).toMatch(/^Sort By:\s+Feature$/);
      expect(await bookList.allTab.getAttribute('selected'), 'Tab All đang chọn').toBe('true');
      const prices = await bookList.firstSalePrices(4);
      expect(prices.length, 'Số thẻ có giá đọc được').toBe(4);
    });

    await test.step('Assert: Thẻ có dòng ngày tạo', async () => {
      const hasDate = await driver.$(CARD_DATE).isExisting();
      markAppChanged(!hasDate);
      expect(hasDate, 'Dòng ngày dd ThMM yyyy trên thẻ').toBe(true);
    });
  });

  test('BK_BOOK_TC_182 — khách không thấy New book, quản lý danh mục và nút bút', { tag: ['@Android', '@Security'] }, async ({
    driver,
    bookList,
  }) => {
    await describeBookMobile('BK_BOOK_TC_182', 'Khách không thấy nút New book, quản lý danh mục và nút bút', 'critical');
    await test.step('Arrange: Khách mở tab Book', async () => {
      await new AppScreen(driver).waitForGuestHome();
      await bookList.open();
    });

    await test.step('Assert: Không có New book, không có nút quản lý danh mục', async () => {
      await expectShown(bookList.filterToggle, 'Màn danh sách đã hiện');
      await expectAbsent(bookList.newBookButton, 'Khách không có New book');
      await expectAbsent(bookList.categorySettingButton, 'Khách không có nút quản lý danh mục');
    });

    await test.step('Assert: 2 thẻ đầu không có nút bút', async () => {
      await bookList.scrollTo(bookList.anyCardButton, 'thẻ sách đầu tiên');
      await expectAbsent(bookList.anyEditButton, 'Khách không có nút bút trên thẻ');
    });
  });
});
