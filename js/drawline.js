// Hover underline: a straight hairline in the text colour. Draws in left→right on enter,
// exits forward (left→right) on leave, like a rule being struck. Motion lives in CSS.
//
// Markup: [data-draw-line] marks the text to underline. The hover trigger is the closest
// [data-draw-trigger] ancestor (e.g. a whole card), else the element itself.

export function initDrawLines(root = document) {
  root.querySelectorAll('[data-draw-line]').forEach((target) => {
    if (target.dataset.drawReady) return;
    target.dataset.drawReady = '';
    const line = document.createElement('span');
    line.className = 'draw-line';
    line.setAttribute('aria-hidden', 'true');
    target.append(line);
    const trigger = target.closest('[data-draw-trigger]') || target;
    const on = () => line.classList.add('is-on');
    const off = () => line.classList.remove('is-on');
    trigger.addEventListener('mouseenter', on);
    trigger.addEventListener('mouseleave', off);
    trigger.addEventListener('focusin', on);
    trigger.addEventListener('focusout', off);
  });
}
