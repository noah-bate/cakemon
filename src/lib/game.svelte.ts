// Runed game controller as a Svelte module class.
// Public fields are reactive across module boundaries.
export type Tier = 1 | 2 | 3;
export type Element = "fire" | "water" | "lightning" | "earth" | "combat";
export type Screen =
  | "title"
  | "name"
  | "starter"
  | "map"
  | "battle"
  | "result"
  | "gameover";

export type BattleResult = "captured" | "kit_gained" | "fled" | "defeated";

export type CakeDef = {
  id: string;
  name: string;
  tier: Tier;
  element: Element;
  img: string;
};
export type BiomeDef = { id: string; name: string; table: string[] };
export type CombatCake = CakeDef & { maxHP: number; hp: number };

const ELEMENTS: Element[] = ["fire", "water", "lightning", "earth", "combat"];
const STARTING_KITS = 3;
function tierHP(tier: Tier) {
  return tier === 1 ? 12 : tier === 2 ? 20 : 30;
}
function tierDie(tier: Tier) {
  return tier === 1 ? 4 : tier === 2 ? 6 : 8;
}
function rollDie(max: number) {
  return 1 + Math.floor(Math.random() * max);
}

function typeMultiplier(attacker: Element, defender: Element) {
  if (attacker === defender) return 0.5;
  const ai = ELEMENTS.indexOf(attacker),
    di = ELEMENTS.indexOf(defender);
  const aBeats = ELEMENTS[(ai + 1) % ELEMENTS.length]; // cycle advantage
  const dBeats = ELEMENTS[(di + 1) % ELEMENTS.length];
  if (defender === aBeats) return 0.5; // defender resists attacker
  if (attacker === dBeats) return 1.5; // attacker strong vs defender
  return 1;
}

function damageRoll(tier: Tier) {
  const d = tierDie(tier);
  const r1 = rollDie(d);
  if (r1 === 1) return 0; // miss
  if (r1 === d) return r1 + rollDie(d); // single explode
  return r1;
}

export class Game {
  // ===== Reactive public state =====
  screen: Screen = $state("title");
  playerName = $state("");
  kits = $state(STARTING_KITS);

  biomeId: string | null = $state(null);
  party: CombatCake[] = $state([]);
  wild: CombatCake | null = $state(null);
  log: string[] = $state([]);
  lastBattleResult: BattleResult | null = $state(null);
  lastCaptured: CakeDef | null = $state(null);

  // Static data maps (read-only at runtime, but public so templates can read)
  cakesById: Record<string, CakeDef> = $state({});
  biomesById: Record<string, BiomeDef> = $state({});

  // Useful derived values
  active: CombatCake | null = $derived(this.party[0] ?? null);
  canFight: boolean = $derived(
    !!this.active && this.active.hp > 0 && !!this.wild,
  );
  isWipe: boolean = $derived(this.party.every((p) => p.hp <= 0));
  inBattle: boolean = $derived(this.screen === "battle" && !!this.wild);

  // Auto-persist minimal state

  constructor(opts: { cakes: CakeDef[]; biomes: BiomeDef[] }) {
    this.cakesById = Object.fromEntries(opts.cakes.map((c) => [c.id, c]));
    this.biomesById = Object.fromEntries(opts.biomes.map((b) => [b.id, b]));
  }

  // ===== State transitions / actions =====
  reset() {
    this.screen = "title";
    this.playerName = "";
    this.kits = STARTING_KITS;
    this.biomeId = null;
    this.party = [];
    this.wild = null;
    this.log = [];
    this.lastBattleResult = null;
    this.lastCaptured = null;
  }

  start() {
    this.screen = "name";
  }

  setName(name: string) {
    this.playerName = name.trim();
    this.screen = "starter";
  }

  pickStarter(id: string) {
    const c = this.cakesById[id];
    const max = tierHP(c.tier);
    this.party = [{ ...c, maxHP: max, hp: max }];
    this.kits = 3;
    this.screen = "map";
  }

  chooseBiome(id: string) {
    this.biomeId = id;
    this.spawnEncounter();
  }

  spawnEncounter() {
    const b = this.biomesById[this.biomeId!];
    const id = b.table[Math.floor(Math.random() * b.table.length)];
    const base = this.cakesById[id];
    const max = tierHP(base.tier);
    this.wild = { ...base, maxHP: max, hp: max };
    this.log = [`A wild ${base.name} appears in ${b.name}!`];
    this.screen = "battle";
  }

  playerAttack() {
    if (!this.active || !this.wild) return;
    const me = this.active,
      foe = this.wild;
    const dmg = Math.floor(
      damageRoll(me.tier) * typeMultiplier(me.element, foe.element),
    );
    this.wild.hp = Math.max(0, this.wild.hp - dmg);
    this.log = [
      ...this.log,
      `${me.name} hits for ${dmg}. (${this.wild.hp}/${this.wild.maxHP})`,
    ];

    if (this.wild.hp <= 0) return this.#onWin();
    this.#enemyAttack(me);
  }

  switchActive(toIndex: number) {
    if (toIndex <= 0 || toIndex >= this.party.length) return;
    const copy = [...this.party];
    const [target] = copy.splice(toIndex, 1);
    copy.unshift(target);
    this.party = copy;
    this.log = [...this.log, `Go, ${target.name}!`];
    // enemy gets a free hit on switch
    if (this.wild) this.#enemyAttack(this.party[0]);
  }

  useKitOn(index: number) {
    if (this.kits <= 0) return;
    const p = this.party[index];
    if (!p) return;
    p.hp = p.maxHP;
    // Force array update to keep snapshot simple
    this.party = this.party.map((q, i) => (i === index ? { ...p } : q));
    this.kits = this.kits - 1;
    this.log = [...this.log, `Used a kit on ${p.name}.`];
  }

  runAway() {
    if (!this.inBattle) return;
    this.log = [...this.log, `You got away safely.`];
    this.lastBattleResult = "fled";
    this.lastCaptured = this.wild;
    this.wild = null;
    this.screen = "result";
  }

  backToMap() {
    this.wild = null;
    this.screen = "map";
  }

  save() {
    // Trigger on changes of key fields
    const snapshot = {
      playerName: this.playerName,
      kits: this.kits,
      screen: this.screen,
      party: this.party.map((p) => ({
        id: p.id,
        tier: p.tier,
        element: p.element,
        img: p.img,
        hp: p.hp,
        maxHP: p.maxHP,
      })),
    };
    localStorage.setItem("cakemon-save", JSON.stringify(snapshot));
  }

  load(): boolean {
    const raw = localStorage.getItem("cakemon-save");
    if (!raw) return false;
    try {
      const v = JSON.parse(raw);
      this.playerName = v.playerName ?? "";
      this.kits = v.kits ?? STARTING_KITS;
      this.party = (v.party ?? []).map((p: any) => ({
        ...(this.cakesById[p.id] ?? p),
        maxHP: p.maxHP ?? tierHP(p.tier),
        hp: Math.min(p.hp ?? tierHP(p.tier), p.maxHP ?? tierHP(p.tier)),
      }));
      this.screen = v.screen ?? "title";
      return true;
    } catch {
      return false;
    }
  }

  // ===== Internals =====
  #enemyAttack(me: CombatCake) {
    const foe = this.wild!;
    const dmg = Math.floor(
      damageRoll(foe.tier) * typeMultiplier(foe.element, me.element),
    );
    me.hp = Math.max(0, me.hp - dmg);
    // write-through to array for reactivity snapshot-friendliness
    this.party = this.party.map((p) => (p.id === me.id ? { ...me } : p));
    this.log = [
      ...this.log,
      `${foe.name} hits back for ${dmg}. (${me.hp}/${me.maxHP})`,
    ];

    if (me.hp <= 0) {
      this.log = [...this.log, `${me.name} is KO!`];
      this.lastBattleResult = "defeated";
      if (this.isWipe) this.screen = this.kits > 0 ? "result" : "gameover";
    }
  }

  #onWin() {
    const foe = this.wild!;
    const alreadyOwned = this.party.some((p) => p.id === foe.id);

    this.lastCaptured = { ...foe };

    if (alreadyOwned) {
      this.log = [
        ...this.log,
        `You already have a ${foe.name}! Gained a kit instead.`,
      ];
      this.kits = this.kits + 1;
      this.lastBattleResult = "kit_gained";
    } else {
      this.log = [...this.log, `${foe.name} joins your party!`];
      this.party = [...this.party, { ...foe }];
      this.lastBattleResult = "captured";
    }
    this.screen = "result";
  }
}
