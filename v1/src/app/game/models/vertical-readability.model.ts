export type HeightBadgeMode='always'|'on-change'|'off';
export interface HeightBadgeSettings{mode:HeightBadgeMode;fadeDelayMs:number;pulseOnChange:boolean;}
export type VerticalEffectLevel='normal'|'reduced'|'off';
export interface VerticalEffectsSettings{heightMismatchFeedback:VerticalEffectLevel;transitionHints:VerticalEffectLevel;bounceShake:VerticalEffectLevel;}
export const DEFAULT_HEIGHT_BADGES:HeightBadgeSettings={mode:'on-change',fadeDelayMs:1800,pulseOnChange:true};
export const DEFAULT_VERTICAL_EFFECTS:VerticalEffectsSettings={heightMismatchFeedback:'normal',transitionHints:'normal',bounceShake:'normal'};
