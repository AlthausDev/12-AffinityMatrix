import { AnswerScope, TargetSite } from '../profile/profile-answer';
import { Practice, PracticeRole, SelfProfileApplicabilityExclusion } from './practice';
import { ProfileMetadata, Sex } from '../profile/profile-metadata';
import { ProfileSettings } from '../profile/profile-settings';

const ALL_SEXES: readonly Sex[] = ['male', 'female'];

export interface ProfileQuestionContext {
  readonly metadata: ProfileMetadata;
  readonly settings: ProfileSettings;
}

export function getRelevantPartnerSexes(metadata: ProfileMetadata): readonly Sex[] | undefined {
  const { sex, orientation } = metadata;
  if (!sex || !orientation) return undefined;
  if (orientation === 'bisexual') return ALL_SEXES;
  if (orientation === 'homosexual') return [sex];
  return [sex === 'male' ? 'female' : 'male'];
}

export abstract class QuestionVisibilityPolicy {
  /** Hard applicability: impossible anatomy/context variants must never become questionnaire items. */
  abstract isRoleApplicable(
    role: PracticeRole,
    context: ProfileQuestionContext,
    scope?: AnswerScope,
  ): boolean;

  /** Applicability is always enforced; metadata relevance is an optional filter. */
  isRoleVisible(
    role: PracticeRole,
    context: ProfileQuestionContext,
    scope?: AnswerScope,
  ): boolean {
    if (!this.isRoleApplicable(role, context, scope)) return false;
    if (!context.settings.filterQuestionnaireByMetadata) return true;
    return this.isRoleRelevant(role, context.metadata, scope);
  }

  protected abstract isRoleRelevant(
    role: PracticeRole,
    metadata: ProfileMetadata,
    scope?: AnswerScope,
  ): boolean;

  getVisibleRoles(practice: Practice, context: ProfileQuestionContext): readonly PracticeRole[] {
    return practice.roles.filter((role) => this.isRoleVisible(role, context));
  }

  isPracticeVisible(practice: Practice, context: ProfileQuestionContext): boolean {
    return this.getVisibleRoles(practice, context).length > 0;
  }
}

export class MetadataQuestionVisibilityPolicy extends QuestionVisibilityPolicy {
  override isRoleApplicable(
    role: PracticeRole,
    context: ProfileQuestionContext,
    scope?: AnswerScope,
  ): boolean {
    const applicability = role.applicability;
    if (
      context.metadata.sex &&
      applicability?.selfSex &&
      !applicability.selfSex.includes(context.metadata.sex)
    ) return false;

    const counterpartSex = scope?.counterpartSex;
    if (
      counterpartSex &&
      applicability?.partnerSex &&
      !applicability.partnerSex.includes(counterpartSex)
    ) return false;

    if (
      context.metadata.sex &&
      applicability?.groupComposition &&
      !applicability.groupComposition.includes(context.metadata.sex)
    ) return false;

    return this.isTargetSiteApplicable(role, context.metadata, scope);
  }

  protected override isRoleRelevant(
    role: PracticeRole,
    metadata: ProfileMetadata,
    scope?: AnswerScope,
  ): boolean {
    const relevantPartnerSexes: readonly Sex[] | undefined = getRelevantPartnerSexes(metadata);
    const applicability = role.applicability;

    return this.matchesPartnerPreferences(applicability?.partnerSex, relevantPartnerSexes, scope)
      && this.matchesGroupPreferences(applicability?.groupComposition, metadata.sex, relevantPartnerSexes)
      && this.matchesParticipantRequirements(applicability?.requiresAnyParticipantSex, metadata.sex, relevantPartnerSexes)
      && !applicability?.selfProfileExclusions?.some(
        (exclusion: SelfProfileApplicabilityExclusion): boolean =>
          this.matchesSelfProfileExclusion(exclusion, metadata, scope),
      );
  }

  private matchesPartnerPreferences(
    allowedPartnerSexes: readonly Sex[] | undefined,
    relevantPartnerSexes: readonly Sex[] | undefined,
    scope?: AnswerScope,
  ): boolean {
    if (!relevantPartnerSexes) return true;
    const counterpartSex: Sex | undefined = scope?.counterpartSex;
    if (counterpartSex) return relevantPartnerSexes.includes(counterpartSex);
    return !allowedPartnerSexes
      || allowedPartnerSexes.some((sex: Sex): boolean => relevantPartnerSexes.includes(sex));
  }

  private matchesGroupPreferences(
    composition: readonly Sex[] | undefined,
    selfSex: Sex | undefined,
    relevantPartnerSexes: readonly Sex[] | undefined,
  ): boolean {
    if (!composition || !selfSex || !relevantPartnerSexes) return true;
    return this.isGroupCompositionRelevant(composition, selfSex, relevantPartnerSexes);
  }

  private matchesParticipantRequirements(
    requiredSexes: readonly Sex[] | undefined,
    selfSex: Sex | undefined,
    relevantPartnerSexes: readonly Sex[] | undefined,
  ): boolean {
    if (!requiredSexes || !selfSex || !relevantPartnerSexes) return true;
    return this.hasRelevantRequiredParticipant(requiredSexes, selfSex, relevantPartnerSexes);
  }

  private isGroupCompositionRelevant(
    composition: readonly Sex[],
    selfSex: Sex,
    relevantPartnerSexes: readonly Sex[],
  ): boolean {
    const remaining = [...composition];
    const selfIndex = remaining.indexOf(selfSex);
    if (selfIndex < 0) return false;
    remaining.splice(selfIndex, 1);
    return remaining.some((sex) => relevantPartnerSexes.includes(sex));
  }

  private hasRelevantRequiredParticipant(
    requiredSexes: readonly Sex[],
    selfSex: Sex,
    relevantPartnerSexes: readonly Sex[],
  ): boolean {
    return requiredSexes.includes(selfSex)
      || requiredSexes.some((sex) => relevantPartnerSexes.includes(sex));
  }

  private matchesSelfProfileExclusion(
    exclusion: SelfProfileApplicabilityExclusion,
    metadata: ProfileMetadata,
    scope?: AnswerScope,
  ): boolean {
    if (exclusion.sex !== undefined && metadata.sex !== exclusion.sex) return false;
    if (exclusion.orientation !== undefined && metadata.orientation !== exclusion.orientation) return false;
    if (exclusion.targetSites !== undefined) {
      const targetSite = scope?.targetSite;
      if (!targetSite || !exclusion.targetSites.includes(targetSite)) return false;
    }
    return true;
  }

  private isTargetSiteApplicable(
    role: PracticeRole,
    metadata: ProfileMetadata,
    scope?: AnswerScope,
  ): boolean {
    const targetSite = scope?.targetSite;
    if (!targetSite || !role.targetOwner) return true;

    const targetSex = role.targetOwner === 'self' ? metadata.sex : scope?.counterpartSex;
    if (!targetSex) return true;

    return this.targetSiteSupportsSex(targetSite, targetSex);
  }

  private targetSiteSupportsSex(targetSite: TargetSite, sex: Sex): boolean {
    if (targetSite === 'vaginal') return sex === 'female';
    if (targetSite === 'penis') return sex === 'male';
    return true;
  }
}

export const defaultQuestionVisibilityPolicy = new MetadataQuestionVisibilityPolicy();
