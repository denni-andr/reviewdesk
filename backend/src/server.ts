import express from 'express';
import {z} from 'zod';
import {db} from './db.ts';
import {hashPassword,verifyPassword,makeToken,digest,cookieToken} from './security.ts';
const app=express();
const origin=process.env.FRONTEND_ORIGIN??'http://localhost:5173';
const prod=process.env.NODE_ENV==='production';
const cookie={httpOnly:true,secure:prod,sameSite:'lax' as const,path:'/',maxAge:7*86400*1000};
app.disable('x-powered-by');
app.use((req,res,next)=>{
 res.setHeader('Vary','Origin');
 if(req.headers.origin===origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,OPTIONS');}
 if(req.method==='OPTIONS'){res.sendStatus(req.headers.origin===origin?204:403);return}
 if(!['GET','HEAD'].includes(req.method)&&req.headers.origin!==origin){res.status(403).json({error:{code:'ORIGIN_REJECTED',message:'Origin is not allowed'}});return}
 res.setHeader('Cache-Control','no-store');next();
});
app.use(express.json({limit:'64kb'}));
const fail=(res,status,code,message,fields?)=>res.status(status).json({error:{code,message,...(fields?{fields}:{})}});
const parse=(schema,input,res)=>{const p=schema.safeParse(input);if(!p.success){fail(res,400,'VALIDATION_ERROR','Check the submitted fields',p.error.flatten().fieldErrors);return null}return p.data};
const email=z.string().trim().toLowerCase().email().max(254);
const password=z.string().min(10).max(128);
const status=z.enum(['draft','in_review','changes_requested','approved','archived']);
const projectFieldsSchema={name:z.string().trim().min(1).max(120),clientName:z.string().trim().min(1).max(120),description:z.string().max(2000),status};
const project=z.object({...projectFieldsSchema,description:projectFieldsSchema.description.default(''),status:status.default('draft')});
const updateProject=z.object(projectFieldsSchema).partial();
const uuid=z.string().uuid();
const projectFields='id,name,client_name AS "clientName",description,status,created_at AS "createdAt",updated_at AS "updatedAt"';
const sessionFields='u.id,u.email,u.name,w.id AS "workspaceId",w.name AS "workspaceName"';
const dummy=hashPassword('not-a-real-password');
async function newSession(res,userId){const token=makeToken();await db.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",[digest(token),userId]);res.cookie('rd_session',token,cookie)}
async function userById(id){return (await db.query('SELECT '+sessionFields+' FROM users u JOIN workspaces w ON w.owner_id=u.id WHERE u.id=$1',[id])).rows[0]}
async function authenticated(req,res,next){const token=cookieToken(req.headers.cookie);if(!token)return fail(res,401,'UNAUTHENTICATED','Sign in required');const row=(await db.query('SELECT '+sessionFields+' FROM sessions s JOIN users u ON s.user_id=u.id JOIN workspaces w ON w.owner_id=u.id WHERE s.token_hash=$1 AND s.expires_at>now()',[digest(token)])).rows[0];if(!row)return fail(res,401,'UNAUTHENTICATED','Session expired');res.locals.user=row;next()}
app.get('/health',async(req,res)=>{await db.query('SELECT 1');res.json({status:'ok'})});
app.post('/api/v1/auth/register',async(req,res)=>{
 const data=parse(z.object({email,password,name:z.string().trim().min(1).max(80),workspaceName:z.string().trim().min(1).max(80)}),req.body,res);if(!data)return;
 const conn=await db.connect();let userId;
 try{await conn.query('BEGIN');const user=(await conn.query('INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3) RETURNING id',[data.email,data.name,hashPassword(data.password)])).rows[0];userId=user.id;await conn.query('INSERT INTO workspaces(name,owner_id) VALUES($1,$2)',[data.workspaceName,userId]);await conn.query('COMMIT')}
 catch(e){await conn.query('ROLLBACK');if(e.code==='23505')return fail(res,409,'EMAIL_EXISTS','An account already exists');throw e}finally{conn.release()}
 await newSession(res,userId);res.status(201).json({user:await userById(userId)});
});
app.post('/api/v1/auth/login',async(req,res)=>{
 const data=parse(z.object({email,password:z.string().min(1).max(128)}),req.body,res);if(!data)return;
 const row=(await db.query('SELECT id,password_hash FROM users WHERE email=$1',[data.email])).rows[0];
 if(!verifyPassword(data.password,row?.password_hash??dummy)||!row)return fail(res,401,'INVALID_CREDENTIALS','Incorrect email or password');
 const old=cookieToken(req.headers.cookie);if(old)await db.query('DELETE FROM sessions WHERE token_hash=$1',[digest(old)]);
 await newSession(res,row.id);res.json({user:await userById(row.id)});
});
app.post('/api/v1/auth/logout',async(req,res)=>{const token=cookieToken(req.headers.cookie);if(token)await db.query('DELETE FROM sessions WHERE token_hash=$1',[digest(token)]);res.clearCookie('rd_session',{httpOnly:true,secure:prod,sameSite:'lax',path:'/'});res.sendStatus(204)});
app.get('/api/v1/auth/session',authenticated,(req,res)=>res.json({user:res.locals.user}));
app.get('/api/v1/dashboard',authenticated,async(req,res)=>{
 const rows=(await db.query('SELECT status,count(*)::int AS count FROM projects WHERE workspace_id=$1 GROUP BY status',[res.locals.user.workspaceId])).rows;
 const counts=Object.fromEntries(rows.map(r=>[r.status,r.count]));res.json({active:(counts.draft??0)+(counts.in_review??0)+(counts.changes_requested??0),inReview:counts.in_review??0,approved:counts.approved??0});
});
app.get('/api/v1/projects',authenticated,async(req,res)=>{
 const q=parse(z.object({search:z.string().max(120).optional(),status:status.optional(),page:z.coerce.number().int().min(1).max(10000).default(1),pageSize:z.coerce.number().int().min(1).max(50).default(10),sort:z.enum(['updated_desc','updated_asc','name_asc']).default('updated_desc')}),req.query,res);if(!q)return;
 const args=[res.locals.user.workspaceId];let where='workspace_id=$1';
 if(q.status){args.push(q.status);where+=' AND status=$'+args.length}
 if(q.search){args.push('%'+q.search.replace(/[\\%_]/g,'\\$&')+'%');where+=' AND (name ILIKE $'+args.length+' OR client_name ILIKE $'+args.length+')'}
 const order={updated_desc:'updated_at DESC,id',updated_asc:'updated_at ASC,id',name_asc:'name ASC,id'}[q.sort];
 const total=(await db.query('SELECT count(*)::int AS total FROM projects WHERE '+where,args)).rows[0].total;
 const queryArgs=[...args,q.pageSize,(q.page-1)*q.pageSize];
 const data=(await db.query('SELECT '+projectFields+' FROM projects WHERE '+where+' ORDER BY '+order+' LIMIT $'+(args.length+1)+' OFFSET $'+(args.length+2),queryArgs)).rows;
 res.json({data,total,page:q.page,pageSize:q.pageSize});
});
app.post('/api/v1/projects',authenticated,async(req,res)=>{
 const data=parse(project,req.body,res);if(!data)return;
 const row=(await db.query('INSERT INTO projects(workspace_id,name,client_name,description,status) VALUES($1,$2,$3,$4,$5) RETURNING '+projectFields,[res.locals.user.workspaceId,data.name,data.clientName,data.description,data.status])).rows[0];res.status(201).json(row);
});
app.get('/api/v1/projects/:id',authenticated,async(req,res)=>{
 const id=parse(uuid,req.params.id,res);if(!id)return;
 const row=(await db.query('SELECT '+projectFields+' FROM projects WHERE id=$1 AND workspace_id=$2',[id,res.locals.user.workspaceId])).rows[0];if(!row)return fail(res,404,'NOT_FOUND','Project not found');res.json(row);
});
app.patch('/api/v1/projects/:id',authenticated,async(req,res)=>{
 const id=parse(uuid,req.params.id,res);if(!id)return;
 const data=parse(updateProject,req.body,res);if(!data)return;
 const map={name:'name',clientName:'client_name',description:'description',status:'status'};
 const entries=Object.entries(data).filter(([k])=>Object.hasOwn(map,k));if(!entries.length)return fail(res,400,'VALIDATION_ERROR','Provide at least one field');
 const args=[id,res.locals.user.workspaceId,...entries.map(([,v])=>v)];const set=entries.map(([k],i)=>map[k]+'=$'+(i+3)).join(',');
 const row=(await db.query('UPDATE projects SET '+set+',updated_at=now() WHERE id=$1 AND workspace_id=$2 RETURNING '+projectFields,args)).rows[0];if(!row)return fail(res,404,'NOT_FOUND','Project not found');res.json(row);
});
app.delete('/api/v1/projects/:id',authenticated,async(req,res)=>{
 const id=parse(uuid,req.params.id,res);if(!id)return;
 const result=await db.query("UPDATE projects SET status='archived',updated_at=now() WHERE id=$1 AND workspace_id=$2",[id,res.locals.user.workspaceId]);if(!result.rowCount)return fail(res,404,'NOT_FOUND','Project not found');res.sendStatus(204);
});
app.use((req,res)=>fail(res,404,'NOT_FOUND','Endpoint not found'));
app.use((err,req,res,next)=>{console.error(err);if(err.status===400)return fail(res,400,'INVALID_JSON','Invalid JSON');if(err.status===413)return fail(res,413,'PAYLOAD_TOO_LARGE','Request too large');fail(res,500,'INTERNAL','Unexpected server error')});
const port=Number(process.env.PORT??4000);app.listen(port,'127.0.0.1',()=>console.log('ReviewDesk API at http://localhost:'+port));
