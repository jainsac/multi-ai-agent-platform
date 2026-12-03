import { NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";
import { Document, Packer, Paragraph, HeadingLevel } from "docx";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
export const runtime="nodejs";
export const maxDuration=60;
type Input={format:"pptx"|"docx"|"xlsx"|"pdf";title?:string;content:string;projectName?:string};
function safeName(s:string){return (s||"project-artifact").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"project-artifact";}
export async function POST(req:Request){
 try{
  const body=(await req.json()) as Input;
  if(!body||!["pptx","docx","xlsx","pdf"].includes(body.format)||!String(body.content||"").trim())return NextResponse.json({error:"Provide format (pptx, docx, xlsx or pdf) and non-empty content."},{status:400});
  const title=String(body.title||"Project Output").slice(0,160), content=String(body.content).slice(0,100000), file=safeName(title)+"."+body.format;
  let data:Buffer, type:string;
  if(body.format==="pptx"){
   const pptx=new PptxGenJS();pptx.layout="LAYOUT_WIDE";pptx.author="AI Project OS";pptx.subject=String(body.projectName||"");pptx.title=title;
   const lines=content.split(/\r?\n/).filter(Boolean);const chunks:string[][]=[];for(let i=0;i<lines.length;i+=7)chunks.push(lines.slice(i,i+7));if(!chunks.length)chunks.push([content]);
   chunks.forEach((chunk,i)=>{const slide=pptx.addSlide();slide.addText(i===0?title:title+" (continued)",{x:.6,y:.35,w:12,h:.55,fontSize:25,bold:true,color:"17243A"});slide.addText(chunk.join("\n"),{x:.8,y:1.25,w:11.4,h:5.3,fontSize:17,breakLine:false,bullet:false,paraSpaceAfterPt:12,fit:"shrink",color:"26364D",valign:"top"});slide.addText(String(i+1),{x:12.2,y:7.05,w:.4,h:.2,fontSize:9,color:"78869A"});});
   data=Buffer.from(await pptx.write({outputType:"nodebuffer"}) as ArrayBuffer);type="application/vnd.openxmlformats-officedocument.presentationml.presentation";
  }else if(body.format==="docx"){
   const paragraphs=content.split(/\r?\n/).map((line,i)=>new Paragraph({text:line||" ",heading:i===0?HeadingLevel.HEADING_1:undefined,spacing:{after:180}}));
   const doc=new Document({sections:[{properties:{},children:[new Paragraph({text:title,heading:HeadingLevel.TITLE}),...paragraphs]}]});
   data=await Packer.toBuffer(doc);type="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }else if(body.format==="xlsx"){
   const workbook=new ExcelJS.Workbook();workbook.creator="AI Project OS";const sheet=workbook.addWorksheet("Output");sheet.columns=[{header:"Section",key:"section",width:24},{header:"Content",key:"content",width:100}];sheet.getRow(1).font={bold:true};content.split(/\r?\n/).forEach((line,i)=>sheet.addRow({section:"Line "+(i+1),content:line}));sheet.views=[{state:"frozen",ySplit:1}];data=Buffer.from(await workbook.xlsx.writeBuffer());type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  }else{
   const chunks:Buffer[]=[];const pdf=new PDFDocument({margin:54,info:{Title:title,Author:"AI Project OS"}});const done=new Promise<Buffer>((resolve,reject)=>{pdf.on("data",(c:Buffer)=>chunks.push(c));pdf.on("end",()=>resolve(Buffer.concat(chunks)));pdf.on("error",reject);});pdf.fontSize(22).fillColor("#17243A").text(title);pdf.moveDown();pdf.fontSize(11).fillColor("#26364D").text(content,{lineGap:5});pdf.end();data=await done;type="application/pdf";
  }
  return new Response(new Uint8Array(data),{status:200,headers:{"Content-Type":type,"Content-Disposition":'attachment; filename="'+file+'"',"Cache-Control":"no-store"}});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Artifact generation failed"},{status:500});}
}
