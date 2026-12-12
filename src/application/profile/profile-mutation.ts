import { CatalogueVersion } from '../../domain/catalogue/models/catalogue-version';
import { AnswerScope, clonePracticeAnswer, createAnswerKey, PracticeAnswer } from '../../domain/profile/models/profile-answer';
import { clonePhysicalPreferences, PhysicalPreferences } from '../../domain/profile/models/physical-preferences';
import { Profile } from '../../domain/profile/models/profile';
import { ProfileMetadata } from '../../domain/profile/models/profile-metadata';
import { ProfileSettings } from '../../domain/profile/models/profile-settings';

/** Builds immutable mutation candidates. Persistence and revision ownership stay in ProfileService. */
export class ProfileMutation {
  updateDetails(
    current: Profile,
    metadata: ProfileMetadata,
    settings: ProfileSettings,
    physicalPreferences?: PhysicalPreferences,
  ): Profile {
    const nextPhysicalPreferences = clonePhysicalPreferences(
      physicalPreferences ?? current.physicalPreferences,
    );
    const { physicalPreferences: _currentPhysicalPreferences, ...profileWithoutPhysicalPreferences } = current;
    return {
      ...profileWithoutPhysicalPreferences,
      metadata: { ...metadata },
      settings: { ...settings },
      ...(Object.keys(nextPhysicalPreferences).length > 0
        ? { physicalPreferences: nextPhysicalPreferences }
        : {}),
    };
  }

  upsertAnswer(current: Profile, answer: PracticeAnswer, catalogueVersion?: CatalogueVersion): Profile {
    const key = createAnswerKey(answer.practiceId, answer.roleId, answer.scope);
    return {
      ...current,
      catalogueVersion: Math.max(current.catalogueVersion, catalogueVersion ?? current.catalogueVersion),
      answers: { ...current.answers, [key]: clonePracticeAnswer(answer) },
    };
  }

  removeAnswer(current: Profile, practiceId: string, roleId: string, scope?: AnswerScope): Profile {
    const key = createAnswerKey(practiceId, roleId, scope);
    if (!(key in current.answers)) return current;
    const answers = { ...current.answers };
    delete answers[key];
    return { ...current, answers };
  }
}
