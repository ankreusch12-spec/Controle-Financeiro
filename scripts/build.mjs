// Monta a versão instalável em dist/ a partir de minhas-dividas/index.html.
// A Vercel roda este arquivo em cada Deploy. As chaves vêm das variáveis de
// ambiente SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY: nunca ficam no repositório.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";

const falha = (msg) => { console.error("\n✖ " + msg + "\n"); process.exit(1); };

const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const key = (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "").trim();

if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))
  falha("SUPABASE_URL ausente ou estranha. Deve ser algo como https://abcdefgh.supabase.co");
if (!key) falha("SUPABASE_PUBLISHABLE_KEY ausente.");
if (key.startsWith("sb_secret_")) falha("Essa é a chave SECRETA. Use a chave publishable (sb_publishable_...).");
if (key.startsWith("eyJ")) {
  try {
    const role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
    if (role !== "anon") falha("Essa chave não é a pública (anon). Nunca use a service_role aqui.");
  } catch { falha("Chave inválida."); }
} else if (!key.startsWith("sb_publishable_")) falha("Chave inválida. Use a chave publishable (sb_publishable_...).");

let html = readFileSync("minhas-dividas/index.html", "utf8");

const versao = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const config = `window.APP_CONFIG=${JSON.stringify({ url, key, versao }).replace(/</g, "\\u003c")};`;
const hashes = [config, ...[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])]
  .map((src) => `'sha256-${createHash("sha256").update(src).digest("base64")}'`);

const csp = [
  "default-src 'self'",
  `script-src ${hashes.join(" ")}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${url}`,
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
].join("; ");

const head = `
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#5E0B15">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/icone-a-32.png">
<link rel="apple-touch-icon" href="/icone-a-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Financeiro">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<script>${config}</script>
</head>`;
if (html.split("</head>").length !== 2) falha("index.html precisa ter exatamente um </head>.");
html = html.replace("</head>", head);

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
writeFileSync("dist/index.html", html);
writeFileSync("dist/versao.txt", versao);
// Política de privacidade: o e-mail de contato (opcional) vem da variável CONTATO_EMAIL.
const contato = (process.env.CONTATO_EMAIL || "").trim();
if (contato && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(contato)) falha("CONTATO_EMAIL inválido.");
writeFileSync("dist/privacidade.html", readFileSync("pwa/privacidade.html", "utf8").replace("<!--CONTATO-->",
  contato ? `<p>Dúvidas ou pedidos sobre os seus dados: <a href="mailto:${contato}">${contato}</a>.</p>` : ""));
for (const f of ["manifest.webmanifest", "icone-a-192.png", "icone-a-512.png", "icone-a-180.png", "icone-a-32.png", "favicon.ico"])
  copyFileSync("pwa/" + f, "dist/" + f);
// Os e-mails do Supabase usam /apple-touch-icon.png: mantém esse endereço com o ícone novo.
copyFileSync("pwa/icone-a-180.png", "dist/apple-touch-icon.png");
console.log("✔ dist/ pronto");
