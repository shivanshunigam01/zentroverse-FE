import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workspaceRoot = path.resolve(root, "..");
const frontendSrc = path.join(root, "src", "peopleflow");
const dest = path.join(root, "src", "peopleflow");
const backendSrc = path.join(workspaceRoot, "backend-aisensy", "hr", "src");
const backendDest = path.join(workspaceRoot, "backend-aisensy", "hr", "src");

const COPY_DIRS = [
  "components",
  "constants",
  "features",
  "hooks",
  "lib",
  "providers",
  "services",
  "store",
  "types",
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

function transform(content, rel) {
  let next = content.replace(/^["']use client["'];?\r?\n/gm, "");
  next = next.replace(/from ["']@\//g, 'from "@hr/');
  next = next.replace(/import\(["']@\//g, 'import("@hr/');
  next = next.replace(/import ["']@\//g, 'import "@hr/');
  next = next.replace(/z\.email\(/g, "z.string().email(");
  next = next.replace(/process\.env\.NEXT_PUBLIC_API_URL/g, "import.meta.env.VITE_HR_API_URL");
  next = next.replace(/process\.env\.NEXT_PUBLIC_APP_URL/g, "import.meta.env.VITE_HR_APP_URL");
  next = next.replace(/process\.env\.NEXT_PUBLIC_ALLOW_REGISTER/g, "import.meta.env.VITE_HR_ALLOW_REGISTER");

  const normalized = rel.split(path.sep).join("/");
  if (normalized === "constants/paths.ts") {
    next = next.replace(/:\s*"(\/[^"]*)"/g, (match, value) => {
      if (value.startsWith("/hr") || value.startsWith("//")) return match;
      return match.replace(value, `/hr${value}`);
    });
  }

  if (normalized === "services/http.ts") {
    next = next.replace(
      /const API_BASE_URL =[\s\S]*?\n/,
      'const API_BASE_URL = import.meta.env.VITE_HR_API_URL || "/api/v1";\n',
    );
  }

  if (normalized === "constants/app.ts") {
    next = next.replace(
      `const value = import.meta.env.VITE_HR_APP_URL?.trim() || "http://localhost:3000"`,
      `const value = (import.meta.env.VITE_HR_APP_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:8080")).trim() || "http://localhost:8080"`,
    );
  }

  if (normalized === "lib/safe-redirect.ts") {
    next = next.replace('fallback = "/dashboard"', 'fallback = "/hr/dashboard"');
  }

  if (normalized === "lib/navigation.ts") {
    next = next.replace(
      "return pathname === paths.dashboard || pathname === \"/\"",
      'return pathname === paths.dashboard || pathname === "/hr" || pathname === "/"',
    );
  }

  if (normalized === "providers/theme-provider.tsx") {
    next = next.replace(
      `attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange`,
      `attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="peopleflow-theme"
      disableTransitionOnChange`,
    );
  }

  return next;
}

function copyFrontend() {
  fs.mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const dir of COPY_DIRS) {
    const from = path.join(frontendSrc, dir);
    const files = walk(from);
    for (const file of files) {
      const rel = path.relative(frontendSrc, file);
      const out = path.join(dest, rel);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const raw = fs.readFileSync(file, "utf8");
      fs.writeFileSync(out, transform(raw, rel));
      count += 1;
    }
  }

  const designSrc = path.join(frontendSrc, "app", "(app)", "design-system", "page.tsx");
  if (fs.existsSync(designSrc)) {
    const out = path.join(dest, "pages", "DesignSystemPage.tsx");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, transform(fs.readFileSync(designSrc, "utf8"), "pages/DesignSystemPage.tsx"));
    count += 1;
  }

  console.log(`Copied ${count} frontend files to src/peopleflow`);
}

function shouldCopyBackend(srcPath) {
  const relative = path.relative(backendSrc, srcPath);
  const parts = relative.split(path.sep);
  if (parts.some((part) => ["node_modules", "dist", ".git", "coverage"].includes(part))) return false;
  if (path.basename(srcPath) === ".env") return false;
  return true;
}

function copyBackend() {
  fs.cpSync(backendSrc, backendDest, {
    recursive: true,
    filter: (srcPath) => shouldCopyBackend(srcPath),
  });

  const example = path.join(backendDest, ".env.example");
  const localEnv = path.join(backendDest, ".env");
  if (fs.existsSync(example) && !fs.existsSync(localEnv)) {
    let env = fs.readFileSync(example, "utf8");
    env = env.replace(/APP_URL=.*/g, "APP_URL=http://localhost:8080");
    env = env.replace(/CORS_ORIGIN=.*/g, "CORS_ORIGIN=http://localhost:8080");
    fs.writeFileSync(localEnv, env);
  }

  console.log("Copied PeopleFlow API to backend-aisensy/hr");
}

if (!fs.existsSync(frontendSrc)) {
  throw new Error(`PeopleFlow UI not found at ${frontendSrc}`);
}

if (path.resolve(frontendSrc) !== path.resolve(dest)) {
  copyFrontend();
} else {
  console.log("PeopleFlow UI is canonical at src/peopleflow (no copy).");
}

if (path.resolve(backendSrc) !== path.resolve(backendDest)) {
  copyBackend();
} else {
  console.log("PeopleFlow API is canonical at ../backend-aisensy/hr (no copy).");
}
