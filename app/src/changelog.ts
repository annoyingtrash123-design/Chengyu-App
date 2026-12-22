// "What's new", shown in Me → Updates and after an update is applied.
// Add a new entry at the top whenever a user-visible change ships.

export interface Release {
  version: string;
  date: string;
  en: string[];
  zh: string[];
}

export const CHANGELOG: Release[] = [
  {
    version: "0.27",
    date: "2026-12-21",
    en: [
      "Games now use four-character expressions only (answers, options and pairs included), except the timed challenge and flashcards, which keep the full mix of sayings and lines.",
      "All games restyled: memory cards flip over with a seal-stamped back; quiz answers pop or shake, the timed challenge has a draining clock ring and a streak counter; unscramble uses ivory mahjong-style tiles that light up when solved; the crossword sits on rice paper with a red seal on each solved word; the idiom chain shows the shared character linking each move; flashcards flip like a real card; the Games page is a grid of tiles.",
      "Synonym and antonym match are now a pond of floating bubbles: tap an expression, then its partner, and the pair pops. At the end you see all the pairs, each tappable for its meaning.",
    ],
    zh: [
      "游戏只用四字词语（包括答案、选项和配对），限时挑战和记忆卡片除外，仍包含所有俗语、名句等。",
      "所有游戏换新外观：翻牌配对的卡片会翻转，背面印着“成”字印章；测验答对会弹一下、答错会晃动，限时挑战有倒计时圆环和连对计数；拼成语改用象牙色麻将牌，拼对时逐字亮起；填字游戏铺在宣纸上，填对的词盖上红色印章；成语接龙用相同的字把每一步连起来；记忆卡片像真卡片一样翻面；游戏页改为方块排列。",
      "近义配对、反义配对改成漂浮的泡泡：先点一个词语，再点与它配对的那个，两个泡泡一起破掉。结束时列出所有配对，点一下可看释义。",
    ],
  },
  {
    version: "0.26",
    date: "2026-11-24",
    en: [
      "Pinyin now shows the spoken tones of 一 and 不, as in 现代汉语词典: 不吝赐教 bú lìn cì jiào, 一心一意 yì xīn yí yì (1,231 entries). 一 keeps yī in 第一, 统一, 万一 and similar. Changed syllables are underlined; tap one for the rule. Tone-number search finds either form (bu4lin4 or bu2lin4).",
      "Search: your recent searches are listed when the search box is empty; tap one to search again, × to remove it. A search is remembered when you open a result or press Enter.",
      "Home's five chengyu of the day no longer repeat: they work through every ★★★/★★ chengyu (about 5,270, roughly three years) before any comes back, then start a new shuffled round.",
    ],
    zh: [
      "拼音改为标注“一”“不”的实际变调，与《现代汉语词典》一致：不吝赐教 bú lìn cì jiào，一心一意 yì xīn yí yì（共 1,231 条）。“第一”“统一”“万一”等仍读 yī。变调的音节带下划线，点一下可看说明；按声调数字搜索时两种写法都能找到（bu4lin4 或 bu2lin4）。",
      "搜索：搜索框为空时显示最近搜索，点一下再次搜索，点 × 删除。打开搜索结果或按回车时会记住这次搜索。",
      "首页每日五个成语不再重复：轮完全部 ★★★/★★ 成语（约 5,270 个，约三年）后才会再出现，然后重新打乱开始新一轮。",
    ],
  },
  {
    version: "0.25",
    date: "2026-11-13",
    en: [
      "Famous lines (名句): about 700 English example translations showed a placeholder (§) or the Chinese line itself; they now give the line in English.",
      "Synonym/antonym lists of ordinary idioms no longer include quotations (名句); a quotation's own entry still links to the plain idioms it matches.",
      "Games: the idiom chain, unscramble and crossword accept alternative forms (玉食锦衣 for 锦衣玉食) and traditional characters; the chain continues from the form you typed.",
      "Quiz: the English hint no longer gives the answer away; near-synonyms are no longer offered as wrong answers; small decks don't repeat a question; 一 and 不 keep their written tones in pinyin questions.",
      "Timed challenge keeps counting while the phone sleeps; crossword 'Show answers' keeps the words you got right; memory cards prefer short meanings; a study key press after leaving a session no longer grades a card.",
      "Full synonym/antonym check of all 35,000 links: 1,270 wrong links removed (items that only shared a topic, \"opposites\" that were merely different, garbled phrases, second forms of the entry) and 7 moved to the right list; each was agreed by two independent reviewers or decided case by case in a final check.",
      "15 expressions that were stored twice are now one entry with a variant form (e.g. 天翻地覆 under 翻天覆地, 远水不解近渴 under 远水解不了近渴, 亲临其境 under 身临其境).",
      "Labels: 1,400 missing labels added where they clearly fit (e.g. 废寝忘食 and 孜孜不倦 now under 勤奋敬业 Diligence & dedication), checked against the rule that a label never covers both sides of an opposite.",
      "Study (flashcards) is now the first item under the Games tab, so the tab bar has five tabs instead of six.",
      "Accessibility: grey text, tab labels, stars and source lines are darker so they meet contrast guidelines; keyboard users see a focus ring; screen readers get names for crossword and unscramble squares; no more empty page headings.",
      "Star ratings checked for coherence (upgrades only): 556 expressions raised to ★★★ (e.g. 失败是成功之母, 临时抱佛脚, 床前明月光，疑是地上霜) and 664 raised to ★★ (e.g. 血浓于水, 山外有山，天外有天).",
    ],
    zh: [
      "名句：约 700 条例句的英文翻译原先显示占位符（§）或直接引用中文原句，现已改为英文译文。",
      "普通成语的近义词/反义词列表不再收录名句；名句词条本身仍关联与之意思相同的成语。",
      "游戏：成语接龙、拼成语和填字游戏接受异形词（如“玉食锦衣”）和繁体字；接龙按你输入的写法接下去。",
      "测验：英文提示不再泄露答案；近义词不再作为错误选项；小卡组不再重复出题；拼音题中“一”“不”保持原调。",
      "限时挑战在手机休眠时照常计时；填字游戏“看答案”会保留已答对的词；翻牌配对优先用简短释义；离开学习后按键不会再给卡片评分。",
      "全面核查约 35,000 条近义词/反义词关联：删除 1,270 条错误关联（仅话题相同、并非真正相反、表述有误或只是本词的另一种形式），7 条移到正确的列表；每处改动均经两位审校独立确认，或在终审中逐条裁定。",
      "15 个重复收录的说法合并为一个词条，另一种写法列为异形（如“天翻地覆”并入“翻天覆地”，“远水不解近渴”并入“远水解不了近渴”，“亲临其境”并入“身临其境”）。",
      "标签：补上 1,400 个明显适用却缺失的标签（如“废寝忘食”“孜孜不倦”加入“勤奋敬业”），并核对同一标签不会同时涵盖相反两面。",
      "“记忆卡片”移到“游戏”页的第一项，底部标签栏由六个减为五个。",
      "无障碍：灰色文字、底部标签、星级和出处颜色加深，符合对比度标准；键盘操作时显示焦点框；读屏软件可读出填字和拼字格子；去掉空的页面标题。",
      "统一核查星级（只升不降）：556 条升为 ★★★（如“失败是成功之母”“临时抱佛脚”“床前明月光，疑是地上霜”），664 条升为 ★★（如“血浓于水”“山外有山，天外有天”）。",
    ],
  },
  {
    version: "0.24",
    date: "2026-11-12",
    en: [
      "Within each star rating, lists and new study cards now come most common first (by corpus frequency), instead of alphabetically.",
      "27 crude sayings removed, along with their links and mentions in other entries.",
    ],
    zh: [
      "同一星级内，列表和新学习卡片改为按语料频率从常用到少用排列，不再按拼音字母顺序。",
      "删除 27 条粗俗说法，以及其他词条中对它们的关联和引用。",
    ],
  },
  {
    version: "0.23",
    date: "2026-11-11",
    en: [
      "My tags: give any entry your own tags (e.g. 考试必背, essay words) from the new card at the bottom of each entry. Filter by them in List, study them as a deck, and rename or delete them under Me. They are saved with your progress and included in backups.",
    ],
    zh: [
      "我的标签：在每个词条底部的新卡片中，可给词条加上自己的标签（如“考试必背”“作文用词”）。可在列表中按标签筛选、作为学习卡组，并在“我的”页重命名或删除。标签随学习进度保存，也包含在备份中。",
    ],
  },
  {
    version: "0.22",
    date: "2026-11-11",
    en: [
      "Consistency review of all synonym and antonym links: every link now goes both ways (about 2,700 one-way links completed), and no expression is listed as both a synonym and an antonym of another.",
      "Warning proverbs are linked by what they advise: 欲速则不达 is a synonym of 循序渐进 and an antonym of 拔苗助长, not a synonym of both. About 70 such chains were corrected.",
      "A synonym with the opposite tone now carries a small 褒 or 贬 mark (e.g. 巧舌如簧 under 能言善辩). About 40 pairs that were not really synonyms were unlinked.",
      "About 310 weak or wrong synonym and antonym links removed after a pair-by-pair check, and a few English and pinyin slips fixed in the new phrases (e.g. 踏实 is tā shi).",
      "About 20 more label corrections.",
      "78 of the new phrases that were plain everyday wording (生日快乐, 时时刻刻, 心情愉快, 互相支持…) removed again; related expressions that were unlinked now share a label where they belong together.",
    ],
    zh: [
      "全面核对近义、反义关联：所有关联均为双向（补全约 2,700 条单向关联），不再有同时列为近义和反义的情况。",
      "警示类俗语按其主张来关联：“欲速则不达”与“循序渐进”近义、与“拔苗助长”反义，不再同时是两者的近义。共改正约 70 处。",
      "褒贬色彩相反的近义词加上“褒”“贬”小标记（如“能言善辩”下的“巧舌如簧”）；约 40 对并非真正近义的已取消关联。",
      "逐对核查后删除约 310 条牵强或错误的近反义关联，并修正新词条中的个别英文和拼音错误（如“踏实”读 tā shi）。",
      "另修正约 20 处标签。",
      "删去 78 个过于普通的新增词语（如“生日快乐”“时时刻刻”“心情愉快”“互相支持”）；取消关联但意思相关的词语，在合适时归入同一标签。",
    ],
  },
  {
    version: "0.21",
    date: "2026-11-10",
    en: [
      "About 210 more four-character phrases from the dictionary's explanations and usage notes (e.g. 待人和善, 彼此默契, 虚心纳谏, 宾客云集, 开拓进取, 无论如何), and about 80 more written forms that now find their entry (生活简朴 → 生活俭朴, 处境困难 → 处境艰难).",
      "About 130 more from example sentences and origin stories (e.g. 清者自清, 事已至此, 弥足珍贵, 精彩纷呈, 儿孙满堂, 阖家团圆), plus about 60 more written forms.",
    ],
    zh: [
      "再增约 210 个释义和用法说明中常见的四字词语（如“待人和善”“彼此默契”“虚心纳谏”“宾客云集”“开拓进取”“无论如何”），另有约 80 个异写形式可直接查到对应词条（如“生活简朴”→“生活俭朴”）。",
      "又从例句和出处故事中新增约 130 个四字词语（如“清者自清”“事已至此”“弥足珍贵”“精彩纷呈”“儿孙满堂”“阖家团圆”），另增约 60 个异写形式。",
    ],
  },
  {
    version: "0.20",
    date: "2026-11-10",
    en: [
      "About 560 new plain four-character phrases (四字词语) of the kind used in the dictionary's own explanations — e.g. 文思敏捷, 心胸开阔, 困难重重, 游人如织, 阳光明媚, 头脑灵活 — each with meaning, examples, usage notes and links to related expressions. Wherever they appear in other entries' explanations they can now be tapped.",
    ],
    zh: [
      "新增约 560 个常用四字词语（释义里常见的那类，如“文思敏捷”“心胸开阔”“困难重重”“游人如织”“阳光明媚”“头脑灵活”），均有释义、例句、用法和近反义关联；在其他词条释义中出现时可直接点开。",
    ],
  },
  {
    version: "0.19",
    date: "2026-11-09",
    en: [
      "The app is now called 语林词典 (Yulin): on the home screen, in the title and when installing.",
      "Home shows five chengyu of the day: swipe left and right, or tap one in the row at the top.",
      "Expressions inside meanings, origins and usage notes (e.g. 沟壑纵横 in the gloss of 千山万壑) can be tapped when they have their own entry.",
      "New: 山峦重叠 (ridge upon ridge), linked with 层峦叠嶂, 千山万壑 and 连绵起伏.",
    ],
    zh: [
      "应用正式更名为“语林词典”（主屏幕图标、标题和安装提示均已更新）。",
      "首页每天五个成语：左右滑动，或点上方的词切换。",
      "释义、出处和用法里出现的其他词语（如“千山万壑”释义中的“沟壑纵横”）如有词条，可直接点开。",
      "新增“山峦重叠”，与“层峦叠嶂”“千山万壑”“连绵起伏”互相关联。",
    ],
  },
  {
    version: "0.18",
    date: "2026-10-29",
    en: [
      "Past results now keep every game, not just quizzes: idiom chain, unscramble, crossword, memory and synonym/antonym match, each with the expressions it used.",
      "Idiom chain: giving up shows a valid answer as the next link, with its pinyin and meaning.",
      "Crossword: new “Type answers” mode — write each expression yourself instead of picking from the characters.",
      "Contents map fills the whole screen, corners included, with bigger bubbles; tapping in, the bubbles spread out from the preview, and going back folds them back in.",
      "Contents map: going back from an entry returns to the bubbles you opened it from.",
      "Contents map: pinch (or scroll) to zoom and drag to look around inside the map; the rest of the screen stays put.",
      "时移事易 added as another form of 时移世易; 一语惊四座 as another form of 语惊四座; new saying 一语惊醒梦中人.",
      "Search understands traditional characters: 一語成讖 finds 一语成谶.",
      "Label clean-up: every one-sided label (懒惰, 恐惧胆怯, 文笔出众, 美德, 友情, 冲突纷争…) was checked, and about 650 expressions filed under the opposite of their meaning were moved to the right label (锲而不舍 → 勤奋敬业, 江郎才尽 out of 文笔出众, 酒肉朋友 → 交友不慎, 化干戈为玉帛 → 团结协作). Opening a label no longer mixes synonyms and antonyms.",
      "Back button works like an app: it steps out of what you opened, then to a blank Search page, and the next press closes the app (after a search: results, then blank, one more press stays, then closes); switching tabs no longer piles up in the back history.",
      "The tab bar hides while the keyboard is open, so the search box sits right on the keyboard.",
    ],
    zh: [
      "历史成绩现在保存所有游戏：成语接龙、拼成语、填字、翻牌和近反义配对，每局都列出用到的词语。",
      "成语接龙：认输时显示一个可以接的成语（含拼音和释义）。",
      "填字游戏：新增“自己输入”模式，不用选字，直接写出整个成语。",
      "内容总览铺满整个屏幕（包括四角），气泡更大；放大时气泡从预览中展开，返回时再收回去。",
      "内容总览：从词条返回时回到打开它的那一层气泡。",
      "内容总览：可双指缩放、拖动查看，页面其他部分不动。",
      "收录“时移事易”（“时移世易”的另一写法）、“一语惊四座”（“语惊四座”的另一写法），新增俗语“一语惊醒梦中人”。",
      "搜索支持繁体字：输入“一語成讖”也能找到“一语成谶”。",
      "标签整理：逐一检查了所有单向标签（懒惰、恐惧胆怯、文笔出众、美德、友情、冲突纷争等），约 650 个被归到相反意思标签下的词条已移到正确标签（如“锲而不舍”改为勤奋敬业，“江郎才尽”移出文笔出众，“酒肉朋友”改为交友不慎，“化干戈为玉帛”改为团结协作）。同一标签下不再混有近义词和反义词。",
      "返回键更像应用：先退出打开的页面，再回到空白搜索页，再按一次退出应用（搜索后：结果、空白页、再停留一次，然后退出）；切换标签不再计入返回记录。",
      "键盘打开时隐藏底部标签栏，搜索框紧贴键盘。",
    ],
  },
  {
    version: "0.17",
    date: "2026-10-28",
    en: [
      "A full check of every entry: wrong synonyms and antonyms removed, every valid one linked both ways, about 150 duplicate entries merged (the other forms still find the entry in search), headwords changed to the most common form, and hundreds of label, pinyin, example and origin fixes.",
      "Star ratings now reflect how well native speakers know an idiom, not just how often it appears in print: famous story and textbook idioms such as 叶公好龙, 负荆请罪 and 班门弄斧 are now ★★★.",
      "About 450 new entries from the wider frequency list (e.g. 铸剑为犁, 安不忘危, 言有尽而意无穷), and about 440 more verified origins.",
      "New labels: periods of origin (先秦, 秦汉, 魏晋南北朝, 隋唐五代, 宋代, 元代) and specific character traits (honesty, loyalty, kindness, courage, diligence, composure, greed, cruelty, cunning, fickleness).",
      "Contents map (from Me): all entries as zoomable bubbles. Group by label, type or stars, layer type and star filters on top, and tap any bubble to fly into it, down to the expressions themselves.",
      "Me is simpler: study statistics and history removed; Updates and a new About & licences section (content note, privacy, data sources) fold away. Clues and flashcards no longer hide characters with ○.",
      "Home shows the chengyu of the day as the full entry (examples, origin, synonyms, labels) with a favourite button, no need to open it separately.",
      "Search box moved to the bottom of the screen, just above the tabs: bigger and within thumb reach; tap anywhere on the empty page (or the Search tab again) to start typing.",
      "Long lists have a fast-scroll bar on the right: drag it to jump straight to any position.",
      "Study and game decks updated: pick by star tier (★★★/★★/★), by type, or by any label, including the new era and trait labels.",
      "Quizzes and games now use idioms and sayings only (plain phrases stay in the dictionary), and the meaning questions no longer hide characters with ○.",
    ],
    zh: [
      "全面校对所有词条：删去不准确的近义词和反义词，有效的近反义词全部双向链接；合并约一百五十条重复词条（其他写法仍可搜到）；主条目改为最常用的写法；修正大量标签、拼音、例句和出处。",
      "星级改为按母语者的熟悉程度评定，而不只看书面出现频率：叶公好龙、负荆请罪、班门弄斧等成语故事和课本成语现为★★★。",
      "根据更大范围的词频表新增约四百五十条（如铸剑为犁、安不忘危、言有尽而意无穷），并新增约四百四十条经核实的出处。",
      "新增标签：出处时代（先秦、秦汉、魏晋南北朝、隋唐五代、宋代、元代）及具体品格（诚实正直、忠义、仁厚宽容、勇敢无畏、勤奋敬业、沉着镇定、贪婪自私、凶狠残暴、奸诈阴险、反复无常）。",
      "内容总览（在“我的”中打开）：全部词条以气泡呈现，可按标签、类型或星级分组，并叠加类型和星级筛选；点气泡即放大进入，直到具体词条。",
      "“我的”页面更简洁：去掉学习统计和浏览记录；“更新”和新增的“关于与许可”（内容说明、隐私、数据来源）可折叠。提示和卡片不再用〇遮住字。",
      "首页直接显示每日一词的完整词条（例句、出处、近反义词、标签），并可收藏，无需另行打开。",
      "搜索框移到屏幕底部，更大、单手可及；在空白处点一下（或再点“词典”标签）即可输入。",
      "长列表右侧新增快速滚动条：拖动即可直接跳到任意位置。",
      "学习和游戏卡组更新：可按星级（★★★/★★/★）、类型或任一标签选择，包括新的时代和品格标签。",
      "测验和游戏只出成语和俗语等熟语（普通词组仍保留在词典中）；看释义选成语的题目不再用〇遮住字。",
    ],
  },
  {
    version: "0.16",
    date: "2026-10-21",
    en: [
      "Quiz and timed challenge: results list what you got right and wrong, and every finished quiz is kept under Games → Past results.",
      "New period labels: 明代 Ming, 清代 Qing, 民国 Republican era, 国民党 Nationalist and 中共 Communist era, with about 200 new entries — everyday Ming sayings, Qing court and edict phrases (八百里加急, 钦此钦遵, 龙颜大悦), statesmen's lines, May Fourth and Lu Xun phrases, Sun Yat-sen, Chiang Kai-shek and Mao-era sayings and poem lines.",
      "The 三十六计 label is complete again: the five three-character stratagem names are the only entries under four characters.",
      "About 400 famous lines and quotations: Tang and Song poetry, Ming–Qing writers, late-Qing reformers, Republican intellectuals and writers, Mao-era poems, and phrases from 西厢记 and 金瓶梅.",
      "New source labels: 名人名言 Famous quotes, 诗人 Poets, 作家 Writers, 学者·思想家 Thinkers and 政治人物 Statesmen. The 字数 filter now includes 3.",
      "Every origin now shows when its source was written: the dynasty or period, and the year where it is known (e.g. 《悯农》 · 唐 · 约800年).",
    ],
    zh: [
      "测验和限时挑战：结果显示答对和答错的词条，所有完成的测验都保存在“游戏 → 历史成绩”中。",
      "新增时期标签：明代、清代、民国、国民党、中共，并新增约二百条词条：明代俗语、清代朝廷与圣旨用语（八百里加急、钦此钦遵、龙颜大悦）、名臣名句、五四与鲁迅用语、孙中山、蒋介石及毛泽东时代的名言与诗句。",
      "三十六计标签重新补齐：五个三字计名是唯一少于四个字的词条。",
      "新增约四百条名句名言：唐宋诗词、明清文人、晚清维新人物、民国学者作家、毛泽东诗词，以及《西厢记》《金瓶梅》中的常用语。",
      "新增出处标签：名人名言、诗人、作家、学者·思想家、政治人物；“字数”筛选新增 3。",
      "所有出处均标注成书或写作年代：朝代或时期，能确定的注明年份（如《悯农》· 唐 · 约800年）。",
    ],
  },
  {
    version: "0.15",
    date: "2026-10-21",
    en: [
      "Other forms of an expression are now grouped: Also written, Older form, Full form, Short form, and Common error (误作). Where a variant was clearly the standard form it is now the headword (e.g. 防患于未然, 含糊其词, 一笔抹杀).",
      "About 170 more rare literary idioms. Religion labels reviewed: 儒家 Confucian, 道家·道教 Daoist, 佛教 Buddhist and a new 基督教 Christian label.",
      "Entries shorter than four characters have been removed.",
    ],
    zh: [
      "异形词按类型分组显示：也作、旧作、全作、简作，以及“误作”。明显更规范的写法改为主词条（如防患于未然、含糊其词、一笔抹杀）。",
      "新增约一百七十条罕用文学成语；重新整理儒家、道家·道教、佛教标签，并新增基督教标签。",
      "已删除所有少于四个字的词条。",
    ],
  },
  {
    version: "0.14",
    date: "2026-10-21",
    en: [
      "List: search labels in English or Chinese (e.g. 三十六计, 二十四孝, friendship). All filters are shown in full, with Pattern at the bottom.",
      "Export PDF: print or save the current list, filtered or not, as a clean PDF.",
      "About 500 rare literary idioms (label Rare & literary 罕用成语), the missing stratagems 空城计 and 反间计, and new theme entries such as 折柳送别 and 桂林山水甲天下.",
    ],
    zh: [
      "列表：可用中文或英文搜索标签（如三十六计、二十四孝、友情）；所有筛选项完整展开，“结构”放在最后。",
      "导出 PDF：可把当前列表（含筛选结果）打印或保存为 PDF。",
      "新增约五百条罕用文学成语（标签“罕用成语”）、补齐三十六计中的空城计和反间计，以及折柳送别、桂林山水甲天下等主题词条。",
    ],
  },
  {
    version: "0.13",
    date: "2026-10-21",
    en: [
      "Nearly 9,000 entries: about 1,700 more chengyu (story, literary, textbook and exam idioms), plus big new sets of 俗语 (now ~760), 歇后语 (~310), 惯用语 (~570) and 名句 (~580).",
      "New labels: Exam favourites 高考常考 and Often misused 易误用, with the trap explained in each entry's usage note.",
      "New coverage: the 36 stratagems, the 24 filial-piety stories, idioms from the four classic novels, polite and humble phrases, festive wishes, and solar-term and weather sayings.",
      "Hundreds more alternative spellings: searching an older or variant form opens the main entry.",
    ],
    zh: [
      "词条接近九千条：新增约一千七百条成语（典故、文学、课本和高考成语），以及大量俗语（约七百六十条）、歇后语（约三百一十条）、惯用语（约五百七十条）和名句（约五百八十条）。",
      "新增标签“高考常考”和“易误用”，易误用词条的用法说明会解释常见错误。",
      "新增三十六计、二十四孝、四大名著成语、敬辞谦辞、节日祝福语、节气和天气农谚等内容。",
      "新增数百个异形写法：搜索旧写法或异体也能打开主词条。",
    ],
  },
  {
    version: "0.12",
    date: "2026-10-19",
    en: [
      "New game: Crossword. Fill the blanks in a grid of crossing chengyu, with their meanings as clues.",
      "Tap any other expression in an example sentence, or any quiz option or matched card after answering, to see its meaning and open its entry.",
      "The app remembers what you've studied. List rows show 学习中, 已掌握 or 看过 (opened), and Me has Recently viewed and Studied lists.",
      "List rows preview the entry's labels. The bottom tab names are always red.",
      "Over 5,100 entries, covering nearly all of the THUOCL top 5,000 chengyu.",
    ],
    zh: [
      "新游戏“填字游戏”：成语交叉成格，按释义填空。",
      "例句里的其他词语，以及答题后的选项和已配对的卡片，点一下就能看释义并打开词条。",
      "应用会记住你学过的内容：列表显示“学习中”“已掌握”“看过”，“我的”页新增“最近查看”和“学过的”。",
      "列表中直接预览词条标签；底部标签栏文字一直显示为红色。",
      "词条超过五千一百条，几乎涵盖 THUOCL 前五千条成语。",
    ],
  },
  {
    version: "0.11",
    date: "2026-10-14",
    en: [
      "Phase 2 complete: the 1,000 most frequent chengyu (THUOCL) are all in — about 2,170 entries in total.",
      "Frequency stars now follow corpus rank for every chengyu that has one.",
      "New labels: News & officialese, Luxury & extravagance; more variant forms merged (e.g. 独辟蹊径 → 另辟蹊径, 深入民心 → 深入人心).",
    ],
    zh: ["第二阶段完成：一千条最常用成语（THUOCL）全部收录，共约两千一百七十条。", "有语料排名的成语，常用度星级均按排名确定。", "新增“新闻政务用语”“奢华铺张”标签；合并更多异形写法（如 独辟蹊径 → 另辟蹊径，深入民心 → 深入人心）。"],
  },
  {
    version: "0.10",
    date: "2026-10-14",
    en: [
      "Phase 1 complete: every expression on the master list is in, about 1,440 entries in all.",
      "New labels such as Well wishes & greetings, Fleeting time, Comebacks & renewal, Fairness, Adaptability, Public opinion and Wordiness, added to older entries too.",
      "More variant forms linked (e.g. 鼠肚鸡肠 → 小肚鸡肠, 盛世太平 → 太平盛世).",
    ],
    zh: ["第一阶段完成：主词表全部收录，共约一千四百四十条。", "新增“祝福吉语”“光阴飞逝”“东山再起”“公平公正”“灵活应变”“民心民意”“啰唆冗长”等标签，并补加到旧词条。", "关联更多异形写法（如 鼠肚鸡肠 → 小肚鸡肠，盛世太平 → 太平盛世）。"],
  },
  {
    version: "0.9",
    date: "2026-10-14",
    en: [
      "\u201cThemes\u201d are now called \u201cLabels\u201d: an entry can have many, and you can filter by any of them.",
      "The least-common tier is now \u201c★ Uncommon\u201d instead of \u201cLiterary\u201d.",
      "Phase 1 content: over 1,200 entries now.",
    ],
    zh: ["\u201c主题\u201d改称\u201c标签\u201d：一个词条可有多个标签，可按任一标签筛选。", "最低常用度改为\u201c★ 少见\u201d，不再叫\u201c文学\u201d。", "第一阶段内容：现已超过一千二百条。"],
  },
  {
    version: "0.8",
    date: "2026-10-14",
    en: [
      "Variant forms are merged into one entry (e.g. 青山绿水 → 绿水青山), shown as \u201cAlso written\u201d.",
      "Searching a variant, or tapping a synonym written in a variant form, opens the main entry.",
      "75 new entries (phase 1 batches 3–5).",
    ],
    zh: ["异体/异序写法并入同一词条（如 青山绿水 → 绿水青山），显示为\u201c也作\u201d。", "搜索异形词或点击异形写法的近反义词，会打开主词条。", "新增 75 条词目（第一阶段第 3–5 批）。"],
  },
  {
    version: "0.7",
    date: "2026-10-14",
    en: ["List: themes show how many entries they have; empty themes are hidden.", "List remembers your type and theme selection."],
    zh: ["列表：主题显示词条数量，空主题自动隐藏。", "列表会记住你选择的类型和主题。"],
  },
  {
    version: "0.6",
    date: "2026-10-14",
    en: ["Page headings are now red.", "Simpler Me tab: removed the daily goal, backups and (in the web app) reminders."],
    zh: ["页面标题改为红色。", "精简\u201c我的\u201d：移除每日目标、备份，以及网页版中的提醒。"],
  },
  {
    version: "0.5",
    date: "2026-10-14",
    en: [
      "Safer backups: restoring asks first, rejects empty backups and keeps a safety copy.",
      "Flashcards: double taps no longer count twice; keyboard shortcuts (Space, 1–4).",
      "歇后语 punchlines stay hidden until you reveal them; clues no longer give away answers.",
      "Search understands mixed tones (hua4 she) and v for ü (yi jv).",
      "Fixes to 成语接龙, quizzes, tap sizes and narrow screens; a tone note corrected (一 is yì before a 3rd tone).",
    ],
    zh: [
      "备份更安全：恢复前先确认，拒绝空备份，并保留安全副本。",
      "记忆卡片：连点不再重复计分；支持键盘快捷键（空格、1–4）。",
      "歇后语后半句在点击前保持隐藏；提示不再泄露答案。",
      "搜索支持部分带声调（hua4 she）和用 v 代替 ü（yi jv）。",
      "修复成语接龙、测验、按钮大小和窄屏显示；更正变调说明（“一”在第三声前读 yì）。",
    ],
  },
  {
    version: "0.4",
    date: "2026-10-14",
    en: ["Updates now install automatically while you use the app.", "New Updates section in Me, with a manual check and this list.", "The phone's status bar now blends in with the app instead of showing red."],
    zh: ["应用使用时会自动安装更新。", "“我的”中新增“更新”栏目，可手动检查更新并查看更新内容。"],
  },
  {
    version: "0.3",
    date: "2026-10-14",
    en: ["Home shows the chengyu of the day in full: story, examples and usage.", "Search starts empty; new List tab with a drop-down to choose types and themes."],
    zh: ["首页完整展示每日一词：典故、例句和用法。", "搜索页默认空白；新增“列表”页，可通过下拉菜单选择类型和主题。"],
  },
  {
    version: "0.2",
    date: "2026-10-14",
    en: ["Installable web app that works offline.", "Four-colour icon and new colours."],
    zh: ["可安装的网页应用，支持离线使用。", "四色图标和新配色。"],
  },
  {
    version: "0.1",
    date: "2026-10-14",
    en: ["First version: 20 sample entries, search, filters, flashcards and games."],
    zh: ["首个版本：20 个示例词条、搜索、筛选、记忆卡片和游戏。"],
  },
];

export const APP_VERSION = CHANGELOG[0].version;
