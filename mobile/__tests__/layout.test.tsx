import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { boardLayout, type BoardShape } from '../src/core/board';
import { addTeam, createItem, getAppData, restoreBackup, setScoreMode } from '../src/state/appData';
import { layoutOf } from '../src/ui/useLayout';

const PHONE = [402, 874] as const;
const TABLET = [834, 1194] as const;
const UPRIGHT = Dimensions.get('window');

function resize(width: number, height: number) {
  const size = { width, height, scale: 2, fontScale: 1 };
  Dimensions.set({ window: size, screen: size });
}

function newGame(teams: number): string {
  const id = createItem('score', 'Belote', '');
  while (counter().teams.length < teams) addTeam(id);
  return id;
}
const counter = () => getAppData().counters[0];
const open = (id: string) => renderRouter('src/app', { initialUrl: `/counter/${id}` });
const minusButtons = () => screen.queryAllByLabelText(/^Retirer 1/).length;

beforeEach(() => restoreBackup([], 'frappe'));
afterEach(() => act(() => Dimensions.set({ window: UPRIGHT, screen: UPRIGHT })));

describe('forme de l’écran', () => {
  it('distingue téléphone couché et tablette', () => {
    expect(layoutOf(...PHONE)).toEqual({ wide: false, tablet: false, lying: false });
    expect(layoutOf(874, 402)).toEqual({ wide: true, tablet: false, lying: true });
    expect(layoutOf(...TABLET)).toEqual({ wide: false, tablet: true, lying: false });
    expect(layoutOf(1194, 834)).toEqual({ wide: true, tablet: true, lying: false });
  });

  it('rend la mise en page du téléphone à une tablette en écran partagé', () => {
    expect(layoutOf(375, 1194)).toEqual(layoutOf(...PHONE));
  });
});

describe('zones selon la forme de l’écran', () => {
  const sizes = (count: number, shape: BoardShape) => {
    const { kind, rows } = boardLayout(Array.from({ length: count }, (_, i) => i), shape);
    expect(rows.flat()).toEqual(Array.from({ length: count }, (_, i) => i));
    return [kind, ...rows.map(row => row.length)];
  };

  it('téléphone couché : une rangée, puis une liste sur deux colonnes', () => {
    const shape = { wide: true, tablet: false };
    expect(sizes(2, shape)).toEqual(['tiles', 2]);
    expect(sizes(4, shape)).toEqual(['tiles', 4]);
    expect(sizes(5, shape)).toEqual(['list', 2, 2, 1]);
  });

  it('tablette : jusqu’à huit zones, debout ou couchée', () => {
    const upright = { wide: false, tablet: true };
    const lying = { wide: true, tablet: true };
    expect(sizes(2, upright)).toEqual(['tiles', 1, 1]);
    expect(sizes(8, upright)).toEqual(['tiles', 2, 2, 2, 2]);
    expect(sizes(3, lying)).toEqual(['tiles', 3]);
    expect(sizes(7, lying)).toEqual(['tiles', 4, 3]);
    expect(sizes(9, lying)).toEqual(['list', 2, 2, 2, 2, 1]);
  });
});

describe('partie', () => {
  it('se joue téléphone couché, et garde le score en tournant', async () => {
    resize(874, 402);
    await open(newGame(3));
    expect(screen.getByText('Équipe')).toBeOnTheScreen();
    await fireEvent(screen.getByLabelText(/^Nous, 0/), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(counter().teams[0].score).toBe(1);
    await act(() => resize(...PHONE));
    expect(screen.getByLabelText(/^Nous, 1/)).toBeOnTheScreen();
    expect(screen.getByText('Équipe')).toBeOnTheScreen();
  });

  it('montre six équipes en zones sur tablette, en liste sur téléphone', async () => {
    resize(...TABLET);
    await open(newGame(6));
    expect(minusButtons()).toBe(0);
    await act(() => resize(...PHONE));
    expect(minusButtons()).toBe(6);
  });

  it.each([['téléphone couché', 874, 402], ['tablette', 1194, 834]])('saisit une manche à huit joueurs : %s', async (_, width, height) => {
    resize(width, height);
    const id = newGame(8);
    setScoreMode(id, 'rounds');
    await open(id);
    await fireEvent.press(screen.getByText('Manche 1'));
    await fireEvent.press(screen.getByLabelText('7'));
    for (let i = 0; i < 8; i++) await fireEvent.press(screen.getByLabelText(i < 7 ? 'Équipe suivante' : 'Valider'));
    expect(counter().teams.map(team => team.score)).toEqual([7, 0, 0, 0, 0, 0, 0, 0]);
  });
});

it.each([['téléphone couché', 874, 402], ['tablette', 834, 1194]])('ouvre les autres écrans : %s', async (_, width, height) => {
  resize(width, height);
  newGame(2);
  await renderRouter('src/app', { initialUrl: '/' });
  expect(screen.getByText('Belote')).toBeOnTheScreen();
  await renderRouter('src/app', { initialUrl: '/dice' });
  expect(screen.getByText('Lancer')).toBeOnTheScreen();
  await renderRouter('src/app', { initialUrl: '/settings' });
  expect(screen.getByText('Viking')).toBeOnTheScreen();
  await renderRouter('src/app', { initialUrl: '/premium?theme=viking' });
  expect(screen.getByText('Restaurer mes achats')).toBeOnTheScreen();
});
