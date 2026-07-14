export type DonationProviderId='globalgiving'|'betterplace'|'whydonate'|'static'|'patreon'|'github-sponsors'|'ko-fi'|'other';
export interface DonationProvider{id:DonationProviderId;name:string;description:string;homepageUrl:string;supportsApi:boolean;supportsEmbeds:boolean;supportsDirectLinks:boolean;enabled?:boolean;}
export interface DonationInitiative{id:string;providerId:DonationProviderId;title:string;description:string;region?:string;causeArea?:string;tags:string[];donationUrl:string;infoUrl?:string;imageUrl?:string;featured:boolean;verificationNote:string;lastReviewedAt?:string;}
export interface SupportPageConfig{title:string;intro:string;primaryCtaInitiativeId:string;donationProviders:DonationProvider[];featuredInitiatives:DonationInitiative[];contributorSections:ContributorSection[];disclaimer:string;}
export interface ContributorSection{id:string;title:string;description?:string;contributors:ContributorProfile[];}
export interface ContributorProfile{id:string;displayName:string;role:string;description?:string;links:SupportLink[];}
export interface SupportLink{label:string;url:string;type:'patreon'|'github-sponsors'|'ko-fi'|'open-collective'|'website'|'donation'|'crowdfunding'|'social'|'other';}
