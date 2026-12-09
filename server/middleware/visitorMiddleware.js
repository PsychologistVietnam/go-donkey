import {createVisitorId , hashVisitorId} from "../utils/visitorIdentity.js"

const COOKIE_NAME = "gd_visitor"


export function identifyVisitor(req , res , next) {
    const cookieHeader = req.headers.cookie ?? "" ;

    const visitorCookie = cookieHeader
          .split(";").map((cookie)=> cookie.trim()).find((cookie)=> cookie.startsWith(`${COOKIE_NAME}=`)) ;


   let visitorId = visitorCookie?.slice(COOKIE_NAME.length +1) ;

   if (!/^[a-f0-9]{64}$/.test(visitorId ?? "")) {
     visitorId = createVisitorId() ;
       res.cookie(COOKIE_NAME, visitorId, {
        httpOnly : true ,
        secure : process.env.NODE_ENV === "production" ,
        sameSite : "lax" ,
         maxAge: 365 * 24 * 60 * 60 * 1000,
         path:"/",
       }) ;
   }


   req.visitorHash = hashVisitorId(visitorId)

   res.set("Cache-Control", "no-store") ;
   next() ;
}