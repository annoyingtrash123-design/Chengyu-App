import { api } from "../api";
import type { Deck, Grade, Summary } from "../types";
import { h, clear, en, pageHeader, englishToggle, toast } from "../ui";
import type { Filters } from "../types";
import { activeFilterCount, emptyFilters } from "../filters";
import { filterPanel, filterSummary } from "./filterpanel";

/**
 * Deck chooser shared by study and games: the same drop-down filter panel as the List tab
 * (type, labels, characters, how common, sentiment, register, progress, favourites, origin, pattern).
 * The deck changes when the panel is closed with Done.
 */
export function deckPicker(onChange: (d: Deck) => void, initial: Deck = { type: "all" }) {
  const f: Filters =
    initial.type === "filtered"
      ? { ...emptyFilters(), ...initial.filters }
      : { ...emptyFilters(), favourites_only: initial.type === "favourites", frequencies: initial.type === "core" ? [1] : [] };
  const bar = h("button", { class: "dropdown-bar", "aria-expanded": "false" });
  const panelSlot = h("div", { class: "panel-slot" });
  let open = false;
  const drawBar = () => {
    clear(
      bar,
      h("span", { class: "dropdown-label" + (activeFilterCount(f) ? " on" : "") }, filterSummary(f)),
      h("span", { class: "dropdown-caret", "aria-hidden": "true" }, open ? "▴" : "▾"),
    );
    bar.setAttribute("aria-expanded", String(open));
  };
  const setOpen = (v: boolean) => {
    open = v;
    clear(
      panelSlot,
      open
        ? filterPanel(
            f,
            drawBar,
            () => {
              setOpen(false);
              onChange(activeFilterCount(f) ? { type: "filtered", filters: { ...f } } : { type: "all" });
            },
            () => {
              Object.assign(f, emptyFilters());
              setOpen(true);
            },
          )
        : null,
    );
    drawBar();
  };
  bar.addEventListener("click", () => setOpen(!open));
  drawBar();
  return h("div", { class: "deck-picker" }, bar, panelSlot);
}

let lastDeck: Deck = { type: "all" };
let recall = false; // false: see expression → recall meaning; true: see meaning → recall expression

export async function renderStudy(root: HTMLElement) {
  keyHandler = null; // a session left half-way (back, another tab) must not keep grading from here
  const info = h("div", { class: "muted small" });
  const startBtn = h("button", { class: "btn primary block" }, en() ? "Start session" : "开始");

  async function refresh() {
    const [queue, size] = await Promise.all([api.studyQueue(lastDeck, 200), api.deckSize(lastDeck)]);
    info.textContent = en()
      ? `${queue.length} card${queue.length === 1 ? "" : "s"} ready (due + new) · ${size} in deck`
      : `可学习 ${queue.length} 张（复习 + 新词）· 共 ${size} 条`;
    startBtn.disabled = queue.length === 0;
  }

  const directionBtn = h("button", { class: "chip" });
  const drawDirection = () => {
    directionBtn.textContent = recall ? (en() ? "Meaning → expression" : "释义 → 成语") : en() ? "Expression → meaning" : "成语 → 释义";
  };
  directionBtn.addEventListener("click", () => {
    recall = !recall;
    drawDirection();
  });
  drawDirection();

  startBtn.addEventListener("click", async () => {
    const ids = await api.studyQueue(lastDeck, 200);
    if (!ids.length) return toast(en() ? "Nothing to study right now 🎉" : "暂时没有要学的 🎉");
    session(root, await api.summaries(ids));
  });

  clear(
    root,
    pageHeader(en() ? "Flashcards" : "记忆卡片", { back: true }),
    h(
      "section",
      { class: "card" },
      h("label", { class: "field-label" }, en() ? "Deck" : "卡组"),
      deckPicker((d) => {
        lastDeck = d;
        refresh();
      }, lastDeck),
      h("label", { class: "field-label" }, en() ? "Direction" : "方向"),
      h("div", null, directionBtn),
      info,
      startBtn,
    ),
    h(
      "section",
      { class: "card muted small" },
      en()
        ? "Cards you find hard come back sooner; ones you know well are spaced further apart. A card counts as mastered once its review interval reaches 3 weeks."
        : "答错的卡片会更快再出现，熟悉的卡片间隔越来越长。复习间隔达到三周即视为已掌握。",
    ),
  );
  await refresh();
}

let keyHandler: ((e: KeyboardEvent) => void) | null = null;
document.addEventListener("keydown", (e) => {
  if (location.hash.startsWith("#/study") && keyHandler) keyHandler(e);
});

/** Space/Enter already activate a focused button, link or field; the study shortcuts must not take them over. */
function isInteractive(t: EventTarget | null) {
  return t instanceof HTMLElement && (t.isContentEditable || !!t.closest("button, a, input, textarea, select, [role=button]"));
}

function session(root: HTMLElement, cards: Summary[]) {
  const queue = [...cards];
  let reviewed = 0;
  let correct = 0;

  const next = () => {
    const card = queue.shift();
    if (!card) return finish();
    let revealed = false;

    const back = h(
      "div",
      { class: "flash-back" },
      h("div", { class: recall || card.kind === "xiehouyu" ? "hanzi-xl" : "hanzi-lg" }, card.text),
      h("div", { class: "pinyin-lg" }, card.pinyin),
      h("p", { class: "zh" }, card.meaning.zh),
      en() ? h("p", { class: "en" }, card.meaning.en) : null,
      h("a", { class: "small", href: `#/entry/${card.id}` }, en() ? "Full entry ›" : "查看详情 ›"),
    );
    back.setAttribute("aria-hidden", "true"); // on the far side of the card until it flips

    const grades = h(
      "div",
      { class: "grade-row" },
      gradeBtn("again", en() ? "Again" : "忘了"),
      gradeBtn("hard", en() ? "Hard" : "困难"),
      gradeBtn("good", en() ? "Good" : "记得"),
      gradeBtn("easy", en() ? "Easy" : "简单"),
    );
    grades.hidden = true;
    const showBtn = h("button", { class: "btn primary block" }, en() ? "Show answer" : "显示答案");

    function reveal() {
      if (revealed) return;
      revealed = true;
      back.removeAttribute("aria-hidden");
      flash.classList.add("flipped");
      grades.hidden = false;
      showBtn.hidden = true;
    }
    showBtn.addEventListener("click", reveal);

    const flash = h(
      "section",
      { class: "flashcard", onclick: reveal },
      h(
        "div",
        { class: "fc-inner" },
        recall
          ? h("div", { class: "flash-front" }, h("p", { class: "zh big" }, card.meaning.zh), en() ? h("p", { class: "en" }, card.meaning.en) : null)
          : h("div", { class: "flash-front" }, h("div", { class: "hanzi-xl" }, card.kind === "xiehouyu" ? `${card.text.split("——")[0]} ——？` : card.text)),
        back,
      ),
    );

    let grading = false;
    async function grade(g: Grade) {
      if (grading || !revealed) return; // ignore double taps
      grading = true;
      grades.querySelectorAll("button").forEach((b) => ((b as HTMLButtonElement).disabled = true));
      const result = await api.review(card!.id, g);
      reviewed++;
      if (g !== "again") correct++;
      if (result.interval === 0) queue.push(card!); // not learnt yet: see it again this session
      next();
    }
    function gradeBtn(g: Grade, text: string) {
      return h("button", { class: `btn grade grade-${g}`, onclick: () => grade(g) }, text);
    }
    keyHandler = (e: KeyboardEvent) => {
      if (!showBtn.isConnected) {
        keyHandler = null; // this card is no longer on screen
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if ((e.key === " " || e.key === "Enter") && !revealed) {
        if (isInteractive(e.target)) return;
        e.preventDefault();
        reveal();
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        grade((["again", "hard", "good", "easy"] as Grade[])[Number(e.key) - 1]);
      }
    };

    clear(
      root,
      pageHeader(en() ? "Flashcards" : "记忆卡片", { right: englishToggle(() => { queue.unshift(card); next(); }) }),
      h("div", { class: "muted small center" }, en() ? `${queue.length + 1} left` : `剩余 ${queue.length + 1}`),
      flash,
      showBtn,
      grades,
      h("p", { class: "muted small center kbd-hint" }, en() ? "Keyboard: Space to show · 1–4 to grade" : "键盘：空格显示答案 · 1–4 评分"),
    );
  };

  const finish = () => {
    keyHandler = null;
    clear(
      root,
      pageHeader(en() ? "Session complete" : "完成"),
      h(
        "section",
        { class: "card center" },
        h("div", { class: "big-emoji" }, "🎉"),
        h("p", null, en() ? `${reviewed} reviews · ${Math.round((100 * correct) / Math.max(1, reviewed))}% remembered` : `复习 ${reviewed} 次 · 记住 ${Math.round((100 * correct) / Math.max(1, reviewed))}%`),
        h("button", { class: "btn primary", onclick: () => renderStudy(root) }, en() ? "Back" : "返回"),
      ),
    );
  };

  next();
}
