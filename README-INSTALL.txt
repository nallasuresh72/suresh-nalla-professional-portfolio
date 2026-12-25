SURESH NALLA PORTFOLIO — ADMIN DASHBOARD INTEGRATION

WHAT THIS ADDS
- /admin: private profile and resume editor.
- /api/admin/profile: Cloudflare Pages Function that reads/writes site-data.json through GitHub Contents API.
- site-data.json: single central source for public profile, metrics, skills, certifications, experience and education.
- site-data.js: compatibility loader; homepage and resume wait for the JSON data.
- index.html and resume.html: updated to load the shared JSON data. The existing resume section order and visual layout are preserved.

INSTALLATION IN YOUR EXISTING REPOSITORY
1. Back up the current production repository.
2. Merge the contents of this package into the repository root. Replace index.html, resume.html and site-data.js; add site-data.json, admin/index.html and functions/api/admin/profile.js. Keep all unrelated blog, query, styles, assets, sitemap, robots and workflow files.
3. In Cloudflare Pages > your project > Settings > Environment variables, add these for Production (and Preview only if needed):
   GITHUB_TOKEN = fine-grained GitHub token with Contents: Read and write for this one repository
   GITHUB_OWNER = your GitHub username or organization
   GITHUB_REPO = exact private repository name
   GITHUB_BRANCH = production branch name (e.g. main)
   PROFILE_FILE_PATH = site-data.json (optional; this is the default)
   Redeploy after adding the variables. Never put the token in HTML or JavaScript.
4. In Cloudflare Zero Trust > Access > Applications, create a Self-hosted application for /admin* and /api/admin/*. Allow only your own email/account. Protect BOTH paths. Do not rely on an unlisted admin URL as security.
5. Confirm Cloudflare Pages is connected to the same GitHub repository and production branch, and that production branch auto-deployments are enabled.
6. Open https://YOUR-DOMAIN/admin/ while signed in through Cloudflare Access. Update a test value, save, verify a commit appears in GitHub, wait for Pages deployment, then verify homepage and resume.

SECURITY
- GitHub token is used only by the Pages Function and must be stored as a Cloudflare secret/environment variable.
- Protect both /admin* and /api/admin/* with Cloudflare Access.
- Use a fine-grained token scoped to only this repository and Contents read/write.
- Keep the repository private. Rotate/revoke the token if exposed.
- The function writes only the configured profile data file.

NOTES
- This is an integration overlay, not a deployment. It cannot change your live GitHub repository or Cloudflare project from this package.
- The admin form provides quick fields for stats/profile/summary and structured JSON editors for experience, skills, certifications and education.
- Experience on the homepage continues to calculate from dates.careerStart automatically.
- The package preserves the existing homepage styling and the approved resume section order.
