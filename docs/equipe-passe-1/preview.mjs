// Standalone demonstration. No plugin from this script is part of the production config.
import { build, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = file => readFileSync(resolve(root,file), "utf8");
const {VITE_SILLAGE_BOARD_URL} = loadEnv("development",root,"VITE_SILLAGE_BOARD_URL");
const plugin = {
  name:"equipe-apercu-local", enforce:"pre",
  load(id) {
    if (id.endsWith("/src/auth/AuthContext.jsx")) return `
      export function AuthProvider({children}){return children}
      const example={id:"exemple",email:"demo@example.invalid",role:"admin",status:"approved"}
      export function useAuth(){
        return {isTeamMember:true, isConfigured:true, isLoading:false, isApproved:true, role:"admin",
          user:example, profile:example, signOut(){window.location.hash="/";}}
      }`;
    if (id.endsWith("/src/lib/supabaseClient.js")) return "export const isSupabaseConfigured=false, supabase=null";
    if (id.endsWith("/src/admin/adminCloudStorage.js")) return `
      import {data} from "/docs/equipe-passe-1/examples.js";
      export async function fetchAdminCollection(c){return {ok:true,records:data[c]||[]}}
      export async function fetchAdminRecord(c,id){
        if(c==="team_links" && id==="sillage")return {ok:true,record:{url:${JSON.stringify(VITE_SILLAGE_BOARD_URL||"")}}}
        return {ok:true,record:data[c]?.find(x=>x.id===id)}
      }
      export async function saveAdminCollection(c,records){data[c]=records;return {ok:true}}
      export async function saveAdminRecord(c,r){
        const list=data[c]||[];
        data[c]=list.some(x=>x.id===r.id) ? list.map(x=>x.id===r.id?r:x) : [r,...list];
        return {ok:true}
      }
      export async function deleteAdminRecord(c,id){data[c]=data[c].filter(x=>x.id!==id);return {ok:true}}
      export async function uploadAdminSprite(f){
        if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error("Fichier incompatible");
        const url=URL.createObjectURL(f);return {path:url,url}
      }
      export async function uploadBudgetInvoice(f){
        if(f.type!=='application/pdf')throw Error('Document PDF requis');
        return {invoice_path:URL.createObjectURL(f),invoice_name:f.name,invoice_size:f.size,invoice_type:f.type}
      }
      export async function deleteBudgetInvoice(){return {ok:true}}
      export async function createBudgetInvoiceSignedUrl(path){return path}
    `;
    if (id.endsWith("/src/analytics/analytics.js")) return read(id).split("export async function fetchAudienceEvents")[0]+`
      import {events} from "/docs/equipe-passe-1/examples.js";
      export async function fetchAudienceEvents(days,until=Date.now()){
        const first=startOfPeriod(until,days);
        return {events:events.filter(e=>Date.parse(e.occurred_at)>=first&&Date.parse(e.occurred_at)<=until)};
      }
    `;
    if (id.endsWith("/src/admin/useStoredAdminData.js")) return read(id).replaceAll("Synchronisé","En mémoire");
    if (id.endsWith("/src/components/layout/TeamLayout.jsx")) return read(id)
      .replace('t("Déconnexion")','t("Retour au site")')
      .replace("<Outlet context={{sillage}} />",'<Outlet context={{sillage}} /><footer className="preview-only" lang="fr">Démo locale · Données fictives · Modifications en mémoire</footer>');
  }
};
const built = await build({
  root, base:"./",configFile:false,envFile:false,publicDir:false,plugins:[plugin,react()],
  define:{"import.meta.env.VITE_SILLAGE_BOARD_URL":JSON.stringify(VITE_SILLAGE_BOARD_URL||"")},
  build:{write:false,assetsInlineLimit:1000000,rollupOptions:{input:resolve(root,"src/main.jsx")},cssCodeSplit:false,chunkSizeWarningLimit:4000}
});
const style = built.output.find(f=>f.fileName.endsWith(".css")).source;
const code = built.output.find(f=>f.type==="chunk"&&f.isEntry).code.replaceAll("</script","<\\/script");
if(/supabase\.co|VITE_SUPABASE|127\.0\.0\.1|admin_records|api\.cobalithstudio|preview-local-fictive/.test(code))
  throw Error("Unexpected backend in preview");
if(VITE_SILLAGE_BOARD_URL&&!code.includes(VITE_SILLAGE_BOARD_URL))throw Error("Missing Sillage link");
const fonts=["manrope","cormorant-garamond"].map(f=>read("src/components/grappe/LICENSE-"+f+".txt")).join("\n");
const result=`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; img-src data: blob:; frame-src blob:; font-src data:; worker-src blob:; base-uri 'none'; form-action 'none'">
<meta name="description" content="Aperçu de la vitrine et de l’espace équipe avec données simulées">
<title>Cobalith Studio · Équipe</title>
<style>${style}
.office .preview-only{color:var(--muted);font-size:12px;padding:12px var(--side);border-top:1px solid var(--line)}
</style></head><body><div id="root"></div><script type="module">
if(!location.hash) history.replaceState(null,"","#/equipe");
${code}</script></body></html><!--${fonts}-->`;
writeFileSync(resolve(process.argv[2]||"Cobalith-Equipe.html"),result);
console.log("Aperçu local",result.length);
