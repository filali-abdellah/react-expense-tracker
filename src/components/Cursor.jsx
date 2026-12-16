import { useEffect, useRef } from 'react';

/**
 * Custom cursor: a dot that tracks the pointer exactly and a ring that
 * trails behind it with eased (lerp) motion. The ring grows over
 * interactive elements and shrinks on click. Disabled on touch devices
 * and when the user prefers reduced motion; text fields keep their
 * native caret cursor.
 */
export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let raf = 0;
    let visible = false;

    function onMove(event) {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

      const target = event.target;
      const interactive = target.closest?.('a, button, .segmented button, .transaction-row');
      const textField = target.closest?.('input, select, textarea');
      ring.classList.toggle('cursor-ring--hover', Boolean(interactive) && !textField);
      ring.classList.toggle('cursor-ring--text', Boolean(textField));
      dot.classList.toggle('cursor-dot--text', Boolean(textField));
    }

    function onDown() {
      ring.classList.add('cursor-ring--down');
    }

    function onUp() {
      ring.classList.remove('cursor-ring--down');
    }

    function onLeave() {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    }

    function tick() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      raf = window.requestAnimationFrame(tick);
    }

    raf = window.requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
