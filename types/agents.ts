export type Provider = "openai" | "anthropic" | "gemini" | "perplexity" | "xai" | "microsoft";
export type AgentRole = "planner" | "researcher" | "engineer" | "analyst" | "critic" | "synthesizer";
export type Agent = { id:string; name:string; role:AgentRole; provider:Provider; system:string };
export type AgentOutput = { agentId:string; role:AgentRole; provider:Provider; model:string; output:string; latencyMs:number };
