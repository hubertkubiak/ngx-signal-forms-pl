export interface SeedOptions {
  /** The same seed always gives the same number. Without it the result is random. */
  seed?: number;
}

/** Random source shared by one generator call. */
export class Random {
  private readonly next: () => number;

  constructor(seed?: number) {
    this.next = seed === undefined ? Math.random : mulberry32(seed);
  }

  /** Integer from `min` to `max`, both inclusive. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick<T>(items: ArrayLike<T>): T {
    return items[this.int(0, items.length - 1)];
  }

  chars(alphabet: string, length: number): string {
    return Array.from({ length }, () => this.pick(alphabet)).join('');
  }

  digits(length: number): string {
    return this.chars('0123456789', length);
  }

  /** A digit from `min` to 9 other than the given one. */
  otherDigit(digit: string, min = 0): string {
    const others = '0123456789'.slice(min).replace(digit, '');
    return this.pick(others);
  }
}

/** Small public-domain PRNG by Tommy Ettinger; good enough for test data. */
function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
