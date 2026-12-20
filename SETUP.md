# Your website, the Quarto version, and the admin dashboard

This guide is written for people who have never used code tools. Everything below is done in a web browser. Nothing is installed on any computer.

## What changed, and what did not

**Nothing visible changed.** I rebuilt the site with Quarto and then compared the old and new pages in a test browser: all 43,560 characters of text, every link, every image (by file contents) and the full page structure came out identical. All 50 on-page links work, search works, and the page changes correctly when you click through the menu.

How the pieces are organised now:

| File or folder | What it holds |
|---|---|
| `index.qmd`, `_quarto.yml` | The Quarto page and project settings. Quarto builds the site from these |
| `assets/site.css` | The site's look (the original styles, unchanged) |
| `assets/js/` | The site's code (the original code, split into files) |
| `data/site.json` | Profile, research, projects, scholars, staff, teaching and the other text that is not edited from the dashboard yet |
| `content/*.json` | What the dashboard edits: publications, news, gallery, announcements, collaborators, contact |
| `assets/img/` | Portraits and logos (the same pictures that were hidden inside the old page) |
| `assets/uploads/` | Gallery photos and PDFs uploaded through the dashboard |
| `admin/` | The dashboard (Sveltia CMS 5.6.1, stored in the repo, not loaded from the internet) |
| `.github/` | The automatic checker and publisher |

**Honest scope note.** The site is one long page with a menu that jumps between sections, not separate pages. Splitting it into separate pages would change the web addresses and menu behaviour and could not be proven identical, so I kept it as one Quarto page. The dashboard edits the six content files listed above. Profile, scholars, teaching and similar text now sit in `data/site.json`; they can be added to the dashboard later.

## About the login details you sent

I did **not** put the username or password anywhere in the files, and I recommend you stop using that password. Reasons:
- The dashboard has no username and password of its own. It signs in through **GitHub**, so the only credentials are your GitHub account's. Anything typed into a page like this would be visible to every visitor.
- A password shared in a chat should be treated as exposed. Please change your GitHub password now (GitHub > Settings > Password and authentication), and turn on two-step sign-in with a passkey or authenticator app.
- Your GitHub username in the repository link is `drsushilkumar76`, which is what I used everywhere. If the username you gave (`drshushilkumar`) is a different account, tell me.

## Step-by-step setup (about 45 minutes, all in the browser)

### Step 1. Upload the files to your repository
1. Open https://github.com/drsushilkumar76/drsushilkumar76.github.io and sign in.
2. Unzip `quarto-site-repo.zip` on your computer.
3. Click **Add file > Upload files**, drag in **all the unzipped files and folders** (including the `.github` folder; if your computer hides folders starting with a dot, turn on "show hidden files"). Choose **Commit directly to the main branch** and click **Commit changes**.
   *Note: your old `index.html` (if any) must be deleted: open it on GitHub, click the bin icon, commit. Quarto now creates the page.*

### Step 2. Turn on publishing
1. In the repository, click **Settings > Pages**.
2. Under **Build and deployment > Source**, choose **GitHub Actions**.
3. Click the **Actions** tab. You will see "validate-and-publish" running. When all three steps show a green tick (about 2 minutes), open https://drsushilkumar76.github.io/ to see your site.
   If a step shows a red cross, click it, copy the message and send it to me.

### Step 3. Create the sign-in app (the GitHub App)
1. Go to https://github.com/settings/apps/new (signed in as the repository owner).
2. Fill in: **GitHub App name**: `Sushil Kumar site editor` (any unique name). **Homepage URL**: `https://drsushilkumar76.github.io/`.
3. **Callback URL**: leave as `https://example.com` for now; you will change it in Step 4.
4. Tick **Expire user authorization tokens**. Untick **Request user authorization (OAuth) during installation**. Untick **Enable Device Flow** if it appears.
5. Scroll to **Webhook** and untick **Active**.
6. **Repository permissions** (click to open that section): set **Contents = Read and write**, **Pull requests = Read and write**, **Metadata = Read-only**. Leave **Workflows = No access** and everything else at No access.
7. **Where can this GitHub App be installed?** choose **Only on this account**. Click **Create GitHub App**.
8. On the next page, copy the **Client ID** into a notes file. Under **Client secrets** click **Generate a new client secret** and copy it too. *(Keep these private. They go only into Cloudflare in Step 4, never into the repository or into chat.)*
9. In the left menu click **Install App**, then **Install** beside your account, choose **Only select repositories**, pick `drsushilkumar76.github.io`, and click **Install**.

### Step 4. Create the sign-in helper (Cloudflare Worker, free)
1. Create a free account at https://dash.cloudflare.com/sign-up.
2. Open https://github.com/sveltia/sveltia-cms-auth and click the **Deploy to Cloudflare** button in its README; follow the prompts. When finished you get an address like `https://sveltia-cms-auth.yourname.workers.dev`. Copy it.
3. In Cloudflare open the new Worker > **Settings > Variables and secrets** and add:
   - `GITHUB_CLIENT_ID`: the Client ID from Step 3
   - `GITHUB_CLIENT_SECRET`: the client secret from Step 3, type **Secret**
   - `ALLOWED_DOMAINS`: `drsushilkumar76.github.io`
   Click **Deploy**.
4. Back in your GitHub App (https://github.com/settings/apps > Edit) set **Callback URL** to your Worker address plus `/callback`, for example `https://sveltia-cms-auth.yourname.workers.dev/callback`, and save.
5. In your repository open `admin/config.yml`, click the pencil icon, replace `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev` with your Worker address (no slash at the end), and commit.

### Step 5. Protect the main branch
1. Repository **Settings > Rules > Rulesets > New ruleset > New branch ruleset**.
2. Name: `protect-main`. **Enforcement status**: Active. Leave the bypass list empty.
3. **Target branches > Add target > Include default branch**.
4. Tick: **Restrict deletions**, **Block force pushes**, **Require a pull request before merging** (set required approvals to **0** since you are the only editor), and **Require status checks to pass**: click **Add checks** and choose **validate**.
5. Click **Create**.
   Effect: every dashboard edit becomes a pull request that must pass the automatic checker before it goes live.
6. Settings > Collaborators: make sure only trusted people have write access. This is the real lock on who can change the site.

### Step 6. Use the dashboard
1. Open https://drsushilkumar76.github.io/admin/ and click **Sign in with GitHub**. Approve the app.
2. Pick a section (News, Publications, Gallery and so on), edit, click **Save**. This opens a pull request. Click **Publish** after the checker shows a green tick (about a minute). The site updates a couple of minutes later.
3. Sign-in lasts 8 hours; after that, sign in again.

### Step 7. Check the lock works (optional, 5 minutes)
Try adding a news link that starts with `javascript:` or uploading an `.exe` file: the checker should fail and block publishing.

## Security notes

- **Not possible on this address:** your site is hosted on GitHub Pages (`github.io`). Cloudflare Zero Trust, which could hide `/admin` before it even loads, only works on a domain you own and put on Cloudflare. Without it, anyone can *open* the admin page, but cannot sign in or save unless their GitHub account has write access to your repository. If you later get a custom domain (for example through the university), I can give you the exact Zero Trust rule and a Cloudflare version of the publisher.
- Kept from the original: the page's content-security policy (unchanged), the pull-request workflow, the 10 MB limit, the https-only link rules and the allowed file types.
- Added: a strict policy for `/admin`, a checker that rejects unsafe links, wrong file types and oversize or disguised files, a rule that dashboard edits may change only `content/` and `assets/uploads/`, and the GitHub App has **Workflows: No access** so it can never change the publishing steps.
- I could not look inside your repository (it is not publicly readable from my side), so I could not audit any rules already set there. If you have branch rules or an existing workflow, tell me before Step 1 so nothing stronger is lost.
- Keep videos and large data on university storage or Zenodo and link to them.
- Tested with a simulated browser, not a real one: fonts and the Google map load only online, and the dashboard's sign-in could not be tested without your accounts. If the admin page stays blank, tell me what the browser console says.
