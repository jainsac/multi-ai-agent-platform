import { NextResponse } from "next/server";
import { orchestrate } from "@/lib/orchestrator";
export const maxDuration=300;
export async function POST(req:Request){
 try{
  const body=await req.json();
  const name=String(body.project?.name||"Untitled Project");
  const objective=String(body.project?.objective||"");
  const task=String(body.task||"").trim();
  if(!task)return NextResponse.json({error:"task is required"},{status:400});
  const result=await orchestrate({name,objective,constraints:Array.isArray(body.project?.constraints)?body.project.constraints:[]},task);
  return NextResponse.json(result);
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Agent council failed"} ,{status:500});}
}
