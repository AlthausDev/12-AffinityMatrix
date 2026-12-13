import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;

/** Observation, recording, and public presence are independent coordinates. */
export const VISIBILITY_WEIGHTS: Readonly<Record<string, Weights>> = {
  voyeurism: {},
  'preagreed-unannounced-watching': { structure: -0.5, 'psychological-tension': 0.5 },
  'watching-undressing': { aesthetics: 0.5, seduction: 0.5 },
  'watched-masturbation': { 'self-exploration': 0.25 },
  'private-striptease': { seduction: 1, aesthetics: 0.75, privacy: 0.75 },
  mirrors: { aesthetics: 0.75, focus: 0.5, setting: 0.5 },
  'lights-on': { aesthetics: 0.5, setting: 0.75 },
  'risk-of-being-seen': { fantasy: 0.5, 'psychological-tension': 0.75, exposure: 0.5 },
  'erotic-selfies': { audiovisual: 1, aesthetics: 0.75, expressivity: 0.5 },
  'taking-erotic-photos': { audiovisual: 1, aesthetics: 0.75 },
  'erotic-photo-session-together': { audiovisual: 1, aesthetics: 0.75, reciprocity: 0.5 },
  'erotic-media-exchange': { audiovisual: 1, privacy: 0.75 },
  'private-recording': { audiovisual: 1, privacy: 1 },
  'watch-private-recording-together': { audiovisual: 1, reciprocity: 0.75, privacy: 0.75 },
  'video-call-sex': { audiovisual: 1, privacy: 0.5, reciprocity: 0.75 },
  'webcam-performance-private': { audiovisual: 1, privacy: 0.75 },
};

export function refineVisibilityRole(id: string, role: string, weights: MutableWeights): void {
  if (role === 'watch') weights.exposure = -1;
  else if (role === 'be-watched') weights.exposure = 1;
  if (id === 'private-striptease') {
    if (role === 'give') weights.exposure = 1;
    if (role === 'receive') weights.exposure = -1;
  }
  if (id === 'taking-erotic-photos') {
    if (role === 'give') weights.exposure = -0.75;
    if (role === 'receive') weights.exposure = 0.75;
  }
  if (id === 'erotic-media-exchange') {
    if (role === 'send-erotic-media') weights.exposure = 0.75;
    if (role === 'receive-erotic-media') weights.exposure = -0.75;
  }
}

export const SETTING_WEIGHTS: Readonly<Record<string, Weights>> = {
  'sex-on-sofa': { setting: 1, privacy: 0.25 },
  'sex-on-floor': { setting: 1 },
  'sex-in-kitchen': { setting: 1, structure: -0.25 },
  'sex-in-shower': { setting: 1, sensuality: 0.75 },
  'sex-in-bath': { setting: 1, sensuality: 0.75, pace: -0.5 },
  'sex-in-car': { setting: 1, singularity: 0.5 },
  'sex-in-hotel': { setting: 1, privacy: 0.5 },
  'sex-outdoors-private': { setting: 1, privacy: 0.75, exploration: 0.5 },
  'semi-public-consensual-scene': { setting: 1, publicity: 0.75, exposure: 0.5 },
  'sex-club': { setting: 1, publicity: 0.75 },
  'dungeon-venue': { setting: 1, aesthetics: 0.5 },
  'glory-hole': { setting: 1, familiarity: -0.75, singularity: 0.75 },
  'sex-in-office-after-hours': { setting: 1, singularity: 0.5, transgression: 0.25 },
  'sex-in-abandoned-place': { setting: 1, singularity: 0.75 },
  'sex-on-secluded-beach': { setting: 1, privacy: 0.75, sensuality: 0.5 },
  'sex-while-camping': { setting: 1, exploration: 0.5 },
  'sex-private-pool-hot-tub': { setting: 1, privacy: 0.75, sensuality: 0.75 },
  'sex-on-boat-private': { setting: 1, privacy: 0.75, singularity: 0.5 },
  'sex-on-rooftop-private': { setting: 1, privacy: 0.75, singularity: 0.5 },
  'sex-on-private-balcony': { setting: 1, privacy: 0.75 },
  'sex-in-camper-rv': { setting: 1, privacy: 0.5 },
  'sex-in-train-private-cabin': { setting: 1, privacy: 0.75, singularity: 0.5 },
  'sex-in-changing-room-controlled': { setting: 1, singularity: 0.5 },
  'sex-in-elevator-after-hours': { setting: 1, singularity: 0.75 },
  'sex-in-studio-warehouse': { setting: 1, singularity: 0.5 },
  'sex-in-secluded-forest': { setting: 1, privacy: 0.75, exploration: 0.5 },
  'sex-at-secluded-viewpoint': { setting: 1, privacy: 0.75, exploration: 0.5 },
  'sex-in-private-sauna-spa': { setting: 1, privacy: 0.75, sensuality: 0.75 },
};
