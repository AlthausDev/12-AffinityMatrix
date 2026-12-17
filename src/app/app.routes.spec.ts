import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ProfileFactory } from '../application/profile/profile-factory';
import { ProfileConcurrencyError, ProfileRepository } from '../application/profile/ports/profile-repository';
import { ProfileService } from '../application/profile/profile-service';
import { Profile, ProfileId } from '../domain/profile/models/profile';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { PROFILE_SERVICE } from './core/di/profile-service.token';
import { ProfileStore } from './core/state/profile.store';
import { toPortableProfile } from '../application/profile/portability/portable-profile';
import { encodeSharedProfile } from './shared/portability/profile-share';

class MemoryProfileRepository implements ProfileRepository {
  private readonly values = new Map<ProfileId, Profile>();

  async findAll(): Promise<readonly Profile[]> { return [...this.values.values()]; }
  async findById(id: ProfileId): Promise<Profile | undefined> { return this.values.get(id); }

  async save(profile: Profile, expectedRevision?: number): Promise<void> {
    const current = this.values.get(profile.id);
    if (current && (expectedRevision === undefined || current.revision !== expectedRevision)) {
      throw new ProfileConcurrencyError();
    }
    this.values.set(profile.id, profile);
  }

  async delete(id: ProfileId, expectedRevision?: number): Promise<void> {
    const current = this.values.get(id);
    if (current && (expectedRevision === undefined || current.revision !== expectedRevision)) {
      throw new ProfileConcurrencyError();
    }
    this.values.delete(id);
  }
}

function createProfileService(): ProfileService {
  return new ProfileService(
    new MemoryProfileRepository(),
    new ProfileFactory({ generate: () => 'profile-route-test' }),
    { now: () => '2026-08-22T12:00:00.000Z' },
  );
}

describe('application routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        { provide: PROFILE_SERVICE, useFactory: createProfileService },
      ],
    }).compileComponents();
  });

  it('renders the questionnaire shell for a profile questionnaire route', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);

    fixture.detectChanges();
    expect(await router.navigateByUrl('/profiles/test-profile/questionnaire')).toBe(true);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-questionnaire-shell')).not.toBeNull();
  });

  it('opens the questionnaire when Continue is clicked from the profile dashboard', async () => {
    const store = TestBed.inject(ProfileStore);
    await store.initialize();
    const profile = await store.create({ alias: 'Route test' });
    expect(profile).toBeDefined();

    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);

    fixture.detectChanges();
    expect(await router.navigateByUrl(`/profiles/${profile!.id}`)).toBe(true);
    await fixture.whenStable();
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector(
      `a[href="/profiles/${profile!.id}/questionnaire"]`,
    ) as HTMLAnchorElement | null;
    expect(link).not.toBeNull();

    link!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe(`/profiles/${profile!.id}/questionnaire`);
    expect(fixture.nativeElement.querySelector('app-questionnaire-shell')).not.toBeNull();
  });

  it('keeps the portable code separate from personal reports on the export route', async () => {
    const store = TestBed.inject(ProfileStore);
    await store.initialize();
    const profile = await store.create({ alias: 'Private alias fixture' });
    expect(profile).toBeDefined();
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    expect(await router.navigateByUrl(`/profiles/${profile!.id}/export`)).toBe(true);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.share-advanced[open]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.share-panel.export-glow-panel')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.export-modes button.export-glow')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('#profile-export-code')).not.toBeNull();
    (fixture.nativeElement.querySelector('[data-mode="personal"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ds-report-paper')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.report-actions button')).toHaveLength(1);
    (fixture.nativeElement.querySelector('.report-preview-label') as HTMLButtonElement).click();
    fixture.detectChanges();
    const paper = fixture.nativeElement.querySelector('.ds-report-paper') as HTMLElement | null;
    expect(paper).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.report-options.export-glow-panel')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.report-actions button.export-glow')).toHaveLength(1);
    expect(paper!.classList.contains('export-glow')).toBe(false);
    expect(paper!.textContent).toContain('Private alias fixture');
    expect(fixture.nativeElement.querySelectorAll('.report-options input[type=checkbox]')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('#profile-export-code')).toBeNull();
    (fixture.nativeElement.querySelector('[data-mode="code"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#profile-export-code')).not.toBeNull();
  });
  it('requires a temporary report name for an unnamed profile without writing to storage',async()=>{
    const store=TestBed.inject(ProfileStore);
    await store.initialize();
    const profile=await store.create({});
    const fixture=TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl(`/profiles/${profile!.id}/export`);
    await fixture.whenStable();
    const root:HTMLElement=fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('[data-mode="personal"]')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const field=root.querySelector<HTMLInputElement>('.report-options input[type=text]')!;
    const save=root.querySelector<HTMLButtonElement>('.report-actions button')!;
    expect(save.disabled).toBe(true);
    field.value='  Alba  ';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(save.disabled).toBe(false);
    root.querySelector<HTMLButtonElement>('.report-preview-label')!.click();
    fixture.detectChanges();
    expect(root.querySelector('.report-subtitle')?.textContent).toBe('Alba');
    expect(store.findById(profile!.id)?.metadata.alias).toBeUndefined();
  });

  it('opens a shared root fragment as an import preview, without adding another profile',async()=>{
    const store=TestBed.inject(ProfileStore);
    await store.initialize();
    const profile=await store.create({alias:'Existing shared profile'});
    const code=await encodeSharedProfile(profile!.id,toPortableProfile(profile!,{includeSensitiveMetadata:true}));
    const fixture=TestBed.createComponent(AppComponent);
    const router=TestBed.inject(Router);
    fixture.detectChanges();
    expect(await router.navigateByUrl('/#share='+code)).toBe(true);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-profile-import-page')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-state="same"]')).not.toBeNull();
    expect(store.profiles()).toHaveLength(1);
  });

  it('shows actual copy outcomes on export buttons without a native sharing action',async()=>{
    const store=TestBed.inject(ProfileStore);
    await store.initialize();
    const profile=await store.create({alias:'Feedback test'});
    const fixture=TestBed.createComponent(AppComponent);
    const router=TestBed.inject(Router);
    const descriptor=Object.getOwnPropertyDescriptor(window.navigator,'clipboard');
    let complete!:()=>void;
    const pending=new Promise<void>(resolve=>{complete=resolve;});
    const writeText=vi.fn().mockReturnValueOnce(pending).mockRejectedValueOnce(new Error('Denied'));
    Object.defineProperty(window.navigator,'clipboard',{configurable:true,value:{writeText}});
    try{
      fixture.detectChanges();
      await router.navigateByUrl(`/profiles/${profile!.id}/export`);
      const root=fixture.nativeElement as HTMLElement;
      await vi.waitFor(()=>{
        fixture.detectChanges();
        expect(root.querySelectorAll('[data-action]')).toHaveLength(3);
      });
      expect(root.querySelector('.native-share')).toBeNull();
      expect(root.querySelectorAll('.share-actions button.export-glow')).toHaveLength(3);
      const link=root.querySelector<HTMLButtonElement>('[data-action="link"]')!;
      const code=root.querySelector<HTMLButtonElement>('[data-action="code"]')!;
      link.click();fixture.detectChanges();
      expect(link.dataset['feedback']).toBe('pending');
      expect(link.disabled).toBe(true);
      expect(code.disabled).toBe(true);
      expect(writeText.mock.calls[0]?.[0]).toContain('#share=S');
      complete();
      await vi.waitFor(()=>{
        fixture.detectChanges();
        expect(link.dataset['feedback']).toBe('success');
      });
      expect(link.disabled).toBe(false);
      code.click();
      await vi.waitFor(()=>{
        fixture.detectChanges();
        expect(code.dataset['feedback']).toBe('error');
      });
      expect(link.dataset['feedback']).toBeUndefined();
      expect(code.disabled).toBe(false);
      expect(root.querySelector('.share-status:not(.quiet)')?.textContent?.trim().length).toBeGreaterThan(0);
    }finally{
      if(descriptor)Object.defineProperty(window.navigator,'clipboard',descriptor);
      else Reflect.deleteProperty(window.navigator,'clipboard');
    }
  });

});
