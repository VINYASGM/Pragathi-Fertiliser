import type { LocalizedText } from './product';

export interface StoreProfile {
  readonly name: LocalizedText;
  readonly tagline: LocalizedText;
  readonly shortAddress: LocalizedText;
  readonly fullAddress: LocalizedText;
  readonly landmarks: readonly LocalizedText[];
  readonly plusCode: string;
  readonly lat: number;
  readonly lng: number;
  readonly placeId: string;
  readonly phoneDisplay: string;
  readonly phoneE164: string;
  readonly whatsappDigits: string;
  readonly openHoursText: LocalizedText;
  readonly weeklyHoliday: LocalizedText;
  readonly openHour24: number;
  readonly closeHour24: number;
  readonly closedDayIndex: number; // 0 = Sunday
  readonly establishedYear: number;
  readonly daesiCredential: LocalizedText;
  readonly licences: readonly {
    readonly title: LocalizedText;
    readonly number: string;
    readonly authority: LocalizedText;
  }[];
  readonly gstin: string;
  readonly mapFacadeSrc: string;
}
