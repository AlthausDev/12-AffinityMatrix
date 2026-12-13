import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
const focus = (weights: Weights = {}): Weights => ({ focus: 1, ...weights });

/** Body-area preference is not a diagnosis of a specialized fetish. */
export const BODY_WEIGHTS: Readonly<Record<string, Weights>> = {
  lips: focus({ sensuality: 0.5 }), tongue: focus({ sensuality: 0.5 }),
  hair: focus({ aesthetics: 0.5 }), ears: focus({ sensuality: 0.5 }),
  neck: focus({ sensuality: 0.5 }), 'chest-general': focus(),
  nipples: focus(), hands: focus({ aesthetics: 0.25 }), fingers: focus(),
  bellies: focus(), navel: focus(), buttocks: focus(),
  legs: focus({ aesthetics: 0.5 }), thighs: focus(), feet: focus(), toes: focus(),
  penis: focus(), testicles: focus(), vulva: focus(), vagina: focus(),
  'pubic-hair': focus({ aesthetics: 0.25 }), 'body-hair': focus({ aesthetics: 0.25 }),
  armpits: focus(), 'body-scent': focus({ sensuality: 0.75 }),
  sweat: focus({ 'bodily-fluids': 0.75, sensuality: 0.5 }),
  underwear: focus({ aesthetics: 0.75 }),
  'worn-underwear': focus({ sensuality: 0.75, singularity: 0.5 }),
};
