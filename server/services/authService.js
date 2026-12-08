import { findByUsername } from "../models/userModel.js";
import argon2 from "argon2";
import { createAccessToken } from "../utils/jwt.js";
import { createError } from "../utils/createError.js";

export async function login(username, password) {
    const user = await findByUsername(username) ;

    if(!user) {
       throw createError("Invalid username or password", "INVALID_CREDENTIALS");
    }
    if (Number(user.is_active) !== 1) {
       throw createError("Invalid username or password", "INVALID_CREDENTIALS");
    }

    const passwordMatches = await argon2.verify(user.password_hash, password) ;
    if (!passwordMatches) {
       
       throw createError("Invalid username or password", "INVALID_CREDENTIALS");
    }
     const accessToken = await createAccessToken(user.id) ;
    return {
       accessToken,
       user: {
        id:String(user.id) ,
        username:user.username
       }
    } ;
}
