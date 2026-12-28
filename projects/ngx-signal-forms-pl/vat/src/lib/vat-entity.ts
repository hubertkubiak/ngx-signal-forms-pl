/** VAT status used by the white list. */
export type VatStatus = 'Czynny' | 'Zwolniony' | 'Niezarejestrowany';

/** A taxpayer from the VAT white list. */
export interface VatEntity {
  /** Company name, or first and last name. */
  name: string;
  nip: string;
  /** `Czynny` (active), `Zwolniony` (exempt) or `Niezarejestrowany` (not registered). */
  statusVat: VatStatus | null;
  regon: string | null;
  krs: string | null;
  /** Address of a sole trader's business. */
  residenceAddress: string | null;
  /** Registered office of an organisation. */
  workingAddress: string | null;
  /** Account numbers (NRB) reported to the tax office. */
  accountNumbers: string[];
  /** Date of VAT registration, `YYYY-MM-DD`. */
  registrationLegalDate: string | null;
  /** Date of removal from the VAT register, `YYYY-MM-DD`. */
  removalDate: string | null;
}

/**
 * Response of `GET /api/search/nip/{nip}`, limited to the fields used here.
 * Source: OpenAPI specification "API Rejestr WL" of the Ministry of Finance,
 * https://www.gov.pl/web/kas/api-wykazu-podatnikow-vat
 */
export interface EntityResponseDto {
  result: {
    subject: EntityDto | null;
    requestId: string;
    requestDateTime: string;
  };
}

/** The specification marks no field as required. */
export type EntityDto = { [K in keyof VatEntity]?: VatEntity[K] | null };

export function toVatEntity(dto: EntityDto, nip: string): VatEntity {
  return {
    name: dto.name ?? '',
    nip: dto.nip ?? nip,
    statusVat: dto.statusVat ?? null,
    regon: dto.regon ?? null,
    krs: dto.krs ?? null,
    residenceAddress: dto.residenceAddress ?? null,
    workingAddress: dto.workingAddress ?? null,
    accountNumbers: dto.accountNumbers ?? [],
    registrationLegalDate: dto.registrationLegalDate ?? null,
    removalDate: dto.removalDate ?? null,
  };
}
