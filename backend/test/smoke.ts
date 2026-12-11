import assert from 'node:assert/strict';
const base='http://localhost:'+(process.env.PORT??4000);
const origin=process.env.FRONTEND_ORIGIN??'http://localhost:5173';
let cookie='';
async function req(path,method='GET',body?,expected=200){
 const res=await fetch(base+path,{method,headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 assert.equal(res.status,expected,await res.clone().text());
 if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie')!.split(';')[0];
 return res.status===204?null:res.json();
}
await req('/health');await req('/api/v1/projects','GET',undefined,401);
await req('/api/v1/auth/login','POST',{email:'demo@reviewdesk.local',password:'ReviewDeskDemo2026!'});
await req('/api/v1/auth/session');
const name='Smoke test '+Date.now();
const p=await req('/api/v1/projects','POST',{name,clientName:'Test',description:'Preserve me'},201);
assert.equal((await req('/api/v1/projects?search='+encodeURIComponent(name))).total,1);
const updated=await req('/api/v1/projects/'+p.id,'PATCH',{status:'approved'});
assert.equal(updated.description,'Preserve me');
await req('/api/v1/projects/'+p.id,'DELETE',undefined,204);
await req('/api/v1/auth/logout','POST',undefined,204);
await req('/api/v1/projects','GET',undefined,401);
const otherEmail='smoke-'+Date.now()+'@reviewdesk.local';
await req('/api/v1/auth/register','POST',{email:otherEmail,password:'SmokeTestPass2026!',name:'Test Member',workspaceName:'Separate Workspace'},201);
assert.equal((await req('/api/v1/projects')).total,0);
await req('/api/v1/projects/'+p.id,'GET',undefined,404);
await req('/api/v1/projects/'+p.id,'PATCH',{name:'Forbidden'},404);
await req('/api/v1/auth/logout','POST',undefined,204);
const blocked=await fetch(base+'/api/v1/auth/login',{method:'POST',headers:{Origin:'http://invalid.example','Content-Type':'application/json'},body:'{}'});assert.equal(blocked.status,403);
console.log('Smoke checks passed, including registration, workspace isolation, and origin rejection');
