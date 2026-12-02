import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AI Project OS", description: "Multi-AI Agent Orchestration Platform" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }