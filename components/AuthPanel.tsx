"use client";
import {useEffect,useState} from "react";
import {getSupabaseBrowser,type AuthSession} from "@/lib/supabase-browser";
export default function AuthPanel({onSession}:{onSession:(session:AuthSession|null)=>void}){
 const [email,setEmail]=useState("");const [session,setSession]=useState<AuthSession|null>(null);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{let alive=true;const supabase=getSupabaseBrowser();supabase.auth.getSession().then(({data})=>{if(alive){setSession(data.session);onSession(data.session);}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);onSession(next);});return()=>{alive=false;subscription.unsubscribe();};},[onSession]);
 async function sendLink(){setBusy(true);setMessage("");try{const {error}=await getSupabaseBrowser().auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin}});if(error)throw error;setMessage("Sign-in link sent. Check your inbox and open it on this device.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to send sign-in link");}finally{setBusy(false);}}
 async function signOut(){await getSupabaseBrowser().auth.signOut();setMessage("Signed out.");}
 return <section className="panel"><h2>Account & cloud projects</h2>{session?<><p className="muted">Signed in as {session.user.email||"authenticated user"}. Your projects and agent runs can now be saved to your private Supabase workspace.</p><button className="secondary" onClick={signOut}>Sign out</button></>:<><p className="muted">Sign in by email link to save projects and consultation history securely.</p><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button onClick={sendLink} disabled={busy||!email.includes("@")}>{busy?"Sending…":"Send secure sign-in link"}</button></>}{message&&<p className="muted">{message}</p>}</section>;
}
