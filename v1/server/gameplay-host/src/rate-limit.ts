export class RateLimit {
 private started=Date.now();private count=0;
 constructor(private readonly maximum:number){}
 accept(now=Date.now()){if(now-this.started>=1000){this.started=now;this.count=0;}return++this.count<=this.maximum;}
}
