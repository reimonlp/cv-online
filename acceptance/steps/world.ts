import { JSDOM } from 'jsdom';
import { renderPortfolio } from '../../src/ui/render.mjs';

export interface PortfolioWorld {
  dom: JSDOM;
  document: Document;
  state: { language: string; theme: string; printing: boolean };
  focused: Element | null;
  render: () => void;
}

export function createWorld(): PortfolioWorld {
  const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { pretendToBeVisual: true });
  const document = dom.window.document;
  const state = { language: 'es', theme: 'dark', printing: false };
  return {
    dom,
    document,
    state,
    focused: null,
    render: () => { renderPortfolio(document, state); }
  };
}
