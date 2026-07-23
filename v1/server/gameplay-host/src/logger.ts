export interface Logger{info(message:string):void;warn(message:string):void;error(message:string):void}
export const consoleLogger:Logger={info:console.log,warn:console.warn,error:console.error};
