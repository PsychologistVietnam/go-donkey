
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import db from "./config.js";
import authRouter from "./routes/auth.routes.js";
import postRouter from "./routes/postRoutes.js";
import inquiryRouter from "./routes/inquiry.routes.js";
import donationRouter from "./routes/donation.routes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import { log, warn, error as logError } from "./utils/logger.js";


const app = express();
const PORT = process.env.PORT || 3000;

const isProduction = process.env.NODE_ENV === "production";

// Set the hop count only when all ingress paths are known and use trusted proxies.
const proxyHopsSetting = process.env.TRUST_PROXY_HOPS;
if (proxyHopsSetting !== undefined) {
  const proxyHops = Number(proxyHopsSetting);
  if (/^[1-9]\d*$/.test(proxyHopsSetting) && Number.isSafeInteger(proxyHops)) {
    app.set("trust proxy", proxyHops);
  } else {
    warn("Invalid TRUST_PROXY_HOPS. Express will use its default proxy setting.");
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);




const clientDist = path.resolve(
  __dirname,
  "../client/dist"
)







app.use((req, res, next)=> {
    const requestPath = req.path;

    res.on("finish",()=> {
      const message = `[HTTP] ${req.method} ${requestPath} → ${res.statusCode}`;

      if (res.statusCode >= 500) {
        logError(message);
      }else if (res.statusCode >= 400) {
        warn(message);
      } else {
        log(message);
        
      }
    })
    next() 
}) ;






app.use(express.json({ limit: "16kb" }));



app.use("/auth", authRouter) ;

// Kiểm tra server
app.get("/api/health", (req, res) => {
  res.json({
    success: true
  });
});



app.use("/posts", postRouter) ;
app.use("/inquiries", inquiryRouter);
app.use("/donations", donationRouter);



// API 404
app.use(["/auth", "/tracking", "/api", "/posts", "/inquiries", "/donations"], (req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found"
  });
});


 if (isProduction) {
// Vite fingerprints build assets, so each new version gets a new URL.
app.use("/assets", express.static(path.join(clientDist, "assets"), {
  maxAge: "1y",
  immutable: true,
}));

 // React static files
app.use(express.static(clientDist));

// React fallback
app.get("/{*path}", (req, res, next) => {
  res.sendFile(path.join(clientDist, "index.html"), (err) => {
    if (err) next(err);
  });
});
}



app.use(errorHandler) ;


app.listen(PORT, "0.0.0.0", () => {
  log(`Go Donkey running at http://localhost:${PORT}`);
});

db.getConnection()
  .then((connection) => {
    connection.release();
    log("MySQL connected successfully.");
  })
  .catch((error) => {
    logError("MySQL connection failed:", error);
  });
