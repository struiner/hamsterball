import { Injectable } from '@angular/core';import { FEATURED_AID_INITIATIVES } from '../support-data';import { StaticDonationProvider } from './static-donation.provider';
@Injectable({providedIn:'root'})export class GlobalGivingProviderService extends StaticDonationProvider{constructor(){super('globalgiving',FEATURED_AID_INITIATIVES);}}
