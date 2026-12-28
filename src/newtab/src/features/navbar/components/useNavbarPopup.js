import { autoUpdate, flip, shift, size, useFloating } from '@floating-ui/react-dom';

// The toolbar can sit near either edge as widgets appear, wrap or are hidden.
export function useNavbarPopup() {
  return useFloating({
    placement: 'bottom',
    whileElementsMounted: autoUpdate,
    middleware: [
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
        },
      }),
    ],
  });
}
