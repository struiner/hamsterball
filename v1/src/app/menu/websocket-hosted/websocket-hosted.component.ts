import { CommonModule } from '@angular/common';
import { Component,EventEmitter,Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SettingsStorageService } from '../../game/services/settings-storage.service';
import { WebSocketHostedConfig } from '../../multiplayer/models/multiplayer-demo.model';
@Component({selector:'app-websocket-hosted',standalone:true,imports:[CommonModule,FormsModule],template:`
<section class="shell"><form (ngSubmit)="launch()"><header><div><h1>WebSocket Hosted Demo</h1><p>Connect to the local authoritative gameplay host.</p></div><button type="button" (click)="back.emit()">Back</button></header>
<label>Host URL<input name="url" [(ngModel)]="url" required></label><label>Display name<input name="name" [(ngModel)]="displayName" maxlength="24" required></label>
<label>Hamster<select name="hamster" [(ngModel)]="hamsterId"><option value="nibbles">Nibbles</option><option value="pickles">Pickles</option><option value="mochi">Mochi</option></select></label>
<fieldset><legend>Room</legend><label><input type="radio" name="operation" [(ngModel)]="operation" value="create"> Create room</label><label><input type="radio" name="operation" [(ngModel)]="operation" value="join"> Join room</label></fieldset>
<label *ngIf="operation==='join'">Room code<input name="room" [(ngModel)]="roomCode" placeholder="HBB-1234" pattern="HBB-[A-Za-z0-9]{4}" required></label>
<button class="launch" type="submit">{{operation==='create'?'Create Room':'Join Room'}}</button><p>Start the server first with <code>npm run start:gameplay-host</code>.</p></form></section>`,
styles:[`:host{display:block;min-height:100vh;background:#080d15;color:#fff2c8}.shell{max-width:680px;margin:auto;padding:48px 24px}form{display:grid;gap:18px;padding:28px;border:1px solid #65bdf0;border-radius:16px;background:#101a27}header{display:flex;justify-content:space-between;gap:20px}label{display:grid;gap:7px;font-weight:700}input,select,button{padding:10px;border-radius:7px}.launch{background:#287fb2;color:#fff;font-weight:900}fieldset{display:flex;gap:24px;border-color:#48647e}fieldset label{display:flex}code{color:#84dbff}`]})
export class WebSocketHostedComponent{
 @Output()start=new EventEmitter<WebSocketHostedConfig>();@Output()back=new EventEmitter<void>();url='ws://localhost:8788/gameplay';displayName='Nibbles';hamsterId='nibbles';operation:'create'|'join'='create';roomCode='';
 constructor(private readonly settings:SettingsStorageService){}
 launch(){const map=this.settings.load().map;this.start.emit({url:this.url.trim(),displayName:this.displayName.trim()||'Hamster',hamsterId:this.hamsterId,operation:this.operation,roomCode:this.roomCode.trim().toUpperCase(),selection:{sourceType:'procedural',procedural:{seed:map.seed,settings:map}},interpolationDelayMs:100});}
}
