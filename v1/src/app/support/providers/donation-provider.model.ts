import { Observable } from 'rxjs';import { DonationInitiative,DonationProviderId } from '../support.model';
export interface DonationProviderAdapter{providerId:DonationProviderId;listFeaturedInitiatives():Observable<DonationInitiative[]>;}
export interface GlobalGivingConfig{enabled:boolean;apiBaseUrl:string;projectIds:string[];themes?:string[];}
export interface BetterplaceConfig{enabled:boolean;projectUrls:string[];allowEmbeds:boolean;}
