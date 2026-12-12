import { isOneOf } from '../../shared/utils/type.utils';

export const PREFERENCE_VALUES = [
  'favorite',
  'like',
  'depends',
  'curious',
  'not-interested',
  'boundary',
] as const;

export type Preference = (typeof PREFERENCE_VALUES)[number];

export const DETAIL_CAPABLE_PREFERENCES: readonly Preference[] = [
  'favorite',
  'like',
  'depends',
  'curious',
];

export function isPreference(value: unknown): value is Preference {
  return isOneOf(value, PREFERENCE_VALUES);
}
