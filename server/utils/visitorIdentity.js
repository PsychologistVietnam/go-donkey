import {createHash, randomBytes} from "node:crypto" ;


export function hashVisitorId(visitorId) {
    const hash = createHash("sha256") ;
    hash.update(visitorId) ;
    return hash.digest() ;
}


export function createVisitorId()  {
    const bytes = randomBytes(32) ;
    return bytes.toString("hex") ;
}