import { getBankFromNrb } from 'ngx-signal-forms-pl/banks';
import { randomNrb } from 'ngx-signal-forms-pl/testing';

describe('getBankFromNrb', () => {
  it.each([
    ['1010', 'Narodowy Bank Polski'],
    ['1020', 'Powszechna Kasa Oszczędności Bank Polski S.A.'],
    ['1140', 'mBank S.A.'],
    ['1840', 'Société Générale S.A. Oddział w Polsce'],
  ])('recognises the bank %s', (bank, name) => {
    const nrb = randomNrb({ bank, seed: 1 });
    expect(getBankFromNrb(nrb)).toEqual({ name, settlementNumber: nrb.slice(2, 10) });
    expect(getBankFromNrb(`PL ${nrb}`)?.name).toBe(name);
  });

  it('prefers a full settlement number over the shared identifier', () => {
    expect(getBankFromNrb(randomNrb({ bank: '1240010', seed: 1 }))).toEqual({
      name: 'Pekao Bank Hipoteczny S.A.',
      settlementNumber: '12400102',
    });
  });

  it('returns null for an unknown bank and an invalid number', () => {
    expect(getBankFromNrb(randomNrb({ bank: '0000', seed: 1 }))).toBeNull();
    for (const value of [null, undefined, '', '1020', '00102000000000000000000000']) {
      expect(getBankFromNrb(value)).toBeNull();
    }
  });
});
