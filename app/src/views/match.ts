import { api } from "../api";
import type { Deck, MatchCard } from "../types";
import { h, clear, en, pageHeader, peekText } from "../ui";
import { deckPicker } from "./study";
import { saveResult } from "../results";

let deck: Deck = { type: "all" };

export async function renderMatch(root: HTMLElement, [mode]: string[]) {
  const m = mode as "synonym" | "antonym";
  const title = m === "synonym" ? (en() ? "Synonym match 近义配对" : "近义配对") : en() ? "Antonym match 反义配对" : "反义配对";
  const cards = await api.matchCards(deck, m, 5, en());
  const header = pageHeader(title, { back: true });
  const picker = deckPicker((d) => { deck = d; renderMatch(root, [mode]); }, deck);
  if (cards.length < 4) {
    clear(root, header, picker, h("div", { class: "empty" }, en() ? "Not enough entries with this data in the deck." : "这个卡组的数据不够。"));
    return;
  }

  const left = cards.filter((c) => c.is_idiom);
  const partnerOf = (c: MatchCard) => cards.find((x) => x.pair === c.pair && !x.is_idiom)!;
  let selected: { card: MatchCard; el: HTMLButtonElement } | null = null;
  let done = 0;
  let mistakes = 0;
  const missedIds = new Set<string>();
  const status = h("div", { class: "muted small center" }, en() ? "Pop the bubbles in pairs: tap an expression, then its partner." : "成对戳破泡泡：先点一个词语，再点与它配对的那个。");
  const pond = h("div", { class: `pond pond-${m}` });

  // A little burst of sparks from the centre of a popped bubble.
  const sparks = (el: HTMLElement) => {
    const pr = pond.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const cx = r.left - pr.left + r.width / 2;
    const cy = r.top - pr.top + r.height / 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const d = 34 + Math.random() * 30;
      const s = h("span", { class: "spark", style: `left:${cx}px;top:${cy}px;--tx:${Math.cos(a) * d}px;--ty:${Math.sin(a) * d}px` });
      pond.appendChild(s);
      setTimeout(() => s.remove(), 650);
    }
  };
  const pop = (el: HTMLButtonElement) => {
    el.classList.remove("sel");
    el.classList.add("pop");
    sparks(el);
    setTimeout(() => (el.style.visibility = "hidden"), 360); // keep its space so the others don't jump
  };

  function finish() {
    api.gamePlayed();
    const items = left.map((c) => ({ id: c.entry_id, text: c.face }));
    saveResult({
      at: Date.now(),
      game: m,
      score: en() ? `${mistakes} mistake${mistakes === 1 ? "" : "s"}` : `错 ${mistakes} 次`,
      right: items.filter((x) => !missedIds.has(x.id)),
      missed: items.filter((x) => missedIds.has(x.id)),
    });
    clear(
      status,
      h("p", { class: "good" }, en() ? `🎉 All popped! ${mistakes} mistake${mistakes === 1 ? "" : "s"}.` : `🎉 全部戳破！错了 ${mistakes} 次。`),
    );
    pond.replaceWith(
      h(
        "section",
        { class: "card" },
        h("h3", null, en() ? "The pairs — tap one for its meaning" : "配对结果 · 点词语看释义"),
        left.map((c) =>
          h(
            "div",
            { class: "pair-row" },
            h("button", { class: "chip link", onclick: () => peekText(c.face) }, c.face),
            h("span", { class: "muted" }, m === "synonym" ? "≈" : "↔"),
            h("button", { class: "chip link", onclick: () => peekText(partnerOf(c).face) }, partnerOf(c).face),
          ),
        ),
        h("button", { class: "btn primary block", onclick: () => renderMatch(root, [mode]) }, en() ? "Play again" : "再来一局"),
      ),
    );
  }

  const bubble = (c: MatchCard) => {
    const long = [...c.face].length > 6;
    const b = h(
      "button",
      {
        class: `bubble ${c.is_idiom ? "b-idiom" : "b-partner"}${long ? " long" : ""}`,
        style: `--d:${(2.6 + Math.random() * 1.8).toFixed(2)}s;--delay:${(-Math.random() * 3).toFixed(2)}s`,
      },
      c.face,
    ) as HTMLButtonElement;
    b.addEventListener("click", () => {
      if (b.classList.contains("pop")) return;
      if (!selected || selected.card.is_idiom === c.is_idiom || selected.el === b) {
        selected?.el.classList.remove("sel");
        if (selected?.el === b) return void (selected = null);
        selected = { card: c, el: b };
        b.classList.add("sel");
        return;
      }
      const other = selected;
      selected = null;
      if (other.card.pair === c.pair) {
        pop(b);
        pop(other.el);
        navigator.vibrate?.(18);
        api.quizAnswer(c.entry_id, true);
        if (++done === left.length) setTimeout(finish, 450);
      } else {
        mistakes++;
        const idiom = other.card.is_idiom ? other.card : c;
        api.quizAnswer(idiom.entry_id, false);
        missedIds.add(idiom.entry_id);
        for (const el of [b, other.el]) {
          el.classList.remove("sel");
          el.classList.add("wrong");
          setTimeout(() => el.classList.remove("wrong"), 450);
        }
      }
    });
    return b;
  };

  clear(pond, cards.map(bubble));
  clear(root, header, picker, status, pond);
}
