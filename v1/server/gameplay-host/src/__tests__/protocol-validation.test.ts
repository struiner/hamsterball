import { describe,expect,it } from 'vitest';
import { parseClientMessage,sanitizeDisplayName } from '../protocol-validation.js';
describe('protocol validation',()=>{
 it('rejects invalid JSON, unknown types, and oversized messages',()=>{expect(parseClientMessage('{bad').ok).toBe(false);expect(parseClientMessage('{"type":"wat"}').ok).toBe(false);expect(parseClientMessage('123456',3).ok).toBe(false);});
 it('sanitizes display names',()=>expect(sanitizeDisplayName('  Nib<script>bles!!!  ')).toBe('Nibscriptbles'));
 it('validates an input envelope',()=>{const good={type:'input',sequence:2,roomCode:'HBB-1234',playerId:'p1',input:{sequence:2,input:{up:true,down:false,left:false,right:false,fire:false}}};expect(parseClientMessage(JSON.stringify(good)).ok).toBe(true);expect(parseClientMessage(JSON.stringify({...good,roomCode:''})).ok).toBe(false);});
 it('validates map selections',()=>{const base={type:'create-room',requestId:'r1',displayName:'Nib',hamsterId:'nibbles'};expect(parseClientMessage(JSON.stringify({...base,mapSelection:{sourceType:'procedural',seed:7}})).ok).toBe(true);expect(parseClientMessage(JSON.stringify({...base,mapSelection:{sourceType:'file',path:'x'}})).ok).toBe(false);});
});
