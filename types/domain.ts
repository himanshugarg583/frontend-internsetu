export type DomainCategory = string;

export interface Domain {
  id: string;
  /** Short display code derived from the domain name (UI badge only). */
  code: string;
  slug: string;
  name: string;
  category: DomainCategory;
  description: string;
  learningOutcomes: string[];
  /** Allowed durations in weeks (server configuration). */
  durations: number[];
  popular?: boolean;
  /** Undefined is treated as active. */
  active?: boolean;
}
