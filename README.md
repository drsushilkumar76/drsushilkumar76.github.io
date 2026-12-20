# MetMaths Lab (M2L) website

Source code and content for the website of the **MetMaths Lab (M2L)**, Department of Applied Mathematics, School of Vocational Studies and Applied Sciences, Gautam Buddha University, Greater Noida, led by Dr. Sushil Kumar.

**Live site:** https://drsushilkumar76.github.io/

The site presents the group's research, projects, publications, current and former scholars, theses, teaching, news, gallery and contact details. It is a fast, static website with no tracking, no analytics and no advertising.

## How it works

| Part | What it does |
|---|---|
| [Quarto](https://quarto.org/) | Builds the site from `index.qmd` and `_quarto.yml` |
| GitHub Actions | Checks every change, builds the site and publishes it to GitHub Pages |
| [Sveltia CMS](https://github.com/sveltia/sveltia-cms) | Browser-based editor at `/admin/`, so content can be updated without code tools |
| Cloudflare Worker ([sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth)) | Handles "Sign in with GitHub" for the editor |
| GitHub App | Gives the editor limited, short-lived access to this repository only |

```
Editor (browser) -> Admin dashboard -> Pull request -> Safety checks -> Quarto build -> GitHub Pages -> Visitors
```

Nobody needs to install anything on a computer to edit or publish.

## Repository layout

```
index.qmd            The Quarto page
_quarto.yml          Quarto project settings
_includes/           Page header, navigation shell and script loader
assets/
  site.css           Site styles
  js/                Site code (rendering, gallery, loader)
  img/               Portraits and logos
  uploads/           Gallery photos and PDFs added through the dashboard
data/site.json       Profile, research, projects, scholars, staff, teaching and other base text
content/*.json       Content edited from the dashboard (see below)
admin/               Dashboard (Sveltia CMS bundle and config.yml)
scripts/             Post-build helper for Quarto
.github/             Workflow, content checker and code owners
```

## Editing the website

### From the dashboard (no code)
1. Open https://drsushilkumar76.github.io/admin/ and choose **Sign in with GitHub**. Only accounts with write access to this repository can save changes.
2. Pick a section, edit and click **Save**. This creates a pull request.
3. Wait for the green **validate** check (about a minute), then click **Publish**.
4. The live site updates a couple of minutes later. Sign-in lasts about 8 hours.

The dashboard manages these files in `content/`:

| Section | File |
|---|---|
| Publications | `publications.json` |
| News | `news.json` |
| Collaborators | `collaborators.json` |
| Announcements | `announcements.json` |
| Gallery | `gallery.json` |
| Contact and settings | `site.json` |

Profile, research areas, scholars, staff and teaching text are in `data/site.json` and are not editable from the dashboard yet.

### Directly in GitHub
You can also edit any file on GitHub. Changes to `main` go through the same checks and publishing steps. Keep uploads to PDF, PNG, JPG or WEBP under 10 MB, with lowercase file names. Host large videos and datasets elsewhere (for example Zenodo) and link to them.

## Previewing locally (optional)

Install [Quarto](https://quarto.org/docs/get-started/) (the site was built and tested with version 1.11.9), then run:

```
quarto preview
```

The site loads its content with `fetch`, so use the preview server and do not open `index.html` directly from disk.

## Security

- **Strict content security policy** on the public site (unchanged from the original design) and a stricter one on `/admin/`.
- **Local, pinned admin bundle.** Sveltia CMS 5.6.1 is committed to this repository with an integrity hash that CI re-checks. Nothing in `/admin/` is loaded from a CDN.
- **Least-privilege GitHub App.** Contents and pull requests read and write, metadata read-only, and no access to workflows or webhooks. It is installed on this repository only, with 8-hour user tokens.
- **Secrets stay out of the repository.** The client secret lives only in the Cloudflare Worker's encrypted settings.
- **Automatic checks on every change** (`.github/scripts/validate.py`): content files must be valid JSON in the expected shape, links must be `https://` or point to `assets/uploads/`, uploads must be allowed types with matching file contents and size under 10 MB, the admin bundle must match its hash, and no secrets may be committed. Dashboard pull requests (`cms/*` branches) may only change `content/` and `assets/uploads/`.
- **Pinned GitHub Actions** with minimal permissions.
- **Branch protection** on `main` is recommended: require a pull request and the `validate` check, and block force pushes and deletions.

To report a security concern, please contact the maintainers through the contact details on the website rather than opening a public issue.

## Contributing

This repository is maintained by the lab and is not set up for outside contributions to the site content. If you notice an error on the site, please use the contact details on the website. If you want to reuse the setup for your own academic site, the structure above is a good starting point: replace `data/site.json`, `content/*.json` and the images, and set your own repository name in `admin/config.yml`.

## Rights and licence

Text, photographs, logos and figures belong to their respective owners (see the site's Terms and Conditions). Publications remain subject to the terms of their authors and publishers. No open-source licence has been applied to the site content. Third-party code used here keeps its own licence (Sveltia CMS is MIT-licensed; Quarto is MIT-licensed).
