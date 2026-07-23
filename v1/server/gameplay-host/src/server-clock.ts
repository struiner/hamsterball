export interface ServerClock{now():number}
export const systemClock:ServerClock={now:()=>Date.now()};
