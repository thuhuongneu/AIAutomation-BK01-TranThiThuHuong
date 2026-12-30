import { test } from '@playwright/test';
import { AppScreen } from './AppScreen';

export type SortOption = 'Feature' | 'Newest' | 'Price: Low to High' | 'Price: High to Low';

const RESULTS_TIMEOUT_MS = 30_000;
const ADD_TO_CART = 'book-card-add-to-cart-';
const PRICE = /^-?[\d.]+\s₫$/;
// Ô trong khu lọc không có hint/nhãn, id do React sinh (`_r_20_`) → neo theo nút Sort By có id cố định:
// khối liền sau là ô tìm, khối kế tiếp là hai ô Price from / to.
const SEARCH_INPUT = '//*[@resource-id="book-sort"]/following-sibling::*[1]//android.widget.EditText';
const PRICE_ROW = '//*[@resource-id="book-sort"]/following-sibling::*[2]';

export class BookListScreen extends AppScreen {
  get filterToggle() {
    return this.byResourceId('book-filter-toggle');
  }

  get sortButton() {
    return this.byResourceId('book-sort');
  }

  get allTab() {
    return this.byResourceId('book-tab-all');
  }

  get newBookButton() {
    return this.byResourceId('page-action-new-book');
  }

  get categorySettingButton() {
    return this.byResourceId('setting-category');
  }

  get pageTitle() {
    return this.byText('Book Management');
  }

  get heroTitle() {
    return this.byText('Find your next great read');
  }

  get resultLine() {
    return this.byTextContains('Showing ');
  }

  get noData() {
    return this.driver.$('android=new UiSelector().textMatches("(?i)no data")');
  }

  get anyEditButton() {
    return this.byResourceIdPattern('book-card-edit-.*');
  }

  get anyCardButton() {
    return this.byResourceIdPattern(`${ADD_TO_CART}.*`);
  }

  get anyCategoryTab() {
    return this.byResourceIdPattern('book-tab-(?!all$).*');
  }

  get searchInput() {
    return this.driver.$(SEARCH_INPUT);
  }

  get clearSearchButton() {
    return this.driver.$(`${SEARCH_INPUT}/following-sibling::android.widget.Button[1]`);
  }

  get priceFromInput() {
    return this.driver.$(`(${PRICE_ROW}//android.widget.EditText)[1]`);
  }

  get priceToInput() {
    return this.driver.$(`(${PRICE_ROW}//android.widget.EditText)[2]`);
  }

  /** Dòng ngày tạo "dd ThMM yyyy" trên thẻ sách theo Expected. */
  get cardDate() {
    return this.driver.$('android=new UiSelector().textMatches("\\\\d{2} Th\\\\d{2} \\\\d{4}")');
  }

  card(id: string) {
    return this.byResourceId(`book-${id}`);
  }

  cardImage(id: string) {
    return this.byResourceId(`img-book-${id}`);
  }

  editButton(slug: string) {
    return this.byResourceId(`book-card-edit-${slug}`);
  }

  /**
   * Mở tab Book và chờ danh sách có dữ liệu. App thỉnh thoảng trả "0 books" và không tự tải lại
   * → rời tab rồi mở lại, tối đa 5 lần; mỗi lần đều ghi annotation vào report.
   */
  async open(): Promise<void> {
    for (let attempt = 1; ; attempt += 1) {
      await this.openTab('book-management');
      try {
        await this.waitForBooks();
        return;
      } catch (error) {
        if (attempt === 5) {
          throw error;
        }
        test.info().annotations.push({ type: 'app-0-books', description: `Danh sách trống ở lần mở ${attempt}, mở lại tab` });
        await this.openTab('dashboard');
      }
    }
  }

  async waitForBooks(): Promise<void> {
    await this.driver.waitUntil(
      async () => {
        const source = await this.driver.getPageSource();
        return /Showing [1-9]/.test(source);
      },
      { timeout: RESULTS_TIMEOUT_MS, interval: 1_000, timeoutMsg: 'Danh sách sách không tải được' },
    );
  }

  async resultText(): Promise<string> {
    await this.scrollTo(this.resultLine, 'dòng Showing …');
    return this.resultLine.getText();
  }

  /** Chờ dòng "Showing …" khác giá trị cũ — danh sách mới đã về. */
  async waitForResultChange(previous: string): Promise<void> {
    await this.driver.waitUntil(
      async () => {
        const text = (await this.resultLine.isExisting()) ? await this.resultLine.getText() : previous;
        return text !== previous && !/of 0 books/.test(text);
      },
      { timeout: RESULTS_TIMEOUT_MS, interval: 1_000, timeoutMsg: `Danh sách không đổi sau "${previous}"` },
    );
  }

  async waitForResult(pattern: RegExp): Promise<void> {
    await this.driver.waitUntil(async () => (await this.resultLine.isExisting()) && pattern.test(await this.resultLine.getText()), {
      timeout: RESULTS_TIMEOUT_MS,
      interval: 1_000,
      timeoutMsg: `Dòng "Showing …" không khớp ${pattern}`,
    });
  }

  /** resource-id của nút giỏ hàng trên thẻ đầu tiên — dấu nhận biết thứ tự danh sách. */
  async firstCardKey(): Promise<string> {
    await this.scrollTo(this.resultLine, 'dòng Showing …');
    await this.scrollTo(this.anyCardButton, 'thẻ sách đầu tiên');
    return (await this.anyCardButton.getAttribute('resource-id')) ?? '';
  }

  /** Chọn kiểu sắp xếp rồi chờ thẻ đầu đổi (dòng "Showing …" không đổi khi sắp xếp). */
  async sortAndWait(option: SortOption): Promise<void> {
    const before = await this.firstCardKey();
    await this.chooseSort(option);
    // Chờ danh sách tải lại xong rồi mới cuộn: cuộn ngay lúc đang tải sẽ trôi qua dòng "Showing …".
    // Hết giờ mà chưa thấy thì dòng nằm dưới màn hình, scrollTo ở dưới xử lý.
    await this.resultLine.waitForDisplayed({ timeout: RESULTS_TIMEOUT_MS }).catch(() => undefined);
    await this.scrollTo(this.resultLine, 'dòng Showing …');
    await this.driver.waitUntil(
      async () => {
        if (!(await this.anyCardButton.isExisting())) {
          await this.swipeContent('down', 0.4);
          return false;
        }
        return (await this.anyCardButton.getAttribute('resource-id')) !== before;
      },
      { timeout: RESULTS_TIMEOUT_MS, interval: 1_000, timeoutMsg: `Danh sách không sắp lại theo ${option}` },
    );
  }

  async openFilter(): Promise<void> {
    await this.scrollTo(this.filterToggle, 'nút Filter', 'up');
    await this.tap(this.filterToggle, 'nút Filter');
    await this.priceFromInput.waitForDisplayed({ timeout: 15_000 });
  }

  async search(keyword: string): Promise<void> {
    await this.type(this.searchInput, keyword, 'từ khoá tìm sách');
    await this.hideKeyboard();
  }

  /** Mở khu lọc, tìm theo tên và chờ danh sách còn đúng 1 cuốn. */
  async findByName(name: string): Promise<void> {
    await this.openFilter();
    await this.search(name);
    await this.waitForResult(/of 1 books/);
  }

  async clearSearch(): Promise<void> {
    await this.tap(this.clearSearchButton, 'nút × của ô tìm');
  }

  async chooseSort(option: SortOption): Promise<void> {
    await this.scrollTo(this.sortButton, 'nút Sort By', 'up');
    await this.tap(this.sortButton, 'nút Sort By');
    await this.tap(this.byText(option), `kiểu sắp xếp ${option}`);
  }

  async choosePrice(field: 'from' | 'to', label: string): Promise<void> {
    await this.tap(field === 'from' ? this.priceFromInput : this.priceToInput, `ô Price ${field}`);
    await this.tap(this.byText(label), `gợi ý ${label}`);
    await this.hideKeyboard();
  }

  async hideKeyboard(): Promise<void> {
    if (await this.driver.isKeyboardShown()) {
      await this.driver.hideKeyboard();
    }
  }

  /** Giá bán (số in đậm) của `count` thẻ đầu theo thứ tự trái → phải, trên → dưới. */
  async firstSalePrices(count: number): Promise<number[]> {
    await this.scrollTo(this.anyCardButton, 'thẻ sách đầu tiên');
    const prices = new Map<string, number>();
    for (let attempt = 0; attempt < 20 && prices.size < count; attempt += 1) {
      let lastPrice: number | undefined;
      for (const tag of (await this.driver.getPageSource()).match(/<[^>]+>/g) ?? []) {
        const text = / text="([^"]*)"/.exec(tag)?.[1] ?? '';
        const id = / resource-id="([^"]*)"/.exec(tag)?.[1] ?? '';
        if (PRICE.test(text)) {
          lastPrice = Number(text.replace(/[.\s₫]/g, ''));
        } else if (id.startsWith(ADD_TO_CART)) {
          // Giá bán là số đứng ngay trước nút giỏ hàng (giá gốc gạch ngang nằm trên nó).
          if (lastPrice !== undefined && !prices.has(id)) {
            prices.set(id, lastPrice);
          }
          lastPrice = undefined;
        }
      }
      if (prices.size < count) {
        await this.swipeContent('down', 0.5);
      }
    }
    return [...prices.values()].slice(0, count);
  }
}
