import { createClient } from "@supabase/supabase-js";
export function supabaseForToken(token:string){
 const url=process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key) throw new Error("Supabase environment is not configured");
 return createClient(url,key,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false,autoRefreshToken:false}});
}
export function bearer(req:Request){const value=req.headers.get("authorization")||"";return value.startsWith("Bearer ")?value.slice(7):"";}
