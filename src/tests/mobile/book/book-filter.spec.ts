import { test, expect } from '../../../fixtures/mobile.fixture';
import { describeBookMobile, markKnownBug } from '../../../utils/book-mobile.meta';
import { expectShown } from '../../../utils/mobile-assertions';

const SUMMARY = 'docs/testcases/_book-api/book/TEST_CASES_BOOK_SUMMARY.md';
const CARD_COUNT = 10;

test.describe('BOOK · Android · Sắp xếp, tìm, lọc', () => {
  test.beforeEach(async ({ signedInApp, bookList }) => {
    await test.step(`Arrange: ${signedInApp.name} mở tab Book`, () => bookList.open());
  });

  test('BK_BOOK_TC_161 — Price: Low to High sắp giá bán tăng dần', { tag: ['@Android', '@Regression'] }, async ({ bookList }) => {
    await describeBookMobile('BK_BOOK_TC_161', 'Price: Low to High sắp giá bán tăng dần', 'critical');

    await test.step('Act: Chọn Price: Low to High', () => bookList.sortAndWait('Price: Low to High'));

    await test.step('Assert: Nhãn nút đổi và 10 giá đầu không giảm', async () => {
      const prices = await bookList.firstSalePrices(CARD_COUNT);
      expect(prices.length, 'Số giá đọc được').toBe(CARD_COUNT);
      expect(prices, 'Giá tăng dần').toEqual([...prices].sort((a, b) => a - b));
      await bookList.scrollTo(bookList.sortButton, 'nút Sort By', 'up');
      expect(await bookList.sortButton.getText()).toMatch(/^Sort By:\s+Price: Low to High$/);
    });
  });

  test('BK_BOOK_TC_162 — giá bán thẻ đầu không âm', { tag: ['@Android', '@Regression', '@KnownBug'] }, async ({ bookList }) => {
    await describeBookMobile('BK_BOOK_TC_162', 'Sắp xếp giá tăng dần thì giá bán thẻ đầu không âm', 'critical');

    await test.step('Act: Chọn Price: Low to High', () => bookList.sortAndWait('Price: Low to High'));

    await test.step('Assert: Giá thẻ đầu ≥ 0 ₫', async () => {
      const [first] = await bookList.firstSalePrices(1);
      await markKnownBug(first < 0, 'AMB-BK-BOOK-01', SUMMARY);
      expect(first, 'Giá bán thẻ đầu').toBeGreaterThanOrEqual(0);
    });
  });

  test('BK_BOOK_TC_167 — tìm sách theo tên đầy đủ, một phần tên và slug', { tag: ['@Android', '@Regression', '@NeedsVerify'] }, async ({
    createBook,
    bookList,
  }) => {
    await describeBookMobile('BK_BOOK_TC_167', 'Tìm sách theo tên đầy đủ, một phần tên và slug', 'normal');
    const book = await test.step('Arrange: Tạo SM-A qua API, mở khu lọc', async () => {
      const created = await createBook('tc167');
      await bookList.openFilter();
      return created;
    });
    const variants = [
      ['tên đầy đủ', book.name],
      ['một phần tên', book.name.split(' ').at(-1) ?? book.name],
      ['slug', book.slug],
    ];

    for (const [label, keyword] of variants) {
      await test.step(`Act + Assert: Tìm theo ${label} còn đúng 1 thẻ, xoá ô tìm thì danh sách đầy lại`, async () => {
        await bookList.search(keyword);
        await bookList.waitForResult(/of 1 books/);
        await bookList.scrollTo(bookList.card(book.id), `thẻ SM-A (${label})`);
        expect(await bookList.card(book.id).getAttribute('content-desc')).toBe(book.name);
        await bookList.scrollTo(bookList.clearSearchButton, 'nút ×', 'up');
        await bookList.clearSearch();
        await bookList.waitForResult(/of \d{2,} books/);
        expect(await bookList.searchInput.getText(), 'Ô tìm trống').not.toContain(keyword);
      });
    }
  });

  test('BK_BOOK_TC_170 — lọc Price from 10.000 chỉ còn giá từ 10.000 ₫', { tag: ['@Android', '@Regression'] }, async ({ bookList }) => {
    await describeBookMobile('BK_BOOK_TC_170', 'Lọc Price from 10.000 chỉ còn sách giá từ 10.000 ₫', 'normal');
    await test.step('Arrange: Mở khu lọc', () => bookList.openFilter());

    await test.step('Act: Chọn Price from 10.000', async () => {
      await bookList.choosePrice('from', '10.000');
      await bookList.byText('Price not specified').waitForExist({ reverse: true, timeout: 20_000 });
    });

    await test.step('Assert: Ô ghi 10000, 10 giá đầu ≥ 10.000 ₫', async () => {
      expect(await bookList.priceFromInput.getText(), 'Ô Price from').toBe('10000');
      await bookList.waitForBooks();
      const prices = await bookList.firstSalePrices(CARD_COUNT);
      expect(prices.length, 'Phải đọc được giá trên thẻ').toBeGreaterThan(0);
      expect(Math.min(...prices), 'Giá nhỏ nhất').toBeGreaterThanOrEqual(10_000);
    });
  });

  test('BK_BOOK_TC_173 — lọc khoảng giá 10.000 đến 100.000', { tag: ['@Android', '@Regression', '@KnownBug'] }, async ({ bookList }) => {
    await describeBookMobile('BK_BOOK_TC_173', 'Lọc khoảng giá 10.000 → 100.000 chỉ còn sách trong khoảng', 'critical');
    const before = await test.step('Arrange: Mở khu lọc', async () => {
      await bookList.openFilter();
      return bookList.resultText();
    });

    await test.step('Act: Price from 10.000, Price to 100.000', async () => {
      await bookList.choosePrice('from', '10.000');
      await bookList.choosePrice('to', '100.000');
      await bookList.waitForResultChange(before);
    });

    await test.step('Assert: 10 giá đầu nằm trong khoảng', async () => {
      const prices = await bookList.firstSalePrices(CARD_COUNT);
      expect(prices.length, 'Phải đọc được giá trên thẻ').toBeGreaterThan(0);
      await markKnownBug(Math.min(...prices) < 10_000, 'AMB-BK-BOOK-02', SUMMARY);
      expect(Math.min(...prices), 'Cận dưới').toBeGreaterThanOrEqual(10_000);
      expect(Math.max(...prices), 'Cận trên').toBeLessThanOrEqual(100_000);
    });
  });
});

test.describe('BOOK · Android · Mất mạng', () => {
  test('BK_BOOK_TC_179 — mất mạng hiện No Data, có mạng lại thì danh sách trở lại', { tag: ['@Android', '@Regression'] }, async ({
    driver,
    signedInApp,
    bookList,
  }) => {
    await describeBookMobile('BK_BOOK_TC_179', 'Mất mạng hiện No Data, có mạng lại thì danh sách trở lại', 'normal');
    const setNetwork = (on: boolean) => driver.execute('mobile: setConnectivity', { wifi: on, data: on });
    await test.step(`Arrange: ${signedInApp.name} đang ở Dashboard`, () => bookList.openTab('dashboard'));

    try {
      await test.step('Act: Tắt Wi-Fi và dữ liệu, mở tab Book', async () => {
        await setNetwork(false);
        await bookList.openTab('book-management');
      });

      await test.step('Assert: Còn nút, chỉ còn tab All, vùng thẻ ghi No Data', async () => {
        await expectShown(bookList.newBookButton, 'Nút New book');
        await expectShown(bookList.filterToggle, 'Nút Filter');
        await expectShown(bookList.sortButton, 'Nút Sort By');
        await expectShown(bookList.categorySettingButton, 'Nút quản lý danh mục');
        await bookList.scrollTo(bookList.noData, 'No Data');
        expect(await bookList.anyCategoryTab.isExisting(), 'Không còn tab danh mục').toBe(false);
      });
    } finally {
      await setNetwork(true);
    }

    await test.step('Assert: Bật mạng, mở lại tab Book thì sách hiện lại', async () => {
      await bookList.openTab('dashboard');
      await bookList.open();
      await bookList.scrollTo(bookList.anyCardButton, 'thẻ sách');
    });
  });
});
