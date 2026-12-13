import { inject, InjectionToken } from '@angular/core';
import { ProfileRepository } from '../../../application/profile/ports/profile-repository';
import { ProfileStorageContext, resolveProfileStorage } from '../../../infrastructure/persistence/browser-profile-storage';
import { LocalStorageProfileRepository } from '../../../infrastructure/persistence/local-storage-profile.repository';

// Composition boundary: no storage discovery or browser capability checks belong here.
const BROWSER_PROFILE_STORAGE = new InjectionToken<ProfileStorageContext>('BROWSER_PROFILE_STORAGE', {
  providedIn: 'root',
  factory: () => resolveProfileStorage(),
});

export const PROFILE_STORAGE_CONTEXT = new InjectionToken<Pick<ProfileStorageContext, 'mode'>>('PROFILE_STORAGE_CONTEXT', {
  providedIn: 'root',
  factory: () => ({ mode: inject(BROWSER_PROFILE_STORAGE).mode }),
});

export const PROFILE_REPOSITORY = new InjectionToken<ProfileRepository>('PROFILE_REPOSITORY', {
  providedIn: 'root',
  factory: () => new LocalStorageProfileRepository(inject(BROWSER_PROFILE_STORAGE).storage),
});
