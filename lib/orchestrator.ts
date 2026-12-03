import { selectAgents } from "@/lib/agents";
import { ask } from "@/lib/providers";
import type { AgentOutput,Provider } from "@/types/agents";
export async function orchestrate(project:{name:string;objective:string;constraints?:string[]},task:string){
const selected=selectAgents(task);const specialists=selected.filter(a=>!["planner","critic","synthesizer"].includes(a.id));
const base=JSON.stringify({project,task,constraints:project.constraints||[],instruction:"Be precise. Clearly label assumptions and uncertainty."});
const planAgent=selected.find(a=>a.id==="planner")!;const planStart=Date.now();const planCall=await ask(planAgent.provider,planAgent.system,base);const plan:AgentOutput={agentId:planAgent.id,role:planAgent.role,...planCall,latencyMs:Date.now()-planStart};
const results:AgentOutput[]=await Promise.all(specialists.map(async a=>{const start=Date.now();const r=await ask(a.provider,a.system,base);return {agentId:a.id,role:a.role,...r,latencyMs:Date.now()-start};}));
const criticAgent=selected.find(a=>a.id==="critic")!;const criticStart=Date.now();const c=await ask(criticAgent.provider,criticAgent.system,JSON.stringify({task,plan:plan.output,specialists:results}));const critique:AgentOutput={agentId:criticAgent.id,role:criticAgent.role,...c,latencyMs:Date.now()-criticStart};
const lead=selected.find(a=>a.id==="synthesizer")!;const finalStart=Date.now();const f=await ask(lead.provider,lead.system,JSON.stringify({project,task,plan:plan.output,specialists:results,critique:critique.output}));const final:AgentOutput={agentId:lead.id,role:lead.role,...f,latencyMs:Date.now()-finalStart};
return {version:"1.1",projectId:undefined as string|undefined,plan,specialists:results,critique,final,execution:{mode:"parallel-specialists-then-critique-and-synthesis",specialistCount:results.length,providersUsed:[plan,...results,critique,final].map(x=>x.provider)}};
}
