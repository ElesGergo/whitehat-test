import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameCard } from './game-card';
import { Game } from '../../../../core/models/game';

function makeGame(categories: string[] = ['slots']): Game {
  return {
    id: 'NETHEWISHMASTER',
    name: 'The Wish Master',
    imageUrl: 'https://img/NETHEWISHMASTER.jpg',
    categories: new Set(categories),
  };
}

describe('GameCard', () => {
  let fixture: ComponentFixture<GameCard>;

  async function render(game: Game, jackpot: number | null = null): Promise<HTMLElement> {
    fixture = TestBed.createComponent(GameCard);
    fixture.componentRef.setInput('game', game);
    fixture.componentRef.setInput('jackpot', jackpot);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the game artwork, name and a Play button', async () => {
    const element = await render(makeGame());

    expect(element.querySelector('img')?.getAttribute('alt')).toBe('The Wish Master');
    expect(element.querySelector('.card__name')?.textContent).toContain('The Wish Master');
    expect(element.querySelector('button.card__play')?.textContent).toContain('Play');
  });

  it('emits play with the game when the Play button is clicked', async () => {
    const game = makeGame();
    const element = await render(game);
    const played: Game[] = [];
    fixture.componentInstance.play.subscribe((value) => played.push(value));

    element.querySelector<HTMLButtonElement>('button.card__play')!.click();

    expect(played).toEqual([game]);
  });

  it('formats the jackpot amount as GBP', async () => {
    const element = await render(makeGame(), 103993);

    expect(element.querySelector('.card__jackpot')?.textContent).toContain('£103,993');
  });

  it('shows no jackpot badge when the game has no jackpot', async () => {
    const element = await render(makeGame());

    expect(element.querySelector('.card__jackpot')).toBeNull();
  });

  it('shows a New ribbon for games tagged "new"', async () => {
    const element = await render(makeGame(['slots', 'new']));

    const ribbon = element.querySelector('.card__ribbon');
    expect(ribbon?.textContent).toContain('new');
    expect(ribbon?.classList.contains('card__ribbon--top')).toBe(false);
  });

  it('shows a Top ribbon for games tagged "top"', async () => {
    const element = await render(makeGame(['slots', 'top']));

    const ribbon = element.querySelector('.card__ribbon');
    expect(ribbon?.textContent).toContain('top');
    expect(ribbon?.classList.contains('card__ribbon--top')).toBe(true);
  });

  it('prefers the New ribbon when a game is both new and top', async () => {
    const element = await render(makeGame(['top', 'new']));

    expect(element.querySelectorAll('.card__ribbon')).toHaveLength(1);
    expect(element.querySelector('.card__ribbon')?.textContent).toContain('new');
  });

  it('shows no ribbon for games that are neither new nor top', async () => {
    const element = await render(makeGame(['slots']));

    expect(element.querySelector('.card__ribbon')).toBeNull();
  });
});
