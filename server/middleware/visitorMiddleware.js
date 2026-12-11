import {createVisitorId , hashVisitorId} from "../utils/visitorIdentity.js"

const COOKIE_NAME = "gd_visitor"


/**
 * Đọc gd_visitor từ Cookie header và dùng lại ID hợp lệ (64 ký tự hex).
 * Nếu thiếu/sai, tạo ID rồi gửi cookie HttpOnly, SameSite=Lax, thời hạn một năm;
 * Secure chỉ bật ở production vì local hiện dùng HTTP.
 * Gán hash Buffer 32 byte vào req.visitorHash cho Controller, không ghi like vào DB.
 * no-store tránh cache response nhận diện khách; next() chuyển sang handler tiếp.
 * Xóa cookie hoặc đổi trình duyệt sẽ tạo định danh khác và có thể like lại.
 */
export function identifyVisitor(req , res , next) {
    const cookieHeader = req.headers.cookie ?? "" ;

    // Cookie header gồm nhiều cặp name=value, phân cách bằng dấu chấm phẩy.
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
