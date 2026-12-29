/**
 * Disposition des équipes sur l'écran de partie. Les positions suivent l'ordre de création
 * et ne bougent jamais pendant la partie : on tape sans avoir à regarder.
 * - 1 ou 2 équipes : zones l'une au-dessus de l'autre
 * - 3 ou 4 : grille de deux colonnes
 * - au-delà : liste défilante
 * Téléphone couché : jusqu'à 4 zones côte à côte, puis une liste sur deux colonnes.
 * Tablette : jusqu'à 8 zones, en grille.
 */
export type BoardLayout<T> = { kind: 'tiles' | 'list'; rows: T[][] };

export interface BoardShape {
  /** Plus large que haut. */
  wide: boolean;
  tablet: boolean;
}

const UPRIGHT: BoardShape = { wide: false, tablet: false };

/** Au-delà, les zones deviendraient trop petites : on passe à la liste. */
export const maxTiles = ({ tablet }: BoardShape) => (tablet ? 8 : 4);

const chunk = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

function tileColumns(count: number, { wide, tablet }: BoardShape): number {
  if (!wide) return count <= 2 ? 1 : 2;
  // Une tablette couchée a la hauteur de deux rangs.
  return tablet && count > 3 ? Math.ceil(count / 2) : 4;
}

export function boardLayout<T>(items: readonly T[], shape = UPRIGHT): BoardLayout<T> {
  if (items.length > maxTiles(shape)) return { kind: 'list', rows: chunk(items, shape.wide || shape.tablet ? 2 : 1) };
  return { kind: 'tiles', rows: chunk(items, tileColumns(items.length, shape)) };
}
