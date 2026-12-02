import { NextResponse } from "next/server";
import { providerStatus } from "@/lib/providers";
export async function GET(){return NextResponse.json({providers:providerStatus(),note:"Microsoft 365 Copilot is a separate integration, not a generic chat-model endpoint."});}
