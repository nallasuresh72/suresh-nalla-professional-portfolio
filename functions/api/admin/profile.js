const API = 'https://api.github.com';
function config(env) {
  const required = ['GITHUB_TOKEN', 'GITHUB_OWNER', 'GITHUB_REPO', 'GITHUB_BRANCH'];
  const missing = required.filter(k => !env[k]);
  if (missing.length) throw new Error(`Missing Pages environment variables: ${missing.join(', ')}`);
  return { token: env.GITHUB_TOKEN, owner: env.GITHUB_OWNER, repo: env.GITHUB_REPO,
    branch: env.GITHUB_BRANCH, path: env.PROFILE_FILE_PATH || 'site-data.json' };
}
async function github(path, cfg, init={}) {
  const res = await fetch(`${API}/repos/${cfg.owner}/${cfg.repo}/contents/${path}`, {
    ...init, headers: { 'Accept':'application/vnd.github+json', 'Authorization':`Bearer ${cfg.token}`,
      'X-GitHub-Api-Version':'2022-11-28', 'Content-Type':'application/json', ...(init.headers||{}) }
  });
  const body = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(body.message || `GitHub API error ${res.status}`);
  return body;
}
function json(data, status=200) { return new Response(JSON.stringify(data), { status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'} }); }
export async function onRequestGet({ env }) {
  try {
    const c=config(env); const file=await github(`${c.path}?ref=${encodeURIComponent(c.branch)}`,c);
    const raw=atob(file.content.replace(/\n/g,''));
    const bytes=Uint8Array.from(raw, ch=>ch.charCodeAt(0));
    const data=JSON.parse(new TextDecoder().decode(bytes));
    return json({ data, sha:file.sha, path:c.path, branch:c.branch });
  } catch(e) { return json({ error:e.message }, 500); }
}
export async function onRequestPut({ request, env }) {
  try {
    const c=config(env); const payload=await request.json();
    if (!payload || typeof payload.data !== 'object' || Array.isArray(payload.data)) return json({error:'Expected a profile data object.'},400);
    const current=await github(`${c.path}?ref=${encodeURIComponent(c.branch)}`,c);
    const content=JSON.stringify(payload.data,null,2)+'\n';
    const bytes=new TextEncoder().encode(content); let binary=''; for (const b of bytes) binary+=String.fromCharCode(b);
    const encoded=btoa(binary);
    const saved=await github(c.path,c,{method:'PUT',body:JSON.stringify({message:'Update portfolio profile and resume data',content:encoded,sha:current.sha,branch:c.branch})});
    return json({ok:true,commit:saved.commit?.sha||null,message:'Saved to GitHub. Cloudflare Pages will deploy the update automatically.'});
  } catch(e) { return json({error:e.message},500); }
}
