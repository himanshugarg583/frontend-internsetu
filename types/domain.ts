export type DomainCategory = "Engineering/Tech" | "Electronics/Electrical" | "Mechanical/Civil" | "Management/MBA";

export interface Domain {
  id: string;
  code: string;
  name: string;
  category: DomainCategory;
  description: string;
  learningOutcomes: string[];
  durations: number[];
  popular?: boolean;
  /** Undefined is treated as active. */
  active?: boolean;
}
