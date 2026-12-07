/* Dialogue: what Tobin and Mira say, and how lines are shown.
   One job: the words, and Tobin's memory of what the player has done. */

/** Tobin's greeting changes with the story's progress — he remembers. */
export function tobinLines(state) {
  if (state.lampLit) {
    return [
      { speaker: 'Old Tobin', text: 'Look at her shine, girl. Your grandfather would have wept to see it.' },
      { speaker: 'Old Tobin', text: 'The night is ours now. Go on — the ships are turning for home.' },
    ];
  }
  if (state.lampOiled) {
    return [
      { speaker: 'Old Tobin', text: "She's thirsty no more. One spark from those matches and she'll sing." },
    ];
  }
  if (state.doorUnlocked) {
    return [
      { speaker: 'Old Tobin', text: 'Mind the steps — eighty-seven of them, and every one wants to trip you.' },
      { speaker: 'Old Tobin', text: 'The lamp drinks oil, girl. The can is by the table. Fill her up.' },
    ];
  }
  if (state.hasKey) {
    return [
      { speaker: 'Old Tobin', text: "Aye, that's the lamp-room key. The door's been sticking since the winter gales — give it a firm shoulder." },
    ];
  }
  if (state.talkedToTobin) {
    return [
      { speaker: 'Old Tobin', text: 'The key is on the table, where it always is. My knees are done climbing, so the lamp is yours tonight.' },
    ];
  }
  return [
    { speaker: 'Old Tobin', text: "Storm's coming over the Greyreach, Mira. The lamp must burn before dark, or the ships will find the rocks instead of the harbour." },
    { speaker: 'Old Tobin', text: "The lamp-room key is on the table. The oil can is by the door. And mind — a keeper never hurries a flame." },
  ];
}

/** Mira's one-liners when she looks at, or tries to use, things. */
export const LOOK_LINES = {
  lamp: (state) => state.lampLit
    ? 'The great lamp burns steady, throwing gold across the whole cottage.'
    : state.lampOiled
      ? 'The lamp is full of oil and waiting. It only needs a spark.'
      : 'The great lamp sits dark and cold. It needs oil before it will burn.',
  door: (state) => state.doorUnlocked
    ? 'The lamp-room door stands open, warm air sighing down the stairs.'
    : 'The lamp-room door. Locked tight, and the keyhole is shaped like a teardrop.',
  window: () => 'Grey waves, a sinking sun, and our lighthouse standing guard on its rock.',
  fireplace: () => 'The fire pops and sighs. Tobin keeps it fed like it owes him money.',
  table: () => 'The keeper’s table: logbook, crumbs, and a lamp that never goes out.',
  tobin: (state) => state.lampLit
    ? 'Tobin watches the beam with his hands behind his back, smiling like a man half his age.'
    : 'Old Tobin, keeper of this light for forty years, warming his hands and his opinions.',
};

export const USE_LINES = {
  keyOnDoor: 'The brass key turns with a satisfying clunk. The lamp-room door is open.',
  oilOnLamp: 'Mira pours the oil in, slow and steady. The lamp is full at last.',
  matchesOnLamp: 'The match flares — and the great lamp catches, gold flooding the room.',
  wrongItem: 'That does nothing here. Mira puts it away, thinking.',
  needOilFirst: 'The lamp is dry as a bone. Oil first, then flame.',
};

/** Typewriter dialogue player: shows lines one at a time in the box. */
export class DialoguePlayer {
  constructor(box, speakerEl, textEl) {
    this.box = box;
    this.speakerEl = speakerEl;
    this.textEl = textEl;
    this.lines = [];
    this.index = 0;
    this.timer = null;
    this.fullText = '';
    this.onDone = null;
  }

  get active() { return this.lines.length > 0; }

  /** True while the typewriter is still spelling the current line out. */
  get isTyping() { return this.timer !== null; }

  show(lines, onDone) {
    this.lines = lines.slice();
    this.index = 0;
    this.onDone = onDone || null;
    this.box.classList.remove('hidden');
    this.showCurrent();
  }

  showCurrent() {
    const line = this.lines[this.index];
    this.speakerEl.textContent = line.speaker;
    this.fullText = line.text;
    this.textEl.textContent = '';
    let i = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      i += 2;
      this.textEl.textContent = this.fullText.slice(0, i);
      if (i >= this.fullText.length) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }, 24);
  }

  /** Click: finish the line, or step to the next line, or close. */
  advance() {
    if (!this.active) return false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
      this.textEl.textContent = this.fullText;
      return true;
    }
    this.index += 1;
    if (this.index >= this.lines.length) {
      this.close();
      return false;
    }
    this.showCurrent();
    return true;
  }

  close() {
    clearInterval(this.timer);
    this.timer = null;
    this.lines = [];
    this.index = 0;
    this.box.classList.add('hidden');
    if (this.onDone) {
      const done = this.onDone;
      this.onDone = null;
      done();
    }
  }
}
