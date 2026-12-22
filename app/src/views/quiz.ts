import { api } from "../api";
import type { Deck, Question, QuestionKind } from "../types";
import { h, clear, en, pageHeader, toast, peekText } from "../ui";
import { deckPicker } from "./study";
import { loadResults, saveResult, gameName, scoreLine } from "../results";

const KINDS: { kind: QuestionKind; zh: string; en: string }[] = [
  { kind: "meaning_to_idiom", zh: "看释义选成语", en: "Meaning → expression" },
  { kind: "idiom_to_meaning", zh: "看成语选释义", en: "Expression → meaning" },
  { kind: "missing_char", zh: "填空缺的字", en: "Missing character" },
  { kind: "sentence_cloze", zh: "例句填空", en: "Fill the sentence" },
  { kind: "pinyin", zh: "选正确拼音", en: "Pinyin & tones" },
  { kind: "synonym", zh: "选近义词", en: "Synonym" },
  { kind: "antonym", zh: "选反义词", en: "Antonym" },
];

const INSTRUCTION: Record<QuestionKind, [string, string]> = {
  meaning_to_idiom: ["哪个成语符合这个意思？", "Which expression matches this meaning?"],
  idiom_to_meaning: ["这个是什么意思？", "What does this mean?"],
  missing_char: ["缺的是哪个字？", "Which character is missing?"],
  sentence_cloze: ["哪个填进句子最合适？", "Which fits the sentence?"],
  pinyin: ["哪个拼音正确？", "Which pinyin is correct?"],
  synonym: ["哪个是近义词？", "Which is a synonym?"],
  antonym: ["哪个是反义词？", "Which is an antonym?"],
};

const prefs: { deck: Deck; kinds: QuestionKind[]; count: number } = {
  deck: { type: "all" },
  kinds: KINDS.map((k) => k.kind),
  count: 10,
};

export function renderQuiz(root: HTMLElement, [mode]: string[]) {
  const timed = mode === "timed";
  const title = timed ? (en() ? "Timed challenge" : "限时挑战") : en() ? "Quiz" : "测验";

  const kindChips = h(
    "div",
    { class: "chip-group" },
    KINDS.map((k) => {
      const b = h("button", { class: `chip ${prefs.kinds.includes(k.kind) ? "on" : ""}` }, en() ? k.en : k.zh);
      b.addEventListener("click", () => {
        prefs.kinds = prefs.kinds.includes(k.kind) ? prefs.kinds.filter((x) => x !== k.kind) : [...prefs.kinds, k.kind];
        b.classList.toggle("on", prefs.kinds.includes(k.kind));
      });
      return b;
    }),
  );
  const countSel = h(
    "select",
    { class: "select", onchange: (e: Event) => (prefs.count = Number((e.target as HTMLSelectElement).value)) },
    [5, 10, 20, 30].map((n) => h("option", { value: String(n), selected: n === prefs.count }, String(n))),
  );

  const start = async () => {
    if (!prefs.kinds.length) return toast(en() ? "Pick at least one question type" : "请至少选择一种题型");
    const questions = await api.quiz(prefs.deck, prefs.kinds, timed ? 60 : prefs.count, en() ? "en" : "zh", timed);
    if (!questions.length) return toast(en() ? "Not enough entries in this deck for these question types" : "这个卡组的词条不够出题");
    if (!timed && questions.length < prefs.count)
      toast(en() ? `This deck has enough for ${questions.length} different questions` : `这个卡组只够出 ${questions.length} 道不同的题`);
    play(root, title, questions, timed);
  };

  clear(
    root,
    pageHeader(title, { back: true }),
    h(
      "section",
      { class: "card" },
      timed ? h("p", { class: "muted" }, en() ? "60 seconds. Every correct answer scores a point." : "60 秒，答对一题得一分。") : null,
      h("label", { class: "field-label" }, en() ? "Deck" : "卡组"),
      deckPicker((d) => (prefs.deck = d), prefs.deck),
      h("label", { class: "field-label" }, en() ? "Question types" : "题型"),
      kindChips,
      timed ? null : [h("label", { class: "field-label" }, en() ? "Questions" : "题数"), countSel],
      h("button", { class: "btn primary block", onclick: start }, en() ? "Start" : "开始"),
    ),
    h("a", { class: "small center block", href: "#/games/history" }, en() ? "Past results 历史成绩 ›" : "历史成绩 ›"),
  );
}

/** A finished quiz, kept on this device so it can be reviewed later. */
/** Every finished game, newest first, each with the expressions it used (right / missed). */
export function renderQuizHistory(root: HTMLElement) {
  const past = loadResults();
  const chips = (xs: { id: string; text: string }[]) =>
    h("div", { class: "chip-group" }, xs.map((x) => h("a", { class: "chip link", href: `#/entry/${x.id}` }, x.text)));
  clear(
    root,
    pageHeader(en() ? "Past results 历史成绩" : "历史成绩", { back: true }),
    past.length
      ? past.map((r) =>
          h(
            "section",
            { class: "card" },
            h("h3", null, [gameName(r), new Date(r.at).toLocaleString(), scoreLine(r)].filter(Boolean).join(" · ")),
            r.missed.length ? [h("div", { class: "muted small" }, en() ? `✗ Missed (${r.missed.length})` : `✗ 答错 (${r.missed.length})`), chips(r.missed)] : null,
            r.right.length ? [h("div", { class: "muted small" }, en() ? `✓ Got right / played (${r.right.length})` : `✓ 答对 / 用到 (${r.right.length})`), chips(r.right)] : null,
          ),
        )
      : h("div", { class: "empty" }, en() ? "No games yet. Every finished game appears here with the expressions it used." : "还没有记录。每局完成的游戏和用到的词语都会保存在这里。"),
  );
}

/** The expression a question was about, as shown in the end-of-game review. */
function questionLabel(q: Question): string {
  if (q.kind === "missing_char") return q.prompt.replace("＿", q.options[q.answer]);
  if (q.kind === "meaning_to_idiom" || q.kind === "sentence_cloze") return q.options[q.answer];
  return q.prompt;
}

function uniqueByEntry(qs: Question[]): Question[] {
  const seen = new Set<string>();
  return qs.filter((q) => !seen.has(q.entry_id) && (seen.add(q.entry_id), true));
}

/** A card of tappable expressions from the finished game (nothing if the list is empty). */
function reviewList(heading: string, all: Question[]) {
  const qs = uniqueByEntry(all);
  if (!qs.length) return null;
  return h(
    "section",
    { class: "card" },
    h("h3", null, `${heading} (${qs.length})`),
    h("div", { class: "chip-group" }, qs.map((q) => h("a", { class: "chip link", href: `#/entry/${q.entry_id}` }, questionLabel(q)))),
  );
}

function play(root: HTMLElement, title: string, questions: Question[], timed: boolean) {
  let i = 0;
  let score = 0;
  const missed: Question[] = [];
  const right: Question[] = [];
  let timeLeft = 60;
  let timer: number | undefined;
  let over = false;
  const clock = h("span", { class: "clock clock-ring", style: "--p:100" });
  let streak = 0;

  if (timed) {
    // Count down against the wall clock: a sleeping phone or a hidden tab doesn't stop the 60 seconds.
    const deadline = Date.now() + timeLeft * 1000;
    const tick = () => {
      timeLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      clock.textContent = `${timeLeft}s`;
      clock.style.setProperty("--p", String((timeLeft / 60) * 100));
      clock.classList.toggle("low", timeLeft <= 10);
      if (timeLeft <= 0 || !root.isConnected) finish();
    };
    clock.textContent = "60s";
    timer = window.setInterval(tick, 250);
    const onVisible = () => {
      if (over) document.removeEventListener("visibilitychange", onVisible);
      else if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
  }

  function finish() {
    if (over) return;
    over = true;
    clearInterval(timer);
    if (!root.isConnected) return;
    api.gamePlayed();
    // One chip per expression, even if a small deck asked about it more than once.
    const asItems = (qs: Question[]) => uniqueByEntry(qs).map((q) => ({ id: q.entry_id, text: questionLabel(q) }));
    saveResult({ at: Date.now(), game: timed ? "timed" : "quiz", score, total: i, right: asItems(right), missed: asItems(missed) });
    clear(
      root,
      pageHeader(title, { back: true }),
      h(
        "section",
        { class: "card center" },
        h("div", { class: "big-emoji" }, score === i && i > 0 ? "🏆" : "✅"),
        h("p", { class: "score" }, timed ? `${score}` : `${score} / ${i}`),
        h("p", { class: "muted" }, timed ? (en() ? "correct in 60 seconds" : "60 秒答对题数") : en() ? "correct" : "答对"),
        h("button", { class: "btn primary", onclick: () => renderQuiz(root, [timed ? "timed" : "quiz"]) }, en() ? "Play again" : "再来一次"),
        h("a", { class: "small", href: "#/games/history" }, en() ? "All past results ›" : "全部历史成绩 ›"),
      ),
      reviewList(en() ? "✗ Missed — review these" : "✗ 答错的（需要复习）", missed),
      reviewList(en() ? "✓ Got right" : "✓ 答对的", right),
    );
  }

  function show() {
    if (over) return;
    const q = questions[i];
    if (!q) return finish();
    let answered = false;
    const feedback = h("div", { class: "feedback" });
    const hanziOptions = ["meaning_to_idiom", "sentence_cloze", "synonym", "antonym"].includes(q.kind);
    const buttons = q.options.map((opt, idx) =>
      h(
        "button",
        {
          class: `option ${q.kind === "idiom_to_meaning" ? "option-text" : "option-hanzi"}`,
          onclick: async () => {
            if (answered) {
              // After answering, tap any option to see what it means.
              if (hanziOptions) peekText(opt);
              return;
            }
            answered = true;
            const ok = idx === q.answer;
            if (ok) {
              score++;
              streak++;
              right.push(q);
            } else {
              streak = 0;
              missed.push(q);
            }
            buttons[q.answer].classList.add("correct");
            buttons[q.answer].prepend("✓ ");
            if (!ok) {
              buttons[idx].classList.add("wrong");
              buttons[idx].prepend("✗ ");
            }
            if (!hanziOptions) buttons.forEach((b) => b.setAttribute("aria-disabled", "true"));
            api.quizAnswer(q.entry_id, ok);
            i++;
            if (timed) {
              setTimeout(show, ok ? 350 : 900);
            } else {
              clear(
                feedback,
                h("span", { class: ok ? "good" : "bad" }, ok ? (en() ? "Correct!" : "答对了！") : en() ? "Not quite." : "答错了。"),
                h("a", { href: `#/entry/${q.entry_id}`, class: "small" }, en() ? " See entry ›" : " 查看词条 ›"),
                hanziOptions ? h("div", { class: "muted small" }, en() ? "Tap any option to see what it means. 点选项可查看释义" : "点任一选项可查看释义") : null,
                h("button", { class: "btn primary block", onclick: show }, i < questions.length ? (en() ? "Next" : "下一题") : en() ? "Finish" : "完成"),
              );
            }
          },
        },
        opt,
      ),
    );
    const [instZh, instEn] = INSTRUCTION[q.kind];
    clear(
      root,
      pageHeader(title, { back: true, right: timed ? clock : null }),
      h(
        "div",
        { class: "muted small center quiz-status" },
        timed ? `${en() ? "Score" : "得分"} ${score}` : `${i + 1} / ${questions.length}`,
        streak >= 2 ? h("span", { class: "streak" }, `🔥 ×${streak}`) : null,
      ),
      h(
        "section",
        { class: "card question" },
        h("div", { class: "muted small" }, en() ? `${instZh} ${instEn}` : instZh),
        h("div", { class: q.kind === "meaning_to_idiom" || q.kind === "sentence_cloze" ? "prompt-text" : "prompt-hanzi" }, q.prompt),
        q.prompt_en && en() ? h("div", { class: "en" }, q.prompt_en) : null,
      ),
      h("div", { class: "options" }, buttons),
      feedback,
    );
  }

  show();
}
