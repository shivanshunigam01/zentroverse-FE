import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { uploadToCloudinary } from "../server/cloudinary.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const downloadsDir = path.join(process.env.USERPROFILE || "", "Downloads");
const fileName = fs.readdirSync(downloadsDir).find(
  (f) => f.includes("Corporate_3D") && f.toLowerCase().endsWith(".mp4"),
);
if (!fileName) {
  console.error("Corporate_3D video not found in Downloads");
  process.exit(1);
}

const filePath = path.join(downloadsDir, fileName);
const buf = fs.readFileSync(filePath);
const dataUri = `data:video/mp4;base64,${buf.toString("base64")}`;

const folder = process.env.CLOUDINARY_UPLOAD_FOLDER || "zentroverse";
const result = await uploadToCloudinary({
  file: dataUri,
  folder,
  resourceType: "video",
});

const out = {
  url: result.url,
  publicId: result.publicId,
};
console.log(JSON.stringify(out, null, 2));