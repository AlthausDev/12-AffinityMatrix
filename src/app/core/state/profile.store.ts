import { Injectable, inject, signal } from '@angular/core';
import { PortableProfile } from '../../../application/profile/portability/portable-profile';
import type { ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
import { AnswerScope, PracticeAnswer } from '../../../domain/profile/models/profile-answer';
import { PhysicalPreferences } from '../../../domain/profile/models/physical-preferences';
import { Profile, ProfileId } from '../../../domain/profile/models/profile';
import { ProfileMetadata } from '../../../domain/profile/models/profile-metadata';
import { DEFAULT_PROFILE_SETTINGS, ProfileSettings } from '../../../domain/profile/models/profile-settings';
import { CatalogueVersion } from '../../../domain/catalogue/models/catalogue-version';
import { PROFILE_SERVICE } from '../di/profile-service.token';

@Injectable({ providedIn: 'root' })
export class ProfileStore {
  private readonly service = inject(PROFILE_SERVICE);
  private readonly profilesState = signal<readonly Profile[]>([]);
  private readonly errorState = signal<string | null>(null);
  private readonly loadingState = signal(false);
  private readonly savingState = signal(false);
  private initialization?: Promise<void>;
  private initialized = false;
  private mutationTail: Promise<void> = Promise.resolve();
  private pendingMutations = 0;

  readonly profiles = this.profilesState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly saving = this.savingState.asReadonly();

  initialize(): Promise<void> {
    if (this.initialized) return Promise.resolve();
    // Queue initial reads with writes so an older asynchronous read cannot overwrite
    // a newer published mutation. Failed reads remain retryable.
    if (!this.initialization) {
      const task = this.mutationTail.then(() => this.reload());
      this.initialization = task.finally(() => { this.initialization = undefined; });
      this.mutationTail = this.initialization.then(() => undefined, () => undefined);
    }
    return this.initialization;
  }

  findById(id: ProfileId): Profile | undefined {
    return this.profilesState().find((profile) => profile.id === id);
  }

  create(
    metadata: ProfileMetadata,
    settings: Partial<ProfileSettings> = DEFAULT_PROFILE_SETTINGS,
    physicalPreferences: PhysicalPreferences = {},
  ): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.create(metadata, settings, physicalPreferences));
  }

  duplicate(id: ProfileId, metadata?: ProfileMetadata): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.duplicate(id, metadata));
  }

  importPortable(portable: PortableProfile): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.importPortable(portable));
  }

  acceptTransfer(transfer:ProfileTransfer,expected?:{readonly id:ProfileId;readonly revision:number}):Promise<Profile|undefined>{
    return this.enqueueProfileMutation(()=>this.service.acceptTransfer(transfer,expected));
  }

  updateProfile(
    id: ProfileId,
    metadata: ProfileMetadata,
    settings: ProfileSettings,
    physicalPreferences?: PhysicalPreferences,
  ): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.updateProfile(id, metadata, settings, physicalPreferences));
  }

  upsertAnswer(
    id: ProfileId,
    answer: PracticeAnswer,
    catalogueVersion?: CatalogueVersion,
  ): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.upsertAnswer(id, answer, catalogueVersion));
  }

  removeAnswer(
    id: ProfileId,
    practiceId: string,
    roleId: string,
    scope?: AnswerScope,
  ): Promise<Profile | undefined> {
    return this.enqueueProfileMutation(() => this.service.removeAnswer(id, practiceId, roleId, scope));
  }

  delete(id: ProfileId): Promise<boolean> {
    return this.enqueueMutation(async () => {
      await this.service.delete(id);
      return true;
    }, false);
  }

  clearError(): void {
    this.errorState.set(null);
  }

  private enqueueProfileMutation(
    operation: () => Promise<Profile | undefined>,
  ): Promise<Profile | undefined> {
    return this.enqueueMutation(operation, undefined);
  }

  /** All local writes share one queue and one publication/error lifecycle. */
  private enqueueMutation<T>(operation: () => Promise<T>, failure: T): Promise<T> {
    this.markMutationQueued();
    const task = this.mutationTail.then(async () => {
      try {
        const result = await operation();
        await this.reload();
        return result;
      } catch (error: unknown) {
        this.captureError(error);
        return failure;
      } finally {
        this.markMutationFinished();
      }
    });
    this.mutationTail = task.then(() => undefined, () => undefined);
    return task;
  }

  private markMutationQueued(): void {
    this.pendingMutations += 1;
    this.savingState.set(true);
  }

  private markMutationFinished(): void {
    this.pendingMutations = Math.max(0, this.pendingMutations - 1);
    this.savingState.set(this.pendingMutations > 0);
  }

  private async reload(): Promise<void> {
    this.loadingState.set(true);
    try {
      this.profilesState.set(await this.service.findAll());
      this.initialized = true;
      this.errorState.set(null);
    } catch (error: unknown) {
      // Preserve the last confirmed snapshot rather than presenting a read failure
      // as deletion of every profile. A subsequent initialization can retry.
      this.initialized = false;
      this.captureError(error);
    } finally {
      this.loadingState.set(false);
    }
  }

  private captureError(error: unknown): void {
    this.errorState.set(error instanceof Error ? error.message : 'Unable to access local profile storage.');
  }
}
