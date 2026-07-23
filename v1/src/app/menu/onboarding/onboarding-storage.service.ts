import { Injectable } from '@angular/core';
const KEY='hbb.onboarding.dismissed.v1';
@Injectable({providedIn:'root'})export class OnboardingStorageService{shouldShow(){return localStorage.getItem(KEY)!=='true';}dismiss(){localStorage.setItem(KEY,'true');}reset(){localStorage.removeItem(KEY);}}
