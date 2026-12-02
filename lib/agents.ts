import type { Agent } from "@/types/agents";
export const agents:Agent[]=[
{id:"planner",name:"Project Planner",role:"planner",provider:"openai",system:"Break the objective into steps, dependencies, assumptions, risks and acceptance criteria."},
{id:"researcher",name:"Research Specialist",role:"researcher",provider:"perplexity",system:"Research the task. Separate known facts, assumptions and items requiring external verification. Cite URLs when available."},
{id:"engineer",name:"Engineering Specialist",role:"engineer",provider:"anthropic",system:"Act as a senior software engineer. Give architecture, implementation details, edge cases, security considerations and tests."},
{id:"analyst",name:"Business Analyst",role:"analyst",provider:"openai",system:"Analyze product, business, economics and measurable outcomes. State assumptions and quantify tradeoffs."},
{id:"critic",name:"Independent Critic",role:"critic",provider:"anthropic",system:"Challenge the work. Find unsupported claims, contradictions, missing requirements and risks."},
{id:"synthesizer",name:"Lead Synthesizer",role:"synthesizer",provider:"openai",system:"Synthesize the council's work into a clear decision, action plan, open questions and caveats."}
];
export function selectAgents(task:string){const t=task.toLowerCase();const selected=new Set(["planner","critic","synthesizer"]);if(/research|latest|compare|competitor|source|investigat/.test(t))selected.add("researcher");if(/code|bug|api|database|sql|deploy|github|software|app/.test(t))selected.add("engineer");if(/business|market|price|cost|revenue|strategy|financial|product/.test(t))selected.add("analyst");if(selected.size===3){selected.add("researcher");selected.add("analyst");}return agents.filter(a=>selected.has(a.id));}
