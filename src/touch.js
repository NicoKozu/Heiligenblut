import { press, release } from './input.js';

const CSS = `
#tc{position:fixed;inset:0;pointer-events:none;z-index:40;display:none;user-select:none;-webkit-user-select:none}
#tc.on{display:block}
#tc button{pointer-events:auto;touch-action:none;position:absolute;border:2px solid rgba(255,255,255,.55);background:rgba(20,30,45,.45);color:#fff;border-radius:50%;font:600 28px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(2px)}
#tc button.hold{background:rgba(90,162,255,.65)}
#tc .big{width:84px;height:84px}
#tc .mid{width:64px;height:64px;font-size:22px}
#tc .sm{width:48px;height:48px;font-size:18px;border-radius:12px}
body.touch #hud-map{right:auto;bottom:auto;left:max(12px,env(safe-area-inset-left));top:12px;width:min(30vh,150px)}
body.touch #hud-panel{top:70px;font-size:12px;min-width:130px;padding:6px 10px}
body.touch #fps{display:none}
`;

const PAD = [
  ['ArrowLeft', '◀', 'big', 'left:max(16px,env(safe-area-inset-left));bottom:28px'],
  ['ArrowRight', '▶', 'big', 'left:calc(max(16px,env(safe-area-inset-left)) + 100px);bottom:28px'],
  ['ArrowUp', '▲', 'big', 'right:max(16px,env(safe-area-inset-right));bottom:128px'],
  ['ArrowDown', '▼', 'big', 'right:max(16px,env(safe-area-inset-right));bottom:28px'],
  ['Space', '⤒', 'mid', 'right:calc(max(16px,env(safe-area-inset-right)) + 104px);bottom:38px', 1],
  ['Escape', '☰', 'sm', 'right:max(12px,env(safe-area-inset-right));top:12px', 1],
  ['KeyC', '🎥', 'sm', 'right:calc(max(12px,env(safe-area-inset-right)) + 58px);top:12px', 1],
  ['KeyE', '🚡', 'sm', 'right:calc(max(12px,env(safe-area-inset-right)) + 116px);top:12px', 1],
  ['KeyQ', '🏂', 'sm', 'right:calc(max(12px,env(safe-area-inset-right)) + 174px);top:12px', 1],
  ['KeyR', '↺', 'sm', 'right:calc(max(12px,env(safe-area-inset-right)) + 232px);top:12px', 1]
];

export function createTouch() {
  const able = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const root = document.createElement('div');
  root.id = 'tc';
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.append(st);
  const held = new Map();
  for (const [code, label, size, pos, tap] of PAD) {
    const b = document.createElement('button');
    b.className = size;
    b.textContent = label;
    b.style.cssText = pos;
    const up = e => {
      if (!held.has(e.pointerId)) return;
      held.delete(e.pointerId);
      b.classList.remove('hold');
      release(code);
    };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      b.setPointerCapture?.(e.pointerId);
      held.set(e.pointerId, code);
      b.classList.add('hold');
      press(code);
      if (tap) setTimeout(() => release(code), 60);
    });
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
    root.append(b);
  }
  document.body.append(root);
  let on = false;
  return {
    able,
    show(v) {
      v = v && able;
      if (v === on) return;
      on = v;
      root.classList.toggle('on', v);
      document.body.style.touchAction = v ? 'none' : '';
      document.body.classList.toggle('touch', v);
      if (!v) for (const [, code] of PAD) release(code);
    }
  };
}
