import { SemanticDimension, SemanticWeights } from '../../domain/catalogue/models/semantic-vector';

/** Explicit prerequisite identity and scope mapping. Sharing a tag alone is never sufficient. */
export interface SemanticRequirement {
  readonly practiceId: string;
  readonly roleId: string;
  readonly scope: 'same' | 'unscoped';
}

export interface SemanticRoleDefinition {
  readonly practiceId: string;
  /** Omit only when the reviewed semantic vector applies identically to every role. */
  readonly roleId?: string;
  readonly weights: SemanticWeights;
  readonly tags: readonly string[];
  readonly requires?: readonly SemanticRequirement[];
  readonly contrasts?: readonly SemanticDimension[];
  readonly risk?: number;
  readonly extremity?: number;
}

export interface SemanticVectorSource {
  getDefinitions(): readonly SemanticRoleDefinition[];
}
