import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword,makeToken,digest,cookieToken} from '../src/security.ts';
test('salted passwords verify only correct credentials',()=>{const a=hashPassword('correct-password');assert.notEqual(a,hashPassword('correct-password'));assert.equal(verifyPassword('correct-password',a),true);assert.equal(verifyPassword('wrong-password',a),false)});
test('opaque tokens have SHA-256 digests and cookies parse safely',()=>{const a=makeToken();assert.equal(a.length,64);assert.notEqual(a,makeToken());assert.notEqual(a,digest(a));assert.equal(cookieToken('other=a; rd_session='+a),a);assert.equal(cookieToken('other=a'),undefined)});
