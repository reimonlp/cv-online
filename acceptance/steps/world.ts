import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { openPanelFromAddress, renderPage } from '../../src/ui/render.mjs';

type State = { language: string | null; theme: string | null; panel: number };

export interface PortfolioWorld {
  dom: JSDOM;
  document: Document;
  state: State;
  storage: Map<string, string>;
  focused: HTMLElement | null;
  open: (address?: string) => void;
}

// Opens index.html as a visitor would: the stored choices are read back and every change is stored,
// as src/main.mjs does with localStorage, and a panel named in the address is opened.
export function createWorld(): PortfolioWorld {
  const world = { storage: new Map<string, string>(), focused: null } as PortfolioWorld;
  world.open = (address = 'https://reimon.dev/') => {
    world.dom = new JSDOM(readFileSync('index.html', 'utf8'), { url: address });
    world.document = world.dom.window.document;
    world.state = {
      language: world.storage.get(STORAGE_KEYS.language) ?? null,
      theme: world.storage.get(STORAGE_KEYS.theme) ?? null,
      panel: 0
    };
    world.focused = null;
    world.document.addEventListener('portfolio:change', (event) => {
      const { language, theme } = (event as CustomEvent).detail;
      world.storage.set(STORAGE_KEYS.language, language);
      world.storage.set(STORAGE_KEYS.theme, theme);
    });
    renderPage(world.document, world.state);
    openPanelFromAddress(world.document, world.state);
  };
  return world;
}
