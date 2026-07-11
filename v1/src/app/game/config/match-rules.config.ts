export interface MatchRulesConfig{winningScore:number;roundStartCountdownMs:number;respawnDelayMs:number;allowPauseOnline:boolean;allowRematch:boolean;}
export const DEFAULT_MATCH_RULES:MatchRulesConfig={winningScore:10,roundStartCountdownMs:3000,respawnDelayMs:1200,allowPauseOnline:true,allowRematch:true};
