import {
  formatNip,
  formatNrb,
  isValidIban,
  isValidIdCard,
  isValidKrs,
  isValidLandRegister,
  isValidNip,
  isValidNpwz,
  isValidNrb,
  isValidPassport,
  isValidPesel,
  isValidPhonePl,
  isValidPostalCode,
  isValidRegon,
  isValidVehiclePlate,
  isValidVin,
  normalizeNip,
  normalizeVehiclePlate,
  normalizeVin,
  parseLandRegister,
  parsePesel,
  toIsoDate,
} from 'ngx-signal-forms-pl/core';

const cases = (values: string) => values.trim().split(/\s*\n\s*/);

describe('every validator', () => {
  it.each([
    isValidIban,
    isValidIdCard,
    isValidKrs,
    isValidLandRegister,
    isValidNip,
    isValidNpwz,
    isValidNrb,
    isValidPassport,
    isValidPesel,
    isValidPhonePl,
    isValidPostalCode,
    isValidRegon,
    isValidVehiclePlate,
    isValidVin,
  ])('$name returns false for missing and junk values', (isValid) => {
    for (const value of [null, undefined, '', ' ', 'abc', '-', '0', '٤٤٠٥١٤٠١٣٥٩']) {
      expect(isValid(value)).toBe(false);
    }
  });
});

describe('PESEL', () => {
  const today = new Date(2026, 11, 28);

  it('accepts the well-known example 44051401359', () => {
    expect(isValidPesel('44051401359')).toBe(true);
    expect(isValidPesel(' 44051401359 ')).toBe(true);
    expect(parsePesel('44051401359', { today })).toEqual({
      birthDate: new Date('1944-05-14T00:00:00Z'),
      sex: 'male',
      age: 82,
    });
  });

  it.each(['44051401358', '4405140135', '440514013590', '44051a01359', '4405 1401 359'])(
    'rejects %s',
    (value) => expect(isValidPesel(value)).toBe(false),
  );

  // Check digits below were computed by hand from the published weights.
  it.each([
    ['1800', '00810100005', '1800-01-01'],
    ['1900', '00010100001', '1900-01-01'],
    ['2000', '00210100003', '2000-01-01'],
    ['2100', '00410100005', '2100-01-01'],
    ['2200', '00610100007', '2200-01-01'],
  ])('decodes the century %s', (_, prefix, iso) => {
    const pesel = withPeselCheckDigit(prefix.slice(0, 10));
    expect(toIsoDate(parsePesel(pesel)!.birthDate)).toBe(iso);
  });

  it.each([
    ['0422290000', true], // 2004-02-29
    ['0322290000', false], // 2003-02-29
    ['0022290000', true], // 2000-02-29, divisible by 400
    ['0002290000', false], // 1900-02-29, not a leap year
    ['0042290000', false], // 2100-02-29, not a leap year
    ['9004310000', false], // 31 April
    ['9000100000', false], // month 0
    ['9013100000', false], // month 13
    ['9001000000', false], // day 0
  ])('checks that the date in %s exists: %s', (digits, valid) => {
    expect(isValidPesel(withPeselCheckDigit(digits))).toBe(valid);
  });

  it.each([
    ['day before the 18th birthday', new Date(2008, 4, 11), 17],
    ['18th birthday', new Date(2008, 4, 12), 18],
    ['earlier month', new Date(2008, 3, 30), 17],
    ['later month', new Date(2008, 5, 1), 18],
    ['before birth', new Date(1989, 0, 1), -2],
  ])('calculates the age: %s', (_, day, age) => {
    expect(parsePesel(withPeselCheckDigit('9005120000'), { today: day })!.age).toBe(age);
  });

  it('counts 28 February as the birthday of someone born on 29 February', () => {
    const pesel = withPeselCheckDigit('0422290000');
    expect(parsePesel(pesel, { today: new Date(2022, 1, 27) })!.age).toBe(17);
    expect(parsePesel(pesel, { today: new Date(2022, 1, 28) })!.age).toBe(18);
    expect(parsePesel(pesel, { today: new Date(2024, 1, 28) })!.age).toBe(19);
  });

  it('calculates the age today by default', () => {
    expect(parsePesel('44051401359')!.age).toBeGreaterThanOrEqual(82);
  });

  function withPeselCheckDigit(digits: string): string {
    const sum = [...digits].reduce((acc, d, i) => acc + Number(d) * [1, 3, 7, 9][i % 4], 0);
    return digits + ((10 - (sum % 10)) % 10);
  }
});

describe('toIsoDate', () => {
  it('reads UTC midnight in UTC and other dates in local time', () => {
    expect(toIsoDate(new Date('1944-05-14T00:00:00Z'))).toBe('1944-05-14');
    expect(toIsoDate(new Date(1944, 4, 14))).toBe('1944-05-14');
    expect(toIsoDate(new Date(1944, 11, 31, 23, 59))).toBe('1944-12-31');
  });
});

describe('NIP', () => {
  // 5260250274 is the Ministry of Finance.
  it.each(['1234563218', '123-456-32-18', '123 456 32 18', '526-025-02-74'])('accepts %s', (v) =>
    expect(isValidNip(v)).toBe(true),
  );

  it.each([
    '1234563219',
    '123456321',
    '12345632180',
    'PL1234563218',
    '0000000000',
    '0123456789',
    '1000000006', // tax office prefix 100
  ])('rejects %s', (v) => expect(isValidNip(v)).toBe(false));

  it('rejects every check digit when the remainder is 10', () => {
    // 6*1 + 5*2 + 7*3 + 2*4 + 3*5 + 4*6 + 5*7 + 6*0 + 7*8 = 175, 175 % 11 = 10
    for (let digit = 0; digit <= 9; digit++) {
      expect(isValidNip(`123456708${digit}`)).toBe(false);
    }
  });

  it('accepts the PL prefix only with allowPrefix', () => {
    expect(isValidNip('PL 123-456-32-18', { allowPrefix: true })).toBe(true);
    expect(isValidNip('pl1234563218', { allowPrefix: true })).toBe(true);
    expect(isValidNip('1234563218', { allowPrefix: true })).toBe(true);
    expect(isValidNip('DE1234563218', { allowPrefix: true })).toBe(false);
  });

  it('normalizes and formats', () => {
    expect(normalizeNip('PL 123-456-32-18')).toBe('1234563218');
    expect(formatNip('PL1234563218')).toBe('123-456-32-18');
    expect(formatNip('1234563218', 'spaces')).toBe('123 456 32 18');
    expect(formatNip('123')).toBe('123');
  });
});

describe('REGON', () => {
  // 000002217 is the Ministry of Finance.
  it.each(['123456785', '12345678512347', '000002217', '123-456-785'])('accepts %s', (v) =>
    expect(isValidRegon(v)).toBe(true),
  );

  it.each([
    '123456784',
    '12345678512346',
    '12345678412347', // wrong check digit of the first 9 digits
    '1234567890',
    '000000000',
    '00000000000000',
  ])('rejects %s', (v) => expect(isValidRegon(v)).toBe(false));

  it('uses 0 as the check digit when the remainder is 10', () => {
    // 8*1 + 9*0 + 2*0 + 3*0 + 4*0 + 5*0 + 6*0 + 7*8 = 64, 64 % 11 = 9; with 5*4 more: 84 % 11 = 7
    // 8*1 + 6*4 = 32, 32 % 11 = 10
    expect(isValidRegon('100000400')).toBe(true);
    expect(isValidRegon('100000401')).toBe(false);
  });

  it('limits the length', () => {
    expect(isValidRegon('123456785', { length: 9 })).toBe(true);
    expect(isValidRegon('123456785', { length: 14 })).toBe(false);
    expect(isValidRegon('12345678512347', { length: 14 })).toBe(true);
    expect(isValidRegon('12345678512347', { length: 9 })).toBe(false);
  });
});

describe('NRB and IBAN', () => {
  it('validates and formats an NRB', () => {
    expect(isValidNrb('61109010140000071219812874')).toBe(true);
    expect(isValidNrb('61 1090 1014 0000 0712 1981 2874')).toBe(true);
    expect(isValidNrb('62109010140000071219812874')).toBe(false);
    expect(isValidNrb('PL61109010140000071219812874')).toBe(false);
    expect(formatNrb('61109010140000071219812874')).toBe('61 1090 1014 0000 0712 1981 2874');
    expect(formatNrb('123')).toBe('123');
  });

  // Examples from the SWIFT IBAN Registry.
  it.each([
    'PL61109010140000071219812874',
    'DE89370400440532013000',
    'GB29 NWBK 6016 1331 9268 19',
    'FR1420041010050500013M02606',
    'NO9386011117947',
    'MT84MALT011000012345MTLCAST001S',
    'nl91abna0417164300',
  ])('accepts the IBAN %s', (v) => expect(isValidIban(v)).toBe(true));

  it.each([
    'DE88370400440532013000',
    'DE8937040044053201300',
    'US64SVBKUS6S3300958879', // the USA does not use IBAN
    'toString00',
    'DE8937040044053201300!',
  ])('rejects the IBAN %s', (v) => expect(isValidIban(v)).toBe(false));

  it('limits countries', () => {
    expect(isValidIban('DE89370400440532013000', { countries: ['PL'] })).toBe(false);
    expect(isValidIban('DE89370400440532013000', { countries: ['PL', 'DE'] })).toBe(true);
  });
});

describe('postal code', () => {
  it.each(['00-950', '30-001', ' 80-180 '])('accepts %s', (v) =>
    expect(isValidPostalCode(v)).toBe(true),
  );
  it.each(['00950', '0-950', '00-95', '00–950', '000-950'])('rejects %s', (v) =>
    expect(isValidPostalCode(v)).toBe(false),
  );
  it('accepts a code without the dash as an option', () => {
    expect(isValidPostalCode('00950', { allowWithoutDash: true })).toBe(true);
    expect(isValidPostalCode('00-950', { allowWithoutDash: true })).toBe(true);
  });
});

describe('identity documents', () => {
  it.each(['ABA300000', 'aba 300000', 'ABS123456'])('accepts the ID card %s', (v) =>
    expect(isValidIdCard(v)).toBe(true),
  );
  it.each(['ABA300001', 'ABA400000', 'AB3000000', 'ABAA00000'])('rejects the ID card %s', (v) =>
    expect(isValidIdCard(v)).toBe(false),
  );
  it.each(['AA0000000', 'ZS0000177', 'zs 0000177'])('accepts the passport %s', (v) =>
    expect(isValidPassport(v)).toBe(true),
  );
  it.each(['ZS1000177', 'ZS000017', 'ABA300000'])('rejects the passport %s', (v) =>
    expect(isValidPassport(v)).toBe(false),
  );
});

describe('KRS', () => {
  it('checks the format only', () => {
    expect(isValidKrs('0000123456')).toBe(true);
    expect(isValidKrs('123456')).toBe(false);
    expect(isValidKrs('0000000000')).toBe(false);
  });
});

describe('phone', () => {
  it.each(['501234567', '501 234 567', '+48 501-234-567', '0048501234567', '22 123 45 67'])(
    'accepts %s',
    (v) => expect(isValidPhonePl(v)).toBe(true),
  );
  it.each(['50123456', '5012345678', '+49 501234567', '012345678', '48501234567'])(
    'rejects %s',
    (v) => expect(isValidPhonePl(v)).toBe(false),
  );
  it('limits to mobile numbers', () => {
    expect(isValidPhonePl('+48 501 234 567', { mobileOnly: true })).toBe(true);
    expect(isValidPhonePl('22 123 45 67', { mobileOnly: true })).toBe(false);
  });
});

describe('NPWZ', () => {
  it('accepts the example published by the Supreme Medical Chamber', () => {
    expect(isValidNpwz('5425740')).toBe(true);
  });
  it.each(['5425741', '542574', '0000000', '1000005'])('rejects %s', (v) =>
    // 1000005: the sum is 30, 30 % 11 = 8, so the check digit should be 8
    expect(isValidNpwz(v)).toBe(false),
  );
});

describe('land register', () => {
  it('accepts a published example and splits it', () => {
    expect(isValidLandRegister('KA1S/00012345/6')).toBe(true);
    expect(parseLandRegister(' ka1s/00012345/6 ')).toEqual({
      courtCode: 'KA1S',
      number: '00012345',
      checkDigit: '6',
    });
  });

  it.each([
    'KA1S/00012345/7',
    'KA1S/12345/6',
    'KA1S 00012345 6',
    'QA1S/00012345/6',
    'KAAS/00012345/6',
  ])('rejects %s', (v) => expect(parseLandRegister(v)).toBeNull());

  it('checks the court code as an option', () => {
    const options = { knownCourtsOnly: true };
    expect(isValidLandRegister('KA1S/00012345/6', options)).toBe(true);
    // Correct check digits, but there are no such departments.
    const unknownCourt = validWithCourt('KA9S');
    const unknownPrefix = validWithCourt('XX1X');
    expect(isValidLandRegister(unknownCourt)).toBe(true);
    expect(isValidLandRegister(unknownCourt, options)).toBe(false);
    expect(isValidLandRegister(unknownPrefix, options)).toBe(false);
    expect(isValidLandRegister(validWithCourt('GD2W'), options)).toBe(true); // former code
  });

  function validWithCourt(court: string): string {
    return Array.from({ length: 10 }, (_, i) => `${court}/00000001/${i}`).find((v) =>
      isValidLandRegister(v),
    )!;
  }
});

describe('vehicle plate', () => {
  it.each(
    cases(`
      WA12345
      wa 12345
      KR1234A
      PO123AC
      GD1A234
      WX1AC23
      KWIA123
      KWI12AC
      KWI1A23
      KWI12A3
      KWI1AC2
      KWIAC12
      KWI12345
      KWI1234A
      KWI123AC
      WA1234
      KWIA12A
      KWIA1AC
      WA12A
      WA123
      KWI1A
      KWI12
      KWIA1
      W123
      W1A2
      WAC1
      W01234
      W0123A
      W123456
    `),
  )('accepts %s', (v) => expect(isValidVehiclePlate(v)).toBe(true));

  it.each(
    cases(`
      WA00000
      WA1234B
      WA1234O
      WA1234Q
      WA123456
      HA12345
      UA12345
      QA12345
      IA12345
      KWI000A
      W000000
      W00000
      KWI1234567
    `),
  )('rejects %s', (v) => expect(isValidVehiclePlate(v)).toBe(false));

  it('controls individual plates', () => {
    for (const plate of ['W1 KOWAL', 'K0 ABC', 'G5 ADA12', 'W1 A12']) {
      expect(isValidVehiclePlate(plate)).toBe(true);
      expect(isValidVehiclePlate(plate, { allowIndividual: false })).toBe(false);
    }
    expect(isValidVehiclePlate('W1 KOWALE')).toBe(false);
    expect(isValidVehiclePlate('W1 AB123')).toBe(false);
  });

  it('controls spaces', () => {
    expect(isValidVehiclePlate('WA 12345', { allowSpaces: false })).toBe(false);
    expect(isValidVehiclePlate('wa12345', { allowSpaces: false })).toBe(true);
    expect(isValidVehiclePlate(null, { allowSpaces: false })).toBe(false);
  });

  it('normalizes', () => expect(normalizeVehiclePlate(' wa 12345 ')).toBe('WA12345'));
});

describe('VIN', () => {
  it.each(['1M8GDM9AXKP042788', '11111111111111111', '1m8g dm9a xkp0 42788'])(
    'accepts %s also with the check digit',
    (v) => {
      expect(isValidVin(v)).toBe(true);
      expect(isValidVin(v, { checkDigit: true })).toBe(true);
    },
  );

  it('ignores the check digit by default', () => {
    expect(isValidVin('WVWZZZ1JZXW000001')).toBe(true);
    expect(isValidVin('WVWZZZ1JZXW000001', { checkDigit: true })).toBe(false);
  });

  it.each(['1M8GDM9AXKP04278', '1M8GDM9AXKP0427880', 'IM8GDM9AXKP042788', 'OM8GDM9AXKP042788'])(
    'rejects %s',
    (v) => expect(isValidVin(v)).toBe(false),
  );

  it('normalizes', () => expect(normalizeVin(' 1m8g-dm9a ')).toBe('1M8GDM9A'));
});
