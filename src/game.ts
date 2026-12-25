import content from "virtual:content";
import { lastSound, soundsPlayed, unlockAudio } from "./audio";
import type { MovingDayItem, Pack, PackId } from "./content/types";
import { textLog } from "./font";
import { saveShareCard, type ShareCardView } from "./shareCard";
import { linkUrl, shareLink } from "./share";
import { drawFocus, drawToast } from "./ui";
import { attachInput, type InputEvent } from "./input";
import { linkHash, parseLink } from "./link";
import { markMovingDayDone, movingDayDone } from "./player";
import { type CodedAction, MAX_SEED, encodeResult, encodeScenario, ERROR_TEXT, type Result, type Scenario } from "./rules/codes";
import { coachLine } from "./rules/coaching";
import { CONTENT_VERSION } from "./rules/constants";
import { drawMovingDay } from "./rules/movingDay";
import { dealTrip, type Deal } from "./rules/deal";
import { spicySeed } from "./rules/spicySeed";
import { bagLabel, isRide, RIDE_BAGS } from "./rules/trip";
import { weighIn } from "./rules/scale";
import { replay } from "./rules/replay";
import { singaporeDate, todayButton, todayLabel, todaySeed } from "./rules/today";
import { comparisonStamps, earnStamps, ownedStamps, roundStamps, stampList } from "./stamps";
import { passportScene } from "./scenes/passport";
import { RIDE_LINES, scaleScene } from "./scenes/scale";
import { floorScene } from "./scenes/floor";
import { momentsHeard, playReveal, playScale, playStamp } from "./audio";
import { diceScene } from "./scenes/dice";
import type { Action } from "./rules/scoring";
import { codeScene } from "./scenes/code";
import { hintScene } from "./scenes/hint";
import { bothLine, headToHeadScene } from "./scenes/headToHead";
import { compare as compareResults } from "./rules/headToHead";
import { effectLine } from "./rules/cardText";
import { notYetScene } from "./scenes/notYet";
import { playScene, type RunItem, type RunResult } from "./scenes/play";
import { resultsScene, resultsView } from "./scenes/results";
import type { Director, Scene } from "./scenes/scene";
import { titleScene } from "./scenes/title";
import { askScene } from "./scenes/ask";
import { ageAsked, isAdult, setAdult, setSpicy, SPICY_REFUSED, spicyOn } from "./age";
import { loadSetting, saveSetting } from "./settings";
import type { Stage } from "./stage";

export const GAME_NAME = "Pack It or Chuck It";

export function runItem(i: MovingDayItem): RunItem {
  return { id: i.id, name: i.name, home: i.tags.includes("home"), line: i.line };
}

/** Where and how long, such as "Korea in winter, 10 days". */
export function tripLine(d: Deal): string {
  return `${d.trip.destination.face}, ${d.trip.lengthLabel}`;
}

export function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] & MAX_SEED;
}

const CODED: Record<Action, CodedAction> = { PACK: 0, KEEP: 1, THROW: 2 };
/** Moving Day shows each swipe once, in the order the coaching lines teach them. */
const TUTORIAL_SWIPES: Action[] = ["PACK", "KEEP", "THROW"];

export interface Run {
  scenario: Scenario;
  scenarioCode: string;
  pack?: Pack;
  /** Results from the link, played before this one. */
  earlier: Result[];
}

export interface GameOptions {
  pack?: Pack;
  /** Start Moving Day straight away with this seed, skipping the title. */
  seed?: number;
  /** The part of the URL after #. */
  hash?: string;
}

function packFor(s: Scenario): Pack | undefined {
  return s.pack === "none" ? undefined : content.packs[s.pack as PackId];
}

/** Who the game is set up for, as shown on the title button. */
export const PACK_LABEL: Record<PackId, string> = { singapore: "Singapore", aussie: "Aussie" };
const PACK_ORDER: PackId[] = ["singapore", "aussie"];

export function startGame(stage: Stage, opts: GameOptions = {}): void {
  /** The player's chosen pack, saved on the phone; the build's ACTIVE_PACK until they pick. */
  const homePack = (): Pack | undefined => {
    const saved = loadSetting("pack") as PackId | null;
    return saved && content.packs[saved] ? content.packs[saved] : opts.pack;
  };
  const stampSets = new Map<string, Set<string>>();
  const stampMemory = (pack: string) => {
    if (!stampSets.has(pack)) stampSets.set(pack, ownedStamps(pack));
    return stampSets.get(pack)!;
  };
  let scene: Scene;
  let toast: { text: string; until: number } | null = null;
  let focus = -1;
  const input = attachInput(stage.canvas, stage.layout, (e: InputEvent) => {
    unlockAudio();
    if (e.type === "action") saveSetting("swiped", "1");
    if (e.type === "key") {
      const areas = scene.focusables?.() ?? [];
      if (e.key === "Tab" || e.key === "ArrowUp") {
        const back = e.shift || e.key === "ArrowUp";
        if (areas.length) focus = focus < 0 ? (back ? areas.length - 1 : 0) : (focus + (back ? areas.length - 1 : 1)) % areas.length;
      } else if ((e.key === "Enter" || e.key === " ") && areas.length) {
        const r = areas[Math.max(0, focus) % areas.length];
        scene.input?.({ type: "tap", x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) }, performance.now());
      } else if (e.key === "Enter" || e.key === " ") scene.input?.({ type: "tap", x: 90, y: 160 }, performance.now());
      stage.canvas.dataset.focus = String(focus);
      return;
    }
    scene.input?.(e, performance.now());
    stage.canvas.dataset.sounds = String(soundsPlayed());
    stage.canvas.dataset.lastSound = lastSound();
  });
  const director: Director = {
    go(s) {
      scene?.leave?.();
      scene = s;
      focus = -1;
      stage.canvas.dataset.scene = s.name;
    },
    drag: () => input.drag(),
    report: (k, v) => (stage.canvas.dataset[k] = v),
    toast(text) {
      toast = { text, until: performance.now() + 1800 };
      stage.canvas.dataset.toast = text;
    },
  };

  const saveCard = (v: ShareCardView, code: string) => {
    director.report("cardView", JSON.stringify(v));
    void saveShareCard(v, `pack-it-or-chuck-it-${code}.png`).then((o) => {
      director.report("cardOutcome", o);
      if (o === "downloaded") director.toast("Card saved.");
    });
  };

  const send = (hash: string, code: string) => {
    void shareLink(linkUrl(hash), `Can you pack like me? Code ${code}`).then((o) => {
      director.report("shareOutcome", o);
      if (o === "copied") director.toast("Link copied. Send it!");
      else if (o === "failed") director.toast(`Code: ${code}`);
    });
  };

  const freshRun = (level: Scenario["level"], seed = newSeed(), spicy = false): Run => {
    const scenario: Scenario = { version: CONTENT_VERSION, pack: homePack()?.id ?? "none", level, seed, ...(spicy ? { spicy: true } : {}) };
    return { scenario, scenarioCode: encodeScenario(scenario), pack: homePack(), earlier: [] };
  };

  /** First visit: are you 18 or older, then do you want spicy items. No keeps spicy off. */
  const askAge = (then: () => void, offerSpicy = true) =>
    director.go(
      askScene("age", "Are you 18 or older?", "Yes", "No", (yes) => {
        setAdult(yes);
        if (!yes || !offerSpicy) return then();
        director.go(
          askScene("spicyAsk", "Turn on spicy items? Cheeky couples' things, nothing explicit.", "Yes", "Not now", (on) => {
            setSpicy(on);
            saveSetting("spicyLast", "");
            then();
          }),
        );
      }),
    );

  /** A spicy code on a phone that has not confirmed 18+ asks first. */
  const openLink = (run: Run) => {
    const go = () => (run.earlier.length >= 2 ? compare(run, run.earlier[0], run.earlier[1], false) : fromLink(run));
    if (!run.scenario.spicy || isAdult()) return go();
    askAge(() => (isAdult() ? go() : director.go(notYetScene(SPICY_REFUSED, title, true))), false);
  };

  /** Saved per phone and per day in Singapore: "packed", then the similarity once compared. */
  const todayKey = (now = Date.now()) => `today.${homePack()?.id ?? "none"}.${singaporeDate(now)}`;
  const isToday = (run: Run) => run.scenario.level === "dice" && run.scenario.seed === todaySeed(Date.now()) && run.scenario.pack === homePack()?.id;

  const today = () => {
    markMovingDayDone();
    if (!homePack()) return director.go(notYetScene("No pack is chosen yet. Set ACTIVE_PACK in tasks.md.", title, true));
    const run = freshRun("dice", todaySeed(Date.now()));
    if (loadSetting("swiped") === "1") roll(run);
    else director.go(hintScene(false, () => roll(run)));
  };

  const title = () =>
    director.go(
      titleScene(movingDayDone(), isAdult() ? spicyOn() : null, PACK_LABEL[homePack()?.id ?? "singapore"], (b) => {
        if (b === "movingDay") start(freshRun("movingDay"));
        else if (b === "dice") dice();
        else if (b === "code") enterCode();
        else if (b === "today") today();
        else if (b === "pack") {
          const now = homePack()?.id ?? "singapore";
          saveSetting("pack", PACK_ORDER[(PACK_ORDER.indexOf(now) + 1) % PACK_ORDER.length]);
          title();
        } else if (b === "spicy") {
          setSpicy(!spicyOn());
          saveSetting("spicyLast", "");
          title();
        } else if (b === "passport") {
          const p = homePack();
          if (p) director.go(passportScene(stampList(content.core, p), stampMemory(p.id), title, director.report));
        }
      }, todayButton(loadSetting(todayKey()))),
    );

  const enterCode = () =>
    director.go(
      codeScene(
        stage.canvas.parentElement!,
        stage.layout,
        (typed) => {
          const link = parseLink(typed.includes("#") ? typed.slice(typed.indexOf("#")) : `#${typed.trim()}`);
          if (!link) return ERROR_TEXT.format;
          if (!link.ok) return link.message;
          const run: Run = { scenario: link.link.scenario, scenarioCode: link.link.scenarioCode, pack: packFor(link.link.scenario), earlier: link.link.results };
          director.report("enteredCode", run.scenarioCode);
          openLink(run);
          return null;
        },
        title,
      ),
    );

  const dice = () => {
    markMovingDayDone();
    if (!homePack()) return director.go(notYetScene("No pack is chosen yet. Set ACTIVE_PACK in tasks.md.", title, true));
    const run = () => {
      if (!spicyOn()) return freshRun("dice", newSeed());
      const pack = homePack()!;
      const has = (seed: number) => dealTrip(seed, content.core, pack, true).items.some((i) => i.spicy);
      const seed = spicySeed(newSeed, has, loadSetting("spicyLast") === "1");
      saveSetting("spicyLast", has(seed) ? "1" : "0");
      return freshRun("dice", seed, true);
    };
    if (loadSetting("swiped") === "1") roll(run());
    else director.go(hintScene(false, () => roll(run())));
  };

  const roll = (run: Run) => {
    if (!run.pack) return director.go(notYetScene("This code needs a pack this version does not have.", title, true));
    const pack = run.pack;
    const deal = dealTrip(run.scenario.seed, content.core, pack, run.scenario.spicy);
    stage.canvas.dataset.scenarioCode = run.scenarioCode;
    stage.canvas.dataset.trip = `${deal.trip.destination.id},${deal.trip.days},${deal.trip.bag},${deal.trip.golden ? 1 : 0}`;
    stage.canvas.dataset.deck = deal.items.map((i) => i.id).join(",");
    stage.canvas.dataset.offered = deal.bonuses.map((b) => b.id).join(",");
    stage.canvas.dataset.gold = deal.items.filter((i) => i.gold).map((i) => i.id).join(",");
    const faces = { where: pack.destinations.map((d) => d.face), length: deal.trip.destination.labels };
    director.go(
      diceScene(deal.trip, faces, pack.moments.golden, () =>
        director.go(
          playScene(director, "trip", deal.items, deal.bonuses, (r) => weigh(run, deal, r), {
            streakLine: pack.moments.streak,
            rushLine: pack.moments.rush_trip,
            bag: deal.trip.bag === "backpack" ? "Backpack" : isRide(deal.trip.bag) ? `${RIDE_BAGS[deal.trip.bag]} bags` : bagLabel(deal.trip.bag),
            ride: isRide(deal.trip.bag),
            tripLine: tripLine(deal),
          }),
        ),
        isToday(run) ? todayLabel(Date.now()) : "",
      ),
    );
  };

  const start = (run: Run) => {
    if (run.scenario.level === "dice") return roll(run);
    const draw = drawMovingDay(run.scenario.seed, content.core, run.pack);
    const rush = run.pack?.moments.rush_home ?? "Faster!";
    stage.canvas.dataset.seed = String(run.scenario.seed);
    stage.canvas.dataset.scenarioCode = run.scenarioCode;
    stage.canvas.dataset.deck = draw.deck.map((i) => i.id).join(",");
    director.go(
      playScene(director, "movingDay", draw.deck.map(runItem), draw.bonuses, (r) => done(run, r), {
        coach: (i) => coachLine(i, draw.deck.length, rush),
        demo: (i) => TUTORIAL_SWIPES[i] ?? null,
        explainAt: TUTORIAL_SWIPES.length,
        onSkip: dice,
        setupLine: run.pack?.setupLine,
        labels: run.pack?.actions,
        streakLine: run.pack?.moments.streak,
      }),
    );
  };

  const fromLink = (run: Run) => {
    const locked = run.earlier.length > 0;
    const go = () => start(run);
    if (loadSetting("swiped") === "1" && !locked) go();
    else director.go(hintScene(locked, go));
  };

  const weigh = (run: Run, deal: Deal, r: RunResult) => {
    const pack = run.pack!;
    const packed = deal.items.flatMap((it, index) => (r.actions[index] === "PACK" ? [{ index, tenths: it.tenths, cloth: it.cloth }] : []));
    const earned = deal.bonuses.slice(0, r.cards);
    const w = weighIn(deal.trip.bag, packed, earned.map((b) => b.effect));
    director.report("weighIn", `${w.outcome},${w.perfect ? 1 : 0},${w.tenths},${w.limit},${w.plays.length}`);
    const lines = isRide(deal.trip.bag)
      ? { clear: RIDE_LINES.clear, saved: pack.moments.saved, over: RIDE_LINES.over, perfect: RIDE_LINES.perfect }
      : { clear: pack.moments.clear, saved: pack.moments.saved, over: pack.moments.over, perfect: pack.moments.perfect };
    const names = Object.fromEntries(deal.items.map((it, i) => [i, it.name]));
    const afterScale = () => {
      const facts = { trip: deal, outcome: w.outcome };
      if (w.outcome !== "over") return done(run, r, { perfect: w.perfect, ...facts });
      const floorItems = packed.map((p) => ({ ...p, id: deal.items[p.index].id, name: deal.items[p.index].name }));
      director.go(
        floorScene(deal.trip.bag, floorItems, w.weightless, w.limit, isRide(deal.trip.bag) ? RIDE_LINES.staff : pack.moments.staff, (f) => done(run, r, { dumped: [...f.dumped, ...f.staff], playerDumps: f.dumped.length, ...facts }), director.report, tripLine(deal)),
      );
    };
    director.go(
      scaleScene(
        w,
        packed.length,
        earned,
        lines,
        names,
        afterScale,
        (ph) => {
          director.report("scalePhase", ph);
          playScale(ph, w.outcome);
        },
        deal.trip.bag,
      ),
    );
  };

  const done = (
    run: Run,
    played: RunResult,
    extra: { perfect?: boolean; dumped?: number[]; playerDumps?: number; trip?: Deal; outcome?: "clear" | "saved" | "over" } = {},
  ) => {
    markMovingDayDone();
    if (isToday(run) && !loadSetting(todayKey())) saveSetting(todayKey(), "packed");
    const dumped = new Set(extra.dumped ?? []);
    const r: RunResult = { ...played, actions: played.actions.map((a, i) => (dumped.has(i) ? "THROW" : a)) };
    const mine: Result = {
      player: "none",
      actions: played.actions.map((a, i) => (dumped.has(i) ? 3 : CODED[a])),
      bonuses: r.cards,
    };
    const resultCode = encodeResult(run.scenarioCode, mine);
    const view = resultsView(r, run.pack, { outcome: extra.outcome, perfect: extra.perfect });
    let stampNotice: string | null = null;
    let roundFresh: string[] = [];
    if (run.pack) {
      const t = extra.trip?.trip;
      const passportIndex = extra.trip?.items.findIndex((i) => i.id === "passport") ?? -1;
      const ids = roundStamps({
        level: t ? "trip" : "movingDay",
        destination: t?.destination.id,
        domestic: t?.tags.includes("domestic"),
        bag: t?.bag,
        outcome: extra.outcome,
        perfect: extra.perfect,
        playerDumps: extra.playerDumps,
        golden: t?.golden,
        bestQuickRun: played.bestQuick,
        threwPassport: passportIndex >= 0 && r.actions[passportIndex] === "THROW",
      });
      roundFresh = earnStamps(run.pack.id, ids, stampMemory(run.pack.id));
      director.report("stampsNew", roundFresh.join(","));
      stampNotice = noticeFor(run.pack, roundFresh);
    }
    stage.canvas.dataset.actions = r.actions.join(",");
    stage.canvas.dataset.coded = mine.actions.join(",");
    stage.canvas.dataset.timeouts = String(r.timedOut.filter(Boolean).length);
    stage.canvas.dataset.resultCode = resultCode;
    stage.canvas.dataset.link = linkHash(run.scenarioCode, resultCode);
    director.report("fate", view.fate);
    const second = run.earlier.length > 0;
    if (second) stage.canvas.dataset.link = linkHash(run.scenarioCode, encodeResult(run.scenarioCode, run.earlier[0]), resultCode);
    director.go(
      resultsScene(
        r,
        run.pack,
        run.scenarioCode,
        (b) => {
          if (b === "compare") compare(run, run.earlier[0], mine, true, roundFresh);
          else if (b === "again") dice();
          else if (b === "home") title();
          else if (b === "send") send(linkHash(run.scenarioCode, resultCode), run.scenarioCode);
          else {
            const top = view.picks[0];
            saveCard(
              {
                heading: "MY BAG",
                big: view.fate,
                label: extra.trip ? (isToday(run) ? todayLabel(Date.now()) : tripLine(extra.trip)) : "Moving Day",
                items: view.picks.map((p) => p.id),
                facts: `PACKED ${view.counts.packed}  KEPT ${view.counts.kept}  CHUCKED ${view.counts.chucked}`,
                argument: top ? `${top.name}: ${top.line} How alike do we pack?` : "How alike do we pack?",
                address: location.host || "pack it or chuck it",
              },
              run.scenarioCode,
            );
          }
        },
        { outcome: extra.outcome, perfect: extra.perfect },
        (st) => {
          director.report("reveal", st);
          playReveal(st);
          if (st === "done" && stampNotice && !second) {
            director.toast(stampNotice);
            playStamp();
          }
        },
        second,
        isToday(run) ? todayLabel(Date.now()) : "",
      ),
    );
  };

  const noticeFor = (pack: Pack, fresh: string[]): string | null => {
    if (!fresh.length) return null;
    const list = stampList(content.core, pack);
    const names = fresh.map((id) => list.find((s) => s.id === id)?.name ?? id);
    return `${names.length > 1 ? `${names.length} new stamps` : "New stamp"}: ${names[0]}. ${stampMemory(pack.id).size} of ${list.length}`;
  };

  const compare = (run: Run, a: Result, b: Result, showBack: boolean, roundFresh: string[] = []) => {
    const items: RunItem[] =
      run.scenario.level === "dice" && run.pack
        ? dealTrip(run.scenario.seed, content.core, run.pack, run.scenario.spicy).items
        : drawMovingDay(run.scenario.seed, content.core, run.pack).deck.map(runItem);
    const r0 = replay(content.core, run.pack, run.scenario, a);
    const r1 = replay(content.core, run.pack, run.scenario, b);
    const view = compareResults(items, a, b, showBack ? 1 : 0, [r0.forgive, r1.forgive]);
    const both = linkHash(run.scenarioCode, encodeResult(run.scenarioCode, a), encodeResult(run.scenarioCode, b));
    director.report("similarity", String(view.similarity));
    if (isToday(run) && !/^\d+$/.test(loadSetting(todayKey()) ?? "")) saveSetting(todayKey(), String(view.similarity));
    director.report("labels", view.labels.join(","));
    director.report("arguments", String(view.arguments.length));
    director.go(
      headToHeadScene(
        view,
        showBack,
        (btn) => {
          if (btn === "again") dice();
          else if (btn === "home") title();
          else if (btn === "save") {
            const worst = view.arguments[view.arguments.length - 1];
            saveCard(
              {
                heading: "ALIKE",
                big: `${view.similarity}%`,
                label: view.label,
                items: view.arguments.slice(-3).map((x) => x.id),
                facts: bothLine(view),
                argument: worst ? `${worst.text} ${worst.joke}` : "We swiped everything the same way.",
                address: location.host || "pack it or chuck it",
              },
              run.scenarioCode,
            );
          } else send(both, run.scenarioCode);
        },
        (n) => director.report("flipped", String(n)),
      ),
    );
    const forgave = r0.forgive + r1.forgive > 0 ? `Forgive card: ${effectLine({ kind: "forgive" }).toLowerCase()}.` : "";
    director.report("forgiveLine", forgave);
    if (run.pack) {
      const fresh = [...roundFresh, ...earnStamps(run.pack.id, comparisonStamps(view.similarity), stampMemory(run.pack.id))];
      director.report("stampsNew", fresh.join(","));
      const notice = noticeFor(run.pack, fresh);
      if (notice) playStamp();
      if (notice || forgave) director.toast([forgave, notice].filter(Boolean).join(" "));
    } else if (forgave) director.toast(forgave);
  };

  (window as unknown as { __textLog: typeof textLog }).__textLog = textLog;
  (window as unknown as { __moments: Set<string> }).__moments = momentsHeard;
  const link = parseLink(opts.hash ?? "");
  if (link && link.ok) {
    const run: Run = { scenario: link.link.scenario, scenarioCode: link.link.scenarioCode, pack: packFor(link.link.scenario), earlier: link.link.results };
    openLink(run);
  } else if (link && !link.ok) {
    director.go(notYetScene(link.message, title, true));
  } else if (opts.seed !== undefined) {
    const scenario: Scenario = { version: CONTENT_VERSION, pack: homePack()?.id ?? "none", level: "movingDay", seed: opts.seed };
    start({ scenario, scenarioCode: encodeScenario(scenario), pack: homePack(), earlier: [] });
  } else if (!ageAsked()) askAge(title);
  else title();

  const frame = (now: number) => {
    scene.update?.(now);
    scene.draw(stage.ctx, now);
    if (toast && now < toast.until) drawToast(stage.ctx, toast.text);
    const areas = scene.focusables?.() ?? [];
    if (focus >= 0 && areas.length) drawFocus(stage.ctx, areas[focus % areas.length], now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
