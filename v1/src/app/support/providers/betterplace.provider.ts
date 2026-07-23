import { Injectable } from '@angular/core';import { FEATURED_AID_INITIATIVES } from '../support-data';import { StaticDonationProvider } from './static-donation.provider';
@Injectable({providedIn:'root'})export class BetterplaceProviderService extends StaticDonationProvider{constructor(){super('betterplace',FEATURED_AID_INITIATIVES);}}
