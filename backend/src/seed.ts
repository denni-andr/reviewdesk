import { db } from './db.ts';
import { hashPassword } from './security.ts';
if(process.env.NODE_ENV==='production')throw new Error('Demo seed disabled in production');
const client=await db.connect();
try{
 await client.query('BEGIN');
 const user=(await client.query("INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO UPDATE SET name=excluded.name RETURNING id",['demo@reviewdesk.local','Demo Designer',hashPassword('ReviewDeskDemo2026!')])).rows[0];
 const ws=(await client.query("INSERT INTO workspaces(name,owner_id) VALUES($1,$2) ON CONFLICT(owner_id) DO UPDATE SET name=excluded.name RETURNING id",['Studio North',user.id])).rows[0];
 const rows=[['Summer campaign','Studio North','in_review'],['Brand identity v2','Fern & Co.','changes_requested'],['Website refresh','Fieldwork','draft'],['Product launch assets','Mora','approved'],['Social media templates','Fern & Co.','in_review'],['Packaging exploration','Mora','approved'],['Editorial calendar','Fieldwork','draft'],['Winter launch','Mora','in_review']];
 for(const [name,customer,status] of rows)await client.query('INSERT INTO projects(workspace_id,name,client_name,status) SELECT $1,$2,$3,$4 WHERE NOT EXISTS(SELECT 1 FROM projects WHERE workspace_id=$1 AND name=$2)',[ws.id,name,customer,status]);
 await client.query('COMMIT');console.log('Demo workspace ready: demo@reviewdesk.local / ReviewDeskDemo2026!');
}catch(e){await client.query('ROLLBACK');throw e}finally{client.release();await db.end()}
