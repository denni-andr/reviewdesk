import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
export function hashPassword(password:string) {
 const salt=randomBytes(16).toString('hex');
 return salt+':'+scryptSync(password,salt,64).toString('hex');
}
export function verifyPassword(password:string,encoded:string) {
 const [salt,hash]=encoded.split(':');
 if(!salt||!hash)return false;
 const expected=Buffer.from(hash,'hex');
 const actual=scryptSync(password,salt,64);
 return expected.length===actual.length&&timingSafeEqual(expected,actual);
}
export function makeToken(){return randomBytes(32).toString('hex')}
export function digest(token:string){return createHash('sha256').update(token).digest('hex')}
export function cookieToken(header:string|undefined){
 return header?.split(';').map(x=>x.trim()).find(x=>x.startsWith('rd_session='))?.slice('rd_session='.length);
}
