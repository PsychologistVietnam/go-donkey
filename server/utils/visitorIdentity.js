import {createHash, randomBytes} from "node:crypto" ;


/**
 * Chuyển ID khách trong cookie thành SHA-256 để lưu trong visitor_hash BINARY(32).
 * Cùng ID cho cùng hash. digest() trả Buffer 32 byte; digest("hex") sẽ trả string.
 * Đây là nhận diện trình duyệt, không phải đăng nhập hay xác minh một người thật.
 */
export function hashVisitorId(visitorId) {
    const hash = createHash("sha256") ;
    hash.update(visitorId) ;
    return hash.digest() ;
}


/**
 * Tạo 32 byte ngẫu nhiên rồi chuyển thành chuỗi hex 64 ký tự để lưu trong cookie.
 * Chỉ gọi khi cookie thiếu hoặc sai định dạng; không tạo lại ID cho mọi request.
 */
export function createVisitorId()  {
    const bytes = randomBytes(32) ;
    return bytes.toString("hex") ;
}
