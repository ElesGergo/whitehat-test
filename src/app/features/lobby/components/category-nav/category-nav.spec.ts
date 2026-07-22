import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CategoryNav } from './category-nav';
import { LOBBY_CATEGORIES } from '../../../../core/models/category';

@Component({ template: '' })
class Blank {}

describe('CategoryNav', () => {
  let fixture: ComponentFixture<CategoryNav>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    fixture = TestBed.createComponent(CategoryNav);
    fixture.componentRef.setInput('categories', LOBBY_CATEGORIES);
    fixture.componentRef.setInput('selectedId', 'new');
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  function toggle(): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>('.nav__toggle')!;
  }

  function menu(): HTMLElement {
    return element.querySelector<HTMLElement>('.nav__list')!;
  }

  it('renders a link for every category, in design order', () => {
    const labels = Array.from(element.querySelectorAll('a')).map((a) => a.textContent?.trim());

    expect(labels).toEqual([
      'Top Games',
      'New Games',
      'Slots',
      'Jackpots',
      'Live',
      'Blackjack',
      'Roulette',
      'Table',
      'Poker',
      'Other',
    ]);
  });

  it('marks only the selected category as current for assistive technology', () => {
    const current = element.querySelectorAll('a[aria-current="page"]');

    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain('New Games');
  });

  it('links each category to its route', () => {
    const slotsLink = Array.from(element.querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === 'Slots',
    );

    expect(slotsLink?.getAttribute('href')).toBe('/slots');
  });

  it('shows the selected category on the mobile menu toggle', () => {
    expect(toggle().textContent).toContain('New Games');
  });

  it('opens and closes the menu from the toggle, exposing state via aria-expanded', async () => {
    expect(toggle().getAttribute('aria-expanded')).toBe('false');

    toggle().click();
    await fixture.whenStable();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(menu().classList.contains('nav__list--open')).toBe(true);

    toggle().click();
    await fixture.whenStable();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(menu().classList.contains('nav__list--open')).toBe(false);
  });

  it('closes the menu when a category is chosen', async () => {
    toggle().click();
    await fixture.whenStable();

    element.querySelector<HTMLAnchorElement>('a[href="/slots"]')!.click();
    await fixture.whenStable();

    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(menu().classList.contains('nav__list--open')).toBe(false);
  });
});
