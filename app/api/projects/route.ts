import { NextResponse } from "next/server";
import { bearer,supabaseForToken } from "@/lib/supabase-server";
export async function GET(req:Request){
 try{const token=bearer(req);if(!token)return NextResponse.json({error:"Sign in required"},{status:401});const db=supabaseForToken(token);const {data:{user},error:authError}=await db.auth.getUser();if(authError||!user)return NextResponse.json({error:"Session expired. Please sign in again."},{status:401});const {data,error}=await db.from("projects").select("id,name,objective,status,created_at,updated_at").order("updated_at",{ascending:false}).limit(50);if(error)throw error;return NextResponse.json({projects:data||[]});}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to load projects"},{status:500});}
}
export async function POST(req:Request){
 try{const token=bearer(req);if(!token)return NextResponse.json({error:"Sign in required"},{status:401});const db=supabaseForToken(token);const {data:{user},error:authError}=await db.auth.getUser();if(authError||!user)return NextResponse.json({error:"Session expired. Please sign in again."},{status:401});const body=await req.json();const name=String(body.name||"Untitled project").trim().slice(0,120);const objective=String(body.objective||"").slice(0,10000);if(!name)return NextResponse.json({error:"Project name is required"},{status:400});const {data,error}=await db.from("projects").insert({owner_id:user.id,name,objective,status:"active"}).select("id,name,objective,status,created_at,updated_at").single();if(error)throw error;return NextResponse.json({project:data},{status:201});}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to create project"},{status:500});}
}
