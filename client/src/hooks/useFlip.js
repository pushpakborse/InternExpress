import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/motion.js';

const MOVE = { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
const ENTER_DELAY_MS = 50;
const MAX_DELAYED = 8;

/** Position inside the container, ignoring any animation that is still running. */
function layoutBox(element, container) {
  let x = 0;
  let y = 0;
  for (let node = element; node && node !== container; node = node.offsetParent) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, width: element.offsetWidth };
}

/**
 * Animates elements marked with `data-flip="key"` from their old place to their new one.
 * Elements that also have `data-enter` fade in when they first appear.
 * The container must be positioned, for example with `position: relative`.
 */
export function useFlip(containerRef) {
  const previousBoxes = useRef(new Map());

  // Runs after every render, because any render can move things.
  useLayoutEffect(() => {
    const container = containerRef.current;
    const boxes = new Map();
    const animated = !prefersReducedMotion();
    let entered = 0;

    for (const element of container.querySelectorAll('[data-flip]')) {
      const key = element.dataset.flip;
      const box = layoutBox(element, container);
      const before = previousBoxes.current.get(key);
      boxes.set(key, box);

      if (animated && before) {
        const x = before.x - box.x;
        const y = before.y - box.y;
        if (x || y) {
          const scale = before.width / box.width;
          element.animate(
            [
              { transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scaleX(${scale})` },
              { transformOrigin: '0 0', transform: 'none' },
            ],
            MOVE,
          );
        }
      } else if (animated && 'enter' in element.dataset) {
        element.animate([{ opacity: 0, transform: 'translateY(22px)' }, {}], {
          ...MOVE,
          delay: Math.min(entered, MAX_DELAYED) * ENTER_DELAY_MS,
          fill: 'backwards',
        });
        entered += 1;
      }
    }

    previousBoxes.current = boxes;
  });
}
