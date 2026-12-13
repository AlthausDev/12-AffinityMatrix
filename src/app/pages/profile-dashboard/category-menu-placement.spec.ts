import { placeCategoryMenu } from './category-menu-placement';

describe('category progress floating placement', () => {
  it('opens below the card with a usable list width', () => {
    expect(placeCategoryMenu({ left: 80, top: 100, bottom: 170, width: 240 }, 1200, 900))
      .toEqual({ above: false, left: 0, width: 260, maxHeight: 360 });
  });

  it('opens above a card near the bottom of the viewport', () => {
    expect(placeCategoryMenu({ left: 80, top: 720, bottom: 800, width: 280 }, 1200, 900))
      .toEqual({ above: true, left: 0, width: 280, maxHeight: 360 });
  });

  it('keeps the right-hand mobile card list inside the screen', () => {
    expect(placeCategoryMenu({ left: 194, top: 100, bottom: 200, width: 170 }, 390, 650))
      .toEqual({ above: false, left: -76, width: 260, maxHeight: 360 });
  });

  it('limits height to the available space and width on narrow screens', () => {
    expect(placeCategoryMenu({ left: 10, top: 150, bottom: 210, width: 100 }, 250, 400))
      .toEqual({ above: false, left: 2, width: 226, maxHeight: 172 });
  });
});
