import { NextResponse } from "next/server";
import { orchestrate } from "@/lib/orchestrator";
import { bearer,supabaseForToken } from "@/lib/supabase-server";
export const maxDuration=300;
export async function POST(req:Request){
 try{
  const body=await req.json();const name=String(body.project?.name||"Untitled Project");const objective=String(body.project?.objective||"");const task=String(body.task||"").trim();
  if(!task)return NextResponse.json({error:"task is required"},{status:400});
  const result=await orchestrate({name,objective,constraints:Array.isArray(body.project?.constraints)?body.project.constraints:[]},task);
  const token=bearer(req);
  if(token){const db=supabaseForToken(token);const {data:{user},error:authError}=await db.auth.getUser();if(!authError&&user){
   let projectId=String(body.projectId||"");
   if(projectId){const {data:owned}=await db.from("projects").select("id").eq("id",projectId).maybeSingle();if(!owned)projectId="";}
   if(!projectId){const {data:created,error}=await db.from("projects").insert({owner_id:user.id,name,objective,status:"active"}).select("id").single();if(error)throw error;projectId=created.id;}
   const outputs=[result.plan,...result.specialists,result.critique,result.final];
   const rows=outputs.map(item=>({project_id:projectId,agent_id:item.agentId,role:item.role,provider:item.provider,model:item.model,input:{task},output:item.output,status:"completed",latency_ms:item.latencyMs}));
   const {error:saveError}=await db.from("agent_runs").insert(rows);if(saveError)throw saveError;result.projectId=projectId;
  }}
  return NextResponse.json(result);
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Agent council failed"},{status:500});}
}
