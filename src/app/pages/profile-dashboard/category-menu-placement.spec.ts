import { placeCategoryMenu } from './category-menu-placement';

describe('category progress floating placement', () => {
  it('opens below the card with a usable list width', () => {
    expect(placeCategoryMenu({ left: 80, top: 100, bottom: 170, width: 240 }, 1200, 900))
      .toEqual({ above: false, left: 0, width: 340, maxHeight: 712 });
  });

  it('opens above a card near the bottom of the viewport', () => {
    expect(placeCategoryMenu({ left: 80, top: 720, bottom: 800, width: 280 }, 1200, 900))
      .toEqual({ above: true, left: 0, width: 340, maxHeight: 702 });
  });

  it('keeps the right-hand mobile card list inside the screen', () => {
    expect(placeCategoryMenu({ left: 194, top: 100, bottom: 200, width: 170 }, 390, 650))
      .toEqual({ above: false, left: -170, width: 340, maxHeight: 432 });
  });

  it('extends inward from right-side cards and uses the available height', () => {
    expect(placeCategoryMenu({ left: 1100, top: 480, bottom: 560, width: 260 }, 1720, 900))
      .toEqual({ above: true, left: -80, width: 340, maxHeight: 462 });
  });

  it('limits height to the available space and width on narrow screens', () => {
    expect(placeCategoryMenu({ left: 10, top: 150, bottom: 210, width: 100 }, 250, 400))
      .toEqual({ above: false, left: 2, width: 226, maxHeight: 172 });
  });
});
