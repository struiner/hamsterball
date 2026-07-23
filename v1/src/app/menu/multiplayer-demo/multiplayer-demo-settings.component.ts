import { CommonModule } from '@angular/common';
import { Component,EventEmitter,OnInit,Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MultiplayerDemoConfig,DEFAULT_MULTIPLAYER_DEMO_CONFIG,clampMultiplayerDemoConfig } from '../../multiplayer/models/multiplayer-demo.model';
import { SettingsStorageService } from '../../game/services/settings-storage.service';
import { MapLibraryService } from '../../game/services/map-library.service';
import { PremadeMapSummary } from '../../game/models/map-selection.model';

@Component({selector:'app-multiplayer-demo-settings',standalone:true,imports:[CommonModule,FormsModule],template:`
<section class="shell"><form (ngSubmit)="launch()"><header><div><h1>Multiplayer Demo</h1><p>One client camera, authoritative mock host, several ambitious rodents.</p></div><button type="button" (click)="back.emit()">Back</button></header>
<div class="grid"><label>Map<select [(ngModel)]="mapSource" name="mapSource"><option value="generated">Generated</option><option value="premade">Premade</option></select></label>
<label *ngIf="mapSource==='premade'">Premade map<select [(ngModel)]="premadeMapId" name="premade"><option *ngFor="let map of premade" [value]="map.id">{{map.name}}</option></select></label>
<label>Remote players <input type="number" min="1" max="7" [(ngModel)]="draft.remotePlayerCount" name="players"></label>
<label>Host tick<select [(ngModel)]="draft.mockHostTickRateHz" name="tick"><option [ngValue]="30">30 Hz</option><option [ngValue]="60">60 Hz</option></select></label>
<label>Snapshot rate<select [(ngModel)]="draft.snapshotRateHz" name="snapshot"><option *ngFor="let rate of [10,15,20,30]" [ngValue]="rate">{{rate}} Hz</option></select></label>
<label>Latency <span>{{draft.artificialLatencyMs}} ms</span><input type="range" min="0" max="300" [(ngModel)]="draft.artificialLatencyMs" name="latency"></label>
<label>Jitter <span>{{draft.jitterMs}} ms</span><input type="range" min="0" max="100" [(ngModel)]="draft.jitterMs" name="jitter"></label>
<label>Packet loss <span>{{draft.packetLossPercent}}%</span><input type="range" min="0" max="20" [(ngModel)]="draft.packetLossPercent" name="loss"></label>
<label class="check"><input type="checkbox" [(ngModel)]="draft.interpolationEnabled" name="interpolation"> Snapshot interpolation</label>
<label>Interpolation delay <span>{{draft.interpolationDelayMs}} ms</span><input type="range" min="50" max="200" [(ngModel)]="draft.interpolationDelayMs" name="delay" [disabled]="!draft.interpolationEnabled"></label></div>
<button class="launch" type="submit">Launch Mock Host</button></form></section>`,styles:[`:host{display:block;min-height:100vh;background:#080d15;color:#fff2c8}.shell{max-width:860px;margin:auto;padding:48px 24px}form{padding:28px;border:1px solid #65bdf0;border-radius:16px;background:#101a27}header{display:flex;justify-content:space-between;gap:20px}.grid{display:grid;grid-template-columns:repeat(2,minmax(220px,1fr));gap:18px;margin:24px 0}label{display:grid;gap:7px;font-weight:700}select,input,button{padding:9px;border-radius:7px}.check{display:flex;align-items:center}.launch{width:100%;background:#287fb2;color:white;font-weight:900}@media(max-width:600px){.grid{grid-template-columns:1fr}}`]})
export class MultiplayerDemoSettingsComponent implements OnInit{
  @Output()start=new EventEmitter<MultiplayerDemoConfig>();@Output()back=new EventEmitter<void>();mapSource:'generated'|'premade'='generated';premade:PremadeMapSummary[]=[];premadeMapId='';draft={...DEFAULT_MULTIPLAYER_DEMO_CONFIG};
  constructor(private settings:SettingsStorageService,private maps:MapLibraryService){}
  ngOnInit(){this.maps.loadPremadeMapIndex().subscribe({next:maps=>{this.premade=maps;this.premadeMapId=maps[0]?.id??'';}});}
  launch(){const map=this.settings.load().map,selection=this.mapSource==='premade'&&this.premadeMapId?{sourceType:'premade' as const,premade:{mapId:this.premadeMapId}}:{sourceType:'procedural' as const,procedural:{seed:map.seed,settings:map}};this.start.emit(clampMultiplayerDemoConfig({...this.draft,selection}));}
}
