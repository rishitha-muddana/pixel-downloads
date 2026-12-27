// The big wall of characters, used by the extension's page and by the website.
import { HAIRSTYLES, KINDS } from './characters/index.js';
import { drawWhole } from './draw.js';
import { everyone, isSame, nameOf } from './who.js';

const TABS = { girl: 'Girls', boy: 'Boys', dino: 'Dinosaurs', dog: 'Dogs', cat: 'Cats', random: 'Random every time' };

const make = (tag, text, className) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: className ?? '' });

export class Wall {
  /** `change` is called with the settings that should change, like { random: true }. */
  constructor(root, settings, change) {
    this.change = change;
    this.tabs = make('div', '', 'tabs');
    this.styles = make('div', '', 'styles');
    this.people = make('div', '', 'people');
    this.tabs.role = this.styles.role = this.people.role = 'group';
    this.tabs.ariaLabel = 'Kind of character';
    this.people.ariaLabel = 'Characters';
    root.classList.add('wall');
    root.append(this.tabs, this.styles, this.people);
    this.show(settings);
  }

  show(settings) {
    this.settings = settings;
    this.type = settings.who.type;
    this.#drawTabs();
    this.#drawStyles();
    this.#drawPeople();
  }

  #choose(who) {
    this.change({ who, random: false, last: { ...this.settings.last, [who.type]: who } });
  }

  #button(label, pressed, onclick) {
    const button = make('button', label);
    button.ariaPressed = pressed;
    button.onclick = onclick;
    return button;
  }

  #drawTabs() {
    const { random, last } = this.settings;
    this.tabs.replaceChildren(...Object.entries(TABS).map(([type, label]) => type === 'random'
      ? this.#button(label, random, () => this.change({ random: true }))
      : this.#button(label, !random && type === this.type, () => this.#choose(last[type]))));
  }

  #drawStyles() {
    const { random, who } = this.settings, styles = HAIRSTYLES[this.type];
    if (random) this.styles.replaceChildren(make('p', 'Every download builds somebody else. Click anybody to keep them instead.'));
    else if (!styles) this.styles.replaceChildren(make('p', 'Click one, and it builds with every download.'));
    else {
      this.styles.replaceChildren(...Object.entries(styles).map(([hair, label]) =>
        this.#button(label, who.hair === hair, () => this.#choose({ ...who, hair }))));
    }
  }

  #drawPeople() {
    const { random, who } = this.settings, { type } = this;
    const people = everyone(type, who.hair), names = Object.values(KINDS[type] ?? {});
    this.people.style.setProperty('--columns', names.length || people.filter(({ skin }) => skin === 0).length);

    // Only draw new pictures when they are different ones, so choosing somebody feels instant.
    const key = `${type} ${who.hair}`;
    if (this.drawn !== key) {
      this.drawn = key;
      this.buttons = people.map(someone => {
        const button = this.#button('', false, () => this.#choose(someone)), canvas = make('canvas');
        drawWhole(canvas, someone);
        button.append(canvas);
        button.title = button.ariaLabel = nameOf(someone);
        return button;
      });
      this.people.replaceChildren(...names.map(name => make('b', name)), ...this.buttons);
    }
    this.buttons.forEach((button, i) => { button.ariaPressed = !random && isSame(people[i], who); });
  }
}
