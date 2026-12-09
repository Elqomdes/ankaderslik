import { allowLoginAttempt, createSession, endSession, isAdmin, privateHeaders, validCredentials } from "../../../../lib/admin";
export const dynamic = "force-dynamic";
export async function GET(request:Request) {
  return Response.json({authenticated:await isAdmin(request)}, {headers:privateHeaders});
}
export async function POST(request:Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site" || request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({error:"İstek kabul edilmedi."},{status:403,headers:privateHeaders});
  }
  const body = await request.json().catch(()=>null) as {action?:unknown; username?:unknown; password?:unknown}|null;
  if (body?.action === "logout") {
    return Response.json({authenticated:false},{headers:{...privateHeaders,"Set-Cookie":await endSession(request)}});
  }
  if (!body || typeof body.username!=="string" || typeof body.password!=="string" || !body.password.length || body.username.length>100 || body.password.length>256) {
    return Response.json({error:"Kullanıcı adı ve şifre gereklidir."},{status:400,headers:privateHeaders});
  }
  if (!await allowLoginAttempt(request)) return Response.json({error:"Çok sayıda giriş denemesi yapıldı. 15 dakika sonra tekrar deneyin."},{status:429,headers:privateHeaders});
  if (!await validCredentials(body.username.trim(),body.password)) return Response.json({error:"Kullanıcı adı veya şifre hatalı."},{status:401,headers:privateHeaders});
  return Response.json({authenticated:true},{headers:{...privateHeaders,"Set-Cookie":await createSession()}});
}
