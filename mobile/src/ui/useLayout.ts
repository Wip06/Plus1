import { useWindowDimensions } from 'react-native';

/** Largeur (du petit côté) à partir de laquelle on dispose de la place d'une tablette. */
const TABLET = 600;

export interface Layout {
  /** Plus large que haut, quel que soit l'appareil. */
  wide: boolean;
  /** Téléphone couché : la hauteur manque, les écrans se rangent en largeur. */
  lying: boolean;
  tablet: boolean;
}

/** Suit la fenêtre et non l'appareil : une tablette en écran partagé retrouve la mise en page du téléphone. */
export function layoutOf(width: number, height: number): Layout {
  const wide = width > height;
  const tablet = Math.min(width, height) >= TABLET;
  return { wide, tablet, lying: wide && !tablet };
}

export function useLayout(): Layout {
  const { width, height } = useWindowDimensions();
  return layoutOf(width, height);
}
