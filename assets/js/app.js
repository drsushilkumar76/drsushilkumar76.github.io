const PH = "[Add information]";
const DATA = Object.assign(window.__BASE || {}, window.__CONTENT || {});

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ph = `<span class="ph">${PH}</span>`;
const val = v => v ? esc(v) : ph;
const link = (u, t, alt) => u ? `<a class="btn${alt ? " alt" : ""}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : "";
const list = a => a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>${ph}</p>`;
const table = (cols, rows) => `<div class="wrap"><table><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join("")}</tr></thead><tbody>${
  rows.length ? rows.map(r => `<tr>${cols.map(c => `<td>${val(r[c[1]])}</td>`).join("")}</tr>`).join("")
  : `<tr><td colspan="${cols.length}">${ph}</td></tr>`}</tbody></table></div>`;

DATA.contact.email = DATA.contact.email || "projectere2023@gmail.com"; DATA.contact.links = DATA.contact.links || []; DATA.vacancyNote = Object.assign({}, DATA.vacancyNote, { piEmail: DATA.contact.email, labEmail: "" });
if (!DATA.contact.address.includes("🇮🇳")) DATA.contact.address += " 🇮🇳";
const D = DATA, p = D.profile, a = D.academic, c = D.contact;
const TODAY = new Date().toISOString().slice(0, 10);
const ANN = (D.announcements || []).filter(a => a.text && (!a.start || a.start <= TODAY) && (!a.end || a.end >= TODAY));
const TK = [...ANN.filter(a => a.ticker).map(a => ({ date: a.tag || "Update", text: a.text })), ...D.news];
const initials = p.name.startsWith("[") ? "👤" : p.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();

const addr = s => s ? esc(s).replace("Gautam Buddha University", `<a href="${esc(c.website || "https://www.gbu.ac.in/")}" target="_blank" rel="noopener">Gautam Buddha University</a>`).replace(/\n/g, "<br>") : ph;
const projectCard = x => `<div class="card"><span class="label">${esc(x.status || "Project")}</span><h3>${val(x.title)}</h3>
<p><b>Funding:</b> ${val(x.agency)}</p><p><b>Dates:</b> ${val(x.dates)}</p><p><b>P.I.:</b> ${val(x.pi)}</p>${x.copi ? `<p><b>Co-P.I.:</b> ${esc(x.copi)}</p>` : ""}
<p><b>Project team:</b> ${val(x.team)}</p><p>${val(x.desc)}</p>${x.url ? `<div class="btns">${link(x.url, "Project page", true)}</div>` : ""}</div>`;
const projGroup = (t, arr) => `<h3>${t}</h3>` + (arr.length ? `<div class="grid">${arr.map(projectCard).join("")}</div>` : `<p>${ph}</p>`);

const pubItem = x => `<div class="pub" data-t="${esc(x.type)}" data-y="${pubYear(x)}"><div class="t">${val(x.title)}</div>${x.authors ? `<div>${esc(x.authors)}</div>` : ""}<div class="mu">${esc([x.venue, x.details].filter(Boolean).join(" · ")) || ph}</div>
<div class="btns" style="margin:6px 0 0"><span class="tag">${esc(({ Journal: "Journal paper", Book: "Book chapter", Conference: "Conference proceedings" })[x.type] || x.type || "")}</span>${x.role ? `<span class="tag">${esc(x.role)}</span>` : ""}${link(x.doi && (x.doi.startsWith("http") ? x.doi : "https://doi.org/" + x.doi), "DOI", true)}${link(x.pdf, "PDF", true)}${link(x.url, "View", true)}</div>${x.abstract ? `<details><summary>Abstract</summary><p>${esc(x.abstract)}</p></details>` : ""}${x.bibtex ? `<details><summary>BibTeX</summary><pre class="bib">${esc(x.bibtex)}</pre><button type="button" class="vl cpb">Copy BibTeX</button></details>` : ""}</div>`;
const pubYear = x => (String(x.year || "").match(/\d{4}/) || ["Undated"])[0];
const pubTop = () => { const s = D.scholar || {}; return `<div class="pst">${s.cites ? `<div class="card"><div class="k">Google Scholar</div><div class="n">${esc(s.cites)}</div><p class="mu" style="margin:2px 0 0">citations${s.h ? " · h-index " + esc(s.h) : ""}${s.i10 ? " · i10-index " + esc(s.i10) : ""}</p></div>` : ""}<div class="card"><div class="k">This list</div><div class="n">${D.publications.length}</div><p class="mu" style="margin:2px 0 0">articles, chapters &amp; proceedings</p></div><div class="card"><div class="k">Profiles</div>${c.links.filter(l => /scholar|researchgate/i.test(l.label) && l.url).map(l => `<p style="margin:6px 0"><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></p>`).join("") || `<p>${ph}</p>`}</div></div>`; };
const pubList = () => { if (!D.publications.length) return `<div class="card"><p>${ph}</p></div>`;
  const ys = [...new Set(D.publications.map(pubYear))].sort((a, b) => b.localeCompare(a)), recent = ys.filter(y => +y >= 2015), older = ys.some(y => +y < 2015);
  const chips = [["all", "All"], ...recent.map(y => ["y:" + y, y]), ...(older ? [["before", "Before 2015"]] : []), ["t:Journal", "Journal papers"], ["t:P", "Proceedings & chapters"]];
  return `<p class="mu"><a href="mailto:${esc(c.email)}?subject=Suggest%20a%20paper">Suggest a missing paper</a></p><input id="pq" type="search" placeholder="Search by title, author, journal…" aria-label="Search publications"><div class="btns" id="pf">${chips.map(([k, l], i) => `<button type="button" class="btn${i ? " alt" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
<div id="pubs">${ys.map(y => { const L = D.publications.filter(x => pubYear(x) === y); return `<div class="yr"><h3>${y} <span class="mu">(${L.length})</span></h3><div class="card">${L.map(pubItem).join("")}</div></div>`; }).join("")}</div>`; };
const mapQ = encodeURIComponent("Gautam Buddha University, Greater Noida, Uttar Pradesh 201312");
const mapCard = `<div class="card" style="grid-column:1/-1"><h3>Our location</h3><div class="mapbox"><span class="pin">📍</span><div><b>Gautam Buddha University</b><br>Opp. Yamuna Expressway, Greater Noida, Gautam Budh Nagar, Uttar Pradesh – 201312, India</div></div><div class="btns"><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${mapQ}" target="_blank" rel="noopener">Open in Google Maps</a><a class="btn alt" href="https://www.google.com/maps/dir/?api=1&destination=${mapQ}" target="_blank" rel="noopener">Get directions</a></div></div>`;
const aboutTop = `<div class="card" style="margin-bottom:16px"><div class="abt">${p.photo ? `<div class="aph"><img src="${esc(p.photo)}" alt="${esc(p.name)}"></div>` : ""}<div><p>${esc(p.intro)}</p><div class="label">Research interests</div><div class="tags">${p.interests.length ? p.interests.map(i => `<span class="tag">${esc(i)}</span>`).join("") : `<span class="tag ph">${PH}</span>`}</div><div class="btns"><button class="btn" id="cvb" type="button">⬇ Download CV</button></div></div></div></div>`;
const groupPhotoHtml = D.groupPhoto && D.groupPhoto.img ? `<figure class="card" style="margin:0 0 18px;padding:0;overflow:hidden;max-width:480px"><img src="${esc(D.groupPhoto.img)}" alt="${esc(D.groupPhoto.caption || "Group photo")}" style="width:100%;display:block"><figcaption style="padding:10px 14px;font-size:.9rem">${esc(D.groupPhoto.caption || "")}</figcaption></figure>` : "";
const det = (t, a) => a && a.length ? `<details><summary>${t}</summary><ul>${a.map(i => `<li>${esc(i)}</li>`).join("")}</ul></details>` : "";
const staffCard = x => { const nm = (x.name || "").trim(), ini = nm ? nm.replace(/^Dr\.?\s*/, "").split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase() : "👤";
  return `<div class="card sf"><div class="sfp">${x.photo ? `<img src="${esc(x.photo)}" alt="Photograph of ${esc(nm)}">` : `<div>${ini}<small>[Add photograph]</small></div>`}</div><div><span class="label">${val(x.role)}</span><h3>${val(x.name)}</h3>
<p><b>Project:</b> ${val(x.project)}</p><p><b>Funding agency:</b> ${val(x.agency)}</p><p><b>Principal Investigator:</b> ${val(x.pi)}</p><p><b>Research area:</b> ${val(x.area)}</p>${x.collab ? `<p><b>Collaboration:</b> ${esc(x.collab)}</p>` : ""}
${det("Education", x.education)}${det("Experience", x.experience)}${det("Publications", x.pubs)}${det("Conferences & presentations", x.talks)}</div></div>`; };
const scholarCard = (x, lbl, key) => { const nm = x.name && String(x.name).trim();
  const ini = nm ? nm.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase() : "👤";
  return `<div class="sc"><div class="sp">${x.photo ? `<img src="${esc(x.photo)}" alt="Photograph of ${esc(nm || "scholar")}">` : `<div>${ini}<small>[Add photograph]</small></div>`}</div>
<div class="sb"><h3>${val(x.name)}</h3><p>${x.topic ? esc(x.topic) : `<span class="ph">[Add research topic]</span>`}</p><p class="mu">${esc([x.program, key === "year" && x[key] ? "Completed " + x[key] : x[key]].filter(Boolean).join(" · ")) || ph}</p>${nm ? `<button class="vp vl" data-n="${esc(nm)}" type="button">View full profile</button>` : ""}${(x.links || []).length ? `<div class="sl">${x.links.filter(l => /^https:/.test(l.url)).map(l => `<a class="vl" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}${x.email ? `<a class="vl" href="mailto:${esc(x.email)}">Email</a>` : ""}</div>` : ""}</div></div>`; };
const scholarGrid = (arr, lbl, key) => `<div class="sgrid">${(arr.length ? arr : [{}]).map(x => scholarCard(x, lbl, key)).join("")}</div>`;

const sectionsAll = [
 ["academic","Academic Profile", aboutTop + `<div class="grid">
  <div class="card"><h3>Education & Qualifications</h3>${list(a.education)}</div>
  <div class="card"><h3>Academic Positions</h3>${list(a.positions)}</div>
  <div class="card"><h3>Awards & Honours</h3>${list(a.awards)}</div>
  <div class="card"><h3>Memberships</h3>${list(a.memberships)}</div>
  <div class="card"><h3>Responsibilities</h3>${list(a.responsibilities)}</div>
  <div class="card" style="grid-column:1/-1"><h3>Courses, Workshops &amp; Training</h3>${list(a.training)}</div></div>`],
 ["research","What we work on", `<p class="lead2">${esc(D.researchIntro || "")}</p><div class="rg">${D.research.length ? D.research.map(r => `<article class="rc"><div class="ri">${esc(r.icon || "•")}</div><h3>${val(r.title)}</h3><p>${val(r.desc)}</p>${r.tags ? `<div class="rt2">${esc(r.tags)}</div>` : ""}</article>`).join("") : `<p>${ph}</p>`}</div>`],
 ["teaching","Teaching", D.teaching.length ? `<div class="grid">${D.teaching.map(x => `<div class="card"><h3>${esc(x.term)}</h3><ul>${(x.courses || []).map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("")}</div>` : `<div class="card"><p>${ph}</p></div>`],
 ["facilities","Facilities", D.facilities.length ? `<div class="grid">${D.facilities.map(v => `<div class="card"><h3>${val(v.title)}</h3><p>${val(v.desc)}</p></div>`).join("")}</div>` : `<div class="card"><p>${ph}</p><p class="ph">Add computing and lab facilities under Edit page → Facilities.</p></div>`],
 ["meeting","Group Meeting", D.meeting && D.meeting.when ? `<div class="card"><span class="label">Schedule</span><h3>${esc(D.meeting.when)}</h3><p>${esc(D.meeting.text || "")}</p></div>` : `<div class="card"><p>${ph}</p></div>`],
 ["projects","Projects", D.projects.length ? `<div class="grid">${D.projects.filter(x => x.status === "Current").map(projectCard).join("")}</div>` : `<div class="card"><p>${ph}</p></div>`],
 ["collaborators","Collaborators", D.collaborators.length ? `<div class="grid">${D.collaborators.map(v => `<div class="card"><h3>${val(v.name)}</h3>${v.designation ? `<p class="mu">${esc(v.designation)}</p>` : ""}<p>${[v.institution, (v.address || "").replace(/,?\n/g, ", ")].filter(Boolean).map(esc).join("<br>") || ph}</p>${/^https:/.test(v.url || "") ? `<div class="btns">${link(v.url, "Institution website", true)}</div>` : ""}</div>`).join("")}</div>` : `<div class="card"><p>${ph}</p></div>`],
 ["publications","Publications", pubTop() + pubList()],
 ["current","Current Research Scholars", scholarGrid(D.currentScholars, "Status", "status")],
 ["staff","Project Scientists", D.staff.length ? scholarGrid(D.staff.map(x => ({ ...x, topic: x.project, program: x.role })), "Role", "none") : `<div class="card"><p>${ph}</p></div>`],
 ["former","Former Research Scholars", scholarGrid(D.formerScholars, "Completed", "year")],
 ["dissertations","MSc and MTech Dissertations", table([["Student","name"],["Dissertation Title","title"],["Programme","program"]], D.dissertations)],
 ["phd","PhD Theses Awarded", table([["Scholar","name"],["Thesis Title","title"],["Year Awarded","year"]], D.phdTheses)],
 ["vacancies","Vacancy", `<div class="card" style="margin-bottom:16px"><h3>How to apply</h3><p>Prospective students and researchers may write to:</p><p><b>Dr. Sushil Kumar:</b> <a href="mailto:${esc((D.vacancyNote || {}).piEmail || c.email || "")}">${esc((D.vacancyNote || {}).piEmail || c.email || "")}</a></p>${(D.vacancyNote || {}).labEmail ? `<p><b>Lab email:</b> <a href="mailto:${esc(D.vacancyNote.labEmail)}">${esc(D.vacancyNote.labEmail)}</a></p>` : ""}</div>` + (D.vacancies.length ? `<div class="grid">${D.vacancies.map(v => `<div class="card"><span class="label">${val(v.type)}</span><h3>${val(v.title)}</h3><p>${val(v.desc)}</p><p><b>Last date:</b> ${val(v.deadline)}</p><p><b>How to apply:</b> ${val(v.apply)}</p>${v.url ? `<div class="btns">${link(v.url, "Details")}</div>` : ""}</div>`).join("")}</div>` : `<div class="card"><p>No vacancies are listed at the moment. Please write to the email addresses above for any enquiries.</p></div>`)],
 ["gallery","Gallery", D.gallery.length ? `<div class="gg">${D.gallery.map(g => `<figure class="card gt"><img src="${esc(g.img)}" alt="${esc(g.caption)}"><figcaption>${val(g.caption)}</figcaption></figure>`).join("")}</div>` : `<div class="card"><p>${ph}</p></div>`],
 ["contact","Contact us", `<div class="grid"><div class="card"><h3>Get in touch</h3>
  <p><b>Email:</b> ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ph}</p>
  <p><b>Phone:</b> ${val(c.phone)}</p>${D.meeting && D.meeting.when ? `<p><b>Group meeting:</b> ${esc(D.meeting.when)}</p>` : ""}<p><b>Address:</b><br>${addr(c.address)}</p><p><b>Institution:</b> ${val(c.institution)}</p></div>
  <div class="card"><h3>Academic profiles</h3>${c.links.length ? `<div class="btns">${c.links.map(l => link(l.url, l.label, true)).join("")}</div>` : `<p>${ph}</p>`}</div>${mapCard}</div>`]
];

/* contact layout, sitemap and policy pages */
{
const em = c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : "";
const lab = (D.vacancyNote || {}).labEmail;
const q = encodeURIComponent("CGCC+3M5 School of Vocational Studies and Applied Science, Greater Noida"), MAP = "https://maps.app.goo.gl/HUHHhfkm4G5bKzCt7?g_st=ac";
const ct = sectionsAll.find(s => s[0] === "contact");
const teamHtml = `${D.projects.some(x => (x.copis || []).length) ? `<div class="pteam"><h3>Principal Investigator and Co-Principal Investigators</h3>${D.projects.filter(x => (x.copis || []).length).map(x => `<h4 class="ptt">${esc(x.title)}</h4><p class="mu">Principal Investigator: ${esc(x.pi || "")}</p><div class="grid">${x.copis.map(m => `<div class="card"><h3>${esc(m.name)}</h3><p class="mu">Co-P.I.</p><p>${[m.title && "<b>" + esc(m.title) + "</b>", m.department && "Department of " + esc(m.department), m.institution && esc(m.institution), m.location && esc(m.location)].filter(Boolean).join("<br>")}</p></div>`).join("")}</div>`).join("")}</div>` : ""}`;
ct[2] = `<div class="card mailhero pmail"><div><h3>Write to Dr. Sushil Kumar</h3><p>For research, admissions and collaboration enquiries</p></div><p class="pm"><a class="btn big" href="mailto:${esc(c.email)}?subject=Enquiry%20from%20website">✉ ${esc(c.email)}</a><a class="btn big alt" href="mailto:${esc((c.piEmail || "sushil.kumar@gbu.ac.in"))}?subject=Enquiry%20from%20website">✉ Dr. Sushil Kumar: ${esc((c.piEmail || "sushil.kumar@gbu.ac.in"))}</a></p></div>
<div class="c3"><div><h3>Talk to us</h3><p><b>${esc(c.phone || "")}</b><br>Department office</p></div>
<div><h3>Write to us</h3><p><b>${em}</b><br>Research, admissions and collaboration</p><p><b><a href="mailto:${esc((c.piEmail || "sushil.kumar@gbu.ac.in"))}">${esc((c.piEmail || "sushil.kumar@gbu.ac.in"))}</a></b><br>Dr. Sushil Kumar</p>${lab ? `<p><b><a href="mailto:${esc(lab)}">${esc(lab)}</a></b><br>Lab email</p>` : ""}</div>
<div><h3>Visit us</h3><p>${addr(c.address)}</p></div></div>
<div class="c2" style="grid-template-columns:1fr"><div><div class="mapbox" id="mapbox"><p><b>School of Vocational Studies and Applied Sciences</b><br>Gautam Buddha University, Greater Noida 🇮🇳, Uttar Pradesh</p><button type="button" class="btn alt" id="mapload">Show Google map</button><p class="mu">Loading the map connects to Google, which may set cookies. See our <a href="#cookies">Cookie Disclaimer</a>.</p></div>
<div class="btns"><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${q}" target="_blank" rel="noopener">How to reach us ›</a><a class="btn alt" href="${MAP}" target="_blank" rel="noopener">Open in Google Maps</a></div></div></div><p>Questions about this page may be sent to ${em}.</p>`;
const PIM = c.piEmail || "sushil.kumar@gbu.ac.in";
const pj = sectionsAll.find(s => s[0] === "projects");
pj[2] = `<div class="card mailhero pmail"><div><h3>Project enquiries</h3><p>Write to the project office or directly to the Principal Investigator</p></div><p class="pm"><a class="btn big" href="mailto:${esc(c.email)}?subject=Project%20enquiry">✉ ${esc(c.email)}</a><a class="btn big alt" href="mailto:${esc(PIM)}?subject=Project%20enquiry">✉ Dr. Sushil Kumar: ${esc(PIM)}</a></p></div>
<h3 class="pcur">Current projects</h3>${pj[2]}
${teamHtml}`;
document.addEventListener("click", e => { if (e.target.id === "mapload") $("#mapbox").innerHTML = `<iframe title="Map of Gautam Buddha University" src="https://www.google.com/maps?q=${q}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`; });

const who = "MetMaths Lab (M2L), Department of Applied Mathematics, Gautam Buddha University, Greater Noida";
const doc = a => `<div class="pol"><p class="mu">Last updated: 13 December 2026</p>${a.map(x => `<h3>${x[0]}</h3>${x[1]}`).join("")}<h3>Contact</h3><p>Questions about this page may be sent to ${em}.</p></div>`;
const col = (h, ids) => `<div><h3>${h}</h3><ul>${ids.map(i => `<li><a href="#${i[0]}">${i[1]}</a></li>`).join("")}</ul></div>`;
const pages = [
["sitemap", "Sitemap", `<div class="smap">${col("Home", [["home","Home"]])}${col("About", [["academic","About"],["news","News"],["gallery","Gallery"]])}${col("Research", [["research","Research areas"],["facilities","Facilities"],["meeting","Group meeting"],["projects","Projects"],["publications","Publications"],["collaborators","Collaborators"]])}${col("Group", [["current","Current scholars"],["staff","Project scientists"]])}${col("Theses &amp; Teaching", [["former","Former scholars"],["dissertations","MSc/MTech dissertations"],["phd","PhD theses"],["teaching","Teaching"],["vacancies","Vacancy"]])}${col("Contact us", [["contact","Contact us"]])}</div>`],
["terms", "Terms and Conditions", doc([
["About this website", `<p>This website is maintained for ${who}, to share academic and research information. By using it you agree to these terms.</p>`],
["Permitted use", `<p>You may read, link to and cite the content for study, teaching and research, with proper acknowledgement. Please do not misrepresent the content, copy it for commercial use, harvest contact details for unsolicited messages, or attempt to disrupt the site.</p>`],
["Intellectual property", `<p>Text, photographs, logos and figures belong to their respective owners. Publications remain subject to the terms of their authors and publishers. Ask for permission before reusing photographs or logos.</p>`],
["Accuracy", `<p>We try to keep information correct and current, but it may contain errors or be out of date. Nothing here is an official notification of the University. Please confirm admissions, vacancies and deadlines through official University channels.</p>`],
["External links", `<p>Links to other websites are provided for convenience. We do not control their content or practices.</p>`],
["Liability", `<p>The website is provided as is. To the extent permitted by law, the lab is not liable for loss arising from reliance on it.</p>`],
["Changes and governing law", `<p>These terms may be revised; the date above shows the latest version. They are governed by the laws of India, and courts with jurisdiction over Gautam Budh Nagar, Uttar Pradesh, apply.</p>`]])],
["privacy", "Privacy Policy", doc([
["Scope", `<p>This policy explains how ${who}, handles personal information on this website for academic purposes.</p>`],
["Information published", `<p>Profiles of faculty, research scholars and staff may include names, photographs, email addresses, education, research topics, achievements, publications and current positions. It is published to present the group’s academic work and to enable scholarly contact.</p>`],
["Information from visitors", `<p>The site has no registration or enquiry form and runs no analytics or advertising tools. Administrators sign in through GitHub (OAuth); the site itself stores no passwords or tokens. Fonts load from Google Fonts, which receives standard request data such as your IP address. Site search works inside your browser. If you email us, we use your message and contact details only to respond and to handle the related academic matter.</p>`],
["Technical information", `<p>The hosting provider may record standard technical data, such as IP address, browser type and time of access, under its own policy. If you choose to load the Google map or follow an external link, that service’s policy applies.</p>`],
["Sharing and retention", `<p>We do not sell or rent personal information. Profiles may stay online after a scholar leaves, as a record of the group’s work. Information may be disclosed where law or University rules require it.</p>`],
["Your choices", `<p>Anyone listed here may ask to see, correct, update or remove their information, or withdraw consent for its publication. We will consider each request in line with applicable Indian law, including the Digital Personal Data Protection Act, 2023, as its provisions come into force.</p>`]])],
["cookies", "Cookie and Tracking Disclaimer", doc([
["What these technologies are", `<p>Cookies and browser storage are small pieces of data kept on your device. Other tracking tools, such as pixels and analytics scripts, can record how a site is used.</p>`],
["What this site uses", `<p>The site’s own code sets no cookies and includes no analytics, advertising or tracking pixels. It uses browser local storage for two preferences: your light or dark theme (m2l-theme), your text-alignment choice (m2l-align) and how many news items you have seen (m2l-seen). These stay in your browser. The administrator page (/admin) keeps its sign-in token in that browser only.</p>`],
["Third-party services", `<p>The Google map loads only when you select “Show Google map”. Google may then set cookies and collect technical data. Linked sites such as Google Scholar, ResearchGate, ORCID and LinkedIn, and the service hosting this website, may use their own cookies.</p>`],
["Your control", `<p>You can block or delete cookies and site data in your browser settings. The site will still work, but your theme and news preferences may be forgotten.</p>`]])]];
pages.forEach(x => { sectionsAll.push(x); });
window.__smap = pages[0][2];
}

const th = D.theme || {};
const sections = sectionsAll.filter(s => th["show_" + s[0]] !== "Hide").map(s => th["title_" + s[0]] ? [s[0], th["title_" + s[0]], s[2]] : s);
const R = document.documentElement.style;
if (th.accent) R.setProperty("--accent", th.accent); if (th.accent2) R.setProperty("--accent2", th.accent2);
if (th.b1) R.setProperty("--b1", th.b1); if (th.b2) R.setProperty("--b2", th.b2);
if (th.font === "Serif") document.body.style.fontFamily = "Georgia,'Times New Roman',serif";
const slidesHtml = D.slides.length ? `<div class="ss" id="ss">${D.slides.map((s, i) => `<figure class="${i ? "" : "on"}"><img src="${esc(s.img)}" alt="${esc(s.caption)}"><figcaption>${esc(s.caption)}</figcaption></figure>`).join("")}<button class="sp" id="sprev" aria-label="Previous">‹</button><button class="sn" id="snext" aria-label="Next">›</button></div>` : "";
const newsItem = (n, i) => `<div class="nw${i > 4 ? " mh" : ""}"><b>${val(n.date)}</b><span>${val(n.text)}${n.more || n.url ? `<details><summary>Read more</summary>${n.more ? `<p>${esc(n.more)}</p>` : ""}${/^https:/.test(n.url || "") ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">Source</a>` : ""}</details>` : ""}</span></div>`;
const newsHtml = () => D.news.length ? D.news.map(newsItem).join("") + (D.news.length > 5 ? `<button class="btn alt" id="nall" style="margin-top:10px">View all</button>` : "") : `<p>${ph}</p>`;
const H = D.hero || {}, em = s => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
const gs = (c.links.find(l => /scholar/i.test(l.label)) || {}).url, rgl = (c.links.find(l => /researchgate/i.test(l.label)) || {}).url;
const PG = { admin: "admin", sitemap: "sitemap", terms: "terms", privacy: "privacy", cookies: "cookies", academic: "about", research: "research", facilities: "facilities", meeting: "meeting", projects: "projects", publications: "publications", current: "group", staff: "group", former: "group", dissertations: "group", phd: "group", teaching: "teaching", vacancies: "vacancy", gallery: "gallery", contact: "contact", collaborators: "collaborators" };
const nCard = n => `<article class="nc"><span class="yp">${val(n.date)}</span><h3>${val(n.text)}</h3>${n.more ? `<p>${esc(n.more)}</p>` : ""}${/^https:/.test(n.url || "") ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">Read more ↗</a>` : ""}</article>`;
const rCards = () => D.research.length ? D.research.map(r => `<article class="rc"><div class="ri">${esc(r.icon || "•")}</div><h3>${val(r.title)}</h3><p>${val(r.desc)}</p></article>`).join("") : `<p>${ph}</p>`;
const stat = (n, l) => `<div class="stc"><div class="sn2">${esc(n)}</div><div class="sl">${l}</div></div>`;
$("#app").innerHTML = `<div data-p="home">${slidesHtml}</div>
<section id="home" class="hero2" data-p="home"><div><div class="eyebrow">${esc(H.eyebrow || "")}</div><h1 class="hl">${em(H.headline || p.name)}</h1><p class="lead">${esc(H.text || p.intro)}</p>
<div class="btns"><a class="btn" href="#research">Explore our research</a><a class="btn alt" href="#publications">Publications</a><a class="btn alt" href="#vacancies">Join the lab</a></div></div>
<aside class="pcard"><div class="pph">${p.photo ? `<img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}">` : initials}</div><h3 class="pn">${esc(p.name)}</h3><p>${esc(p.title)}</p><p>${esc((p.dept || "").split(",")[0])}</p><p>${esc(p.inst)}</p>
<div class="btns" style="justify-content:center"><a class="btn alt" href="#academic">Profile</a>${gs ? `<a class="btn alt" href="${esc(gs)}" target="_blank" rel="noopener">Google Scholar</a>` : ""}${rgl ? `<a class="btn alt" href="${esc(rgl)}" target="_blank" rel="noopener">ResearchGate</a>` : ""}${c.email ? `<a class="btn alt" href="mailto:${esc(c.email)}">Email</a>` : ""}</div></aside></section>
${ANN.filter(a => a.highlight).map(a => `<aside class="hi" data-p="home" aria-label="Announcement"><span class="hitag">${esc(a.tag || "NEW")}</span><div><p class="hitx">${esc(a.text)}</p>${/^https:/.test(a.url || "") ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">Read more ↗</a>` : ""}</div></aside>`).join("")}
<div class="stats" data-p="home">${[D.scholar && D.scholar.cites ? stat(D.scholar.cites, "Citations (Google Scholar)") : "", stat(D.publications.length, "Publications"), stat(D.phdTheses.length, "Ph.D. graduates"), stat(D.currentScholars.length + D.staff.length, "Current group members")].join("")}</div>
${(D.meeting && D.meeting.when) ? `<div class="card" data-p="home" style="margin-top:14px"><span class="label">${esc(D.meeting.title || "Group meeting")}</span><p style="margin:4px 0 0;font-size:1.05rem"><b>🗓 ${esc(D.meeting.when)}</b></p><p class="mu" style="margin:2px 0 0">${esc(D.meeting.text || "")}</p></div>` : ""}
${D.gallery.length ? `<section id="hgallery" data-p="home"><div class="eyebrow">Gallery</div><h2 class="h2p">Life in the lab</h2><div class="gwrap"><button type="button" class="gb gprev" aria-label="Previous photos">‹</button><div class="gstrip" tabindex="0" role="region" aria-label="Photo gallery, scroll sideways">${D.gallery.map(g => `<figure><img src="${esc(g.img)}" alt="${esc(g.caption || "Lab photo")}" loading="lazy"><figcaption>${esc(g.caption || "")}</figcaption></figure>`).join("")}</div><button type="button" class="gb gnext" aria-label="Next photos">›</button></div><p><a href="#gallery">View full gallery →</a></p></section>` : ""}
<section id="homeresearch" data-p="home"><div class="eyebrow">Research</div><h2 class="h2p">What we work on</h2><p class="lead2">${esc(D.researchIntro || "")}</p><div class="rg">${rCards()}</div><p><a href="#research">All research areas →</a></p></section>
<section id="latest" data-p="home"><div class="eyebrow">News</div><h2 class="h2p">News &amp; highlights</h2><div class="ncs">${D.news.slice(0, 3).map(nCard).join("") || `<p>${ph}</p>`}</div>${D.news.length > 3 ? `<p><a href="#news">All news →</a></p>` : ""}</section>
<section id="news" data-p="news"><div class="eyebrow">News</div><h2 class="h2p">News &amp; highlights</h2><div class="ncs">${D.news.map(nCard).join("") || `<p>${ph}</p>`}</div></section>`
+ sections.map(s => `<section id="${s[0]}" data-p="${PG[s[0]]}"><h2>${s[1]}</h2>${s[2]}</section>`).join("");

(() => { const f = [...document.querySelectorAll("#ss figure")]; if (f.length > 1) { let i = 0; const go = n => { f[i].classList.remove("on"); i = (n + f.length) % f.length; f[i].classList.add("on"); }; $("#snext").onclick = () => go(i + 1); $("#sprev").onclick = () => go(i - 1); setInterval(() => go(i + 1), 5000); }
  const na = $("#nall"); if (na) na.onclick = () => { const b = $("#newsbox").classList.toggle("shown"); na.textContent = b ? "Show less" : "View all"; }; })();
const secTitle = Object.fromEntries(sections.map(s => [s[0], s[1]]));
const NL = { academic: "About", research: "Research areas", current: "Current scholars", staff: "Project scientists", former: "Former scholars", dissertations: "MSc/MTech dissertations", phd: "PhD theses", vacancies: "Vacancy", meeting: "Group meeting", news: "News", teaching: "Teaching", collaborators: "Collaborators", group: "All group members" };
const nlab = id => th["title_" + id] || NL[id] || secTitle[id], has = id => id === "news" ? th.show_news !== "Hide" : id === "group" ? true : secTitle[id] !== undefined;
const NAV = [["home"], ["About", ["academic", "news", "gallery"]], ["Research", ["research", "facilities", "meeting", "projects", "publications", "collaborators"]], ["Group", ["current", "staff"]], ["Theses & Teaching", ["former", "dissertations", "phd", "teaching", "vacancies"]], ["contact"]];
$("#navList").innerHTML = NAV.map(n => { if (n[1]) { const k = n[1].filter(has); return k.length ? `<li class="dd"><button type="button" class="dt" aria-haspopup="true" aria-expanded="false">${n[0]} <span class="car">▾</span></button><ul class="sub">${k.map(i => `<li><a href="#${i}">${nlab(i)}</a></li>`).join("")}</ul></li>` : ""; }
  const id = n[0]; return id === "home" ? `<li><a href="#home">Home</a></li>` : has(id) ? `<li><a href="#${id}">${id === "contact" ? "Contact us" : nlab(id)}</a></li>` : ""; }).join("");
document.title = (p.group || p.name) + " · " + p.inst;
$("#bt").textContent = p.group || p.name; $("#bs").textContent = [(p.dept || "").split(",")[0], p.inst].filter(Boolean).join(" · ");
if (p.logo) { $("#hl").src = p.logo; $("#hl").hidden = false; } if (p.gbuLogo) { $("#hg").src = p.gbuLogo; $("#hg").hidden = false; }
if (TK.length) { const tk = $("#tk"); tk.hidden = false; tk.innerHTML = `<span class="lb">● LATEST NEWS</span><div class="vw"><div class="tr">${TK.map((n, i) => `<span>${i === 0 ? `<span class="nw2">NEW</span>` : ""}<b>${esc(n.date)}</b> · ${esc(n.text)}</span>`).join("")}</div></div><button class="pp" id="tkp" type="button" aria-label="Pause or play the news ticker">⏸</button><a class="all" href="#news">All news →</a>`;
  { const tr = tk.querySelector(".tr"); tr.style.animationDuration = Math.max(30, tr.textContent.length * 0.22) + "s"; }
  $("#tkp").onclick = () => { const s = tk.classList.toggle("ps"); $("#tkp").textContent = s ? "▶" : "⏸"; }; }
const an = D.announcement || {}; if (an.text) { const e = $("#an"); e.hidden = false; e.innerHTML = `${an.tag ? `<span class="tg">${esc(an.tag)}</span>` : ""}<span class="tx">${esc(an.text)}</span>${/^https:/.test(an.url || "") ? `<a href="${esc(an.url)}" target="_blank" rel="noopener">Details →</a>` : ""}`; }
const fmt = (iso) => { try { return new Date(iso).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" }); } catch (e) { return ""; } };
$("#foot").innerHTML = `<div class="fg"><div><div class="fl">${p.logo ? `<img src="${esc(p.logo)}" alt="">` : ""}${p.gbuLogo ? `<img src="${esc(p.gbuLogo)}" alt="">` : ""}</div><h3>${esc(p.group)}</h3><p class="fin">${[...(p.dept || "").split(/,\s*/), p.inst].filter(Boolean).map(esc).join("<br>")}</p></div>
<div><h3>Contact us</h3><p>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br>` : ""}${c.phone ? esc(c.phone) + "<br>" : ""}${addr(c.address)}</p></div></div>
<div class="fb"><span>© ${new Date().getFullYear()} ${esc(p.name)} · ${esc(p.group)}</span><span>Last updated: ${D.updated ? fmt(D.updated) : ph}</span><span>Website created by Meena Rautela</span><button type="button" class="vl" id="rc" aria-pressed="false">Reading comfort: left-align text</button><a href="#sitemap">Sitemap</a><a href="admin/" rel="noopener">Admin sign in</a></div>
<div class="legal"><a href="#terms">Terms and Conditions</a><a href="#privacy">Privacy Policy</a><a href="#cookies">Cookie and Tracking Disclaimer</a></div>`;

/* scholar profile pop-up */
const pm = document.createElement("div"); pm.id = "pm"; pm.hidden = true; pm.innerHTML = `<div class="pmc" role="dialog" aria-modal="true"><button id="pmx" type="button" aria-label="Close">✕</button><div id="pmb"></div></div>`; document.body.append(pm);
const row = (k, v) => v ? `<p><b>${k}:</b> ${esc(v)}</p>` : "";
function openProfile(n) { const all = [...D.currentScholars, ...D.formerScholars, ...D.staff], x = all.find(s => s.name === n); if (!x) return; const cur = D.currentScholars.includes(x), st = D.staff.includes(x);
  const ini = x.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  $("#pmb").innerHTML = `<div class="pmh"><div class="pmp">${x.photo ? `<img src="${esc(x.photo)}" alt="Photograph of ${esc(x.name)}">` : `<div>${ini}<small>[Add photograph]</small></div>`}</div><div><span class="label">${st ? esc(x.role) : cur ? "Current research scholar" : "Former research scholar"}</span><h3 style="font-size:1.4rem;margin:4px 0 10px">${esc(x.name)}</h3>
  ${row("Degree programme", x.program)}${row("Research topic", x.topic)}${row(cur ? "Status" : "Completed", cur ? x.status : x.year)}${row("Research area", x.area)}${row("Education", Array.isArray(x.education) ? "" : x.education)}${st ? row("Funding agency", x.agency) + row("Principal Investigator", x.pi) : ""}${row("Email", x.email)}${row("Project", x.project)}${row("Collaborations", x.collab)}${row("Technical skills", x.skills)}${st ? "" : row("Supervisor", p.name)}${row("Co-supervisor", x.cosup)}${row("Currently", x.now)}${x.links && x.links.length ? `<div class="btns">${x.links.filter(l => /^https:/.test(l.url || "")).map(l => `<a class="btn alt" style="padding:4px 12px" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>` : ""}</div></div>
  ${x.notes && x.notes.length ? `<h3>Presentations &amp; achievements</h3><ul>${x.notes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${st ? [["Education", x.education], ["Experience", x.experience], ["Conferences & presentations", x.talks]].filter(([, v]) => v && v.length).map(([k, v]) => `<h3>${k}</h3><ul>${v.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`).join("") : ""}${x.pubs && x.pubs.length ? `<h3>Publications</h3><ul>${x.pubs.map(i => `<li>${esc(i).replace(/(https:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</li>`).join("")}</ul>` : ""}`; pm.hidden = false; $("#pmx").focus(); }
document.addEventListener("click", e => { const b = e.target.closest(".vp"); if (b) openProfile(b.dataset.n); else if (e.target === pm || e.target.id === "pmx") pm.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") pm.hidden = true; });
{ const pq = $("#pq"), btns = [...document.querySelectorAll("#pf button")]; let cur = "all";
  const ok = (p, f) => f === "all" || (f.startsWith("y:") && p.dataset.y === f.slice(2)) || (f === "before" && +p.dataset.y < 2015) || (f === "t:Journal" && p.dataset.t === "Journal") || (f === "t:P" && p.dataset.t !== "Journal");
  const run = () => { const q = (pq ? pq.value : "").trim().toLowerCase(); document.querySelectorAll("#pubs .pub").forEach(p => p.hidden = !(ok(p, cur) && (!q || p.textContent.toLowerCase().includes(q)))); document.querySelectorAll("#pubs .yr").forEach(y => y.hidden = ![...y.querySelectorAll(".pub")].some(p => !p.hidden)); };
  btns.forEach(b => b.onclick = () => { cur = b.dataset.f; btns.forEach(o => o.classList.toggle("alt", o !== b)); run(); }); if (pq) pq.oninput = run; }
/* photo viewer, back to top, manage link */
const lb = document.createElement("div"); lb.id = "lb"; lb.hidden = true; lb.innerHTML = `<button id="lbx" type="button" aria-label="Close">✕</button><button id="lbp" type="button" aria-label="Previous photo">‹</button><figure><img alt=""><figcaption></figcaption></figure><button id="lbn" type="button" aria-label="Next photo">›</button>`; document.body.append(lb);
let lbSet = [], lbI = 0;
const lbShow = i => { lbI = (i + lbSet.length) % lbSet.length; const s = lbSet[lbI]; lb.querySelector("img").src = s.src; lb.querySelector("figcaption").textContent = s.cap; $("#lbp").style.visibility = $("#lbn").style.visibility = lbSet.length > 1 ? "visible" : "hidden"; lb.hidden = false; };
document.addEventListener("click", e => { const im = e.target.closest("#gallery img, #hgallery img, .sc .sp img, .sfp img, .pph img, .pmp img, .ss img, .aph img"); if (!im) return;
  const gr = im.closest("#gallery,#hgallery"), grp = gr ? [...gr.querySelectorAll("img")] : [im]; lbSet = grp.map(x => ({ src: x.src, cap: x.alt })); lbShow(grp.indexOf(im)); });
lb.onclick = e => { if (e.target.id === "lbx" || e.target === lb) lb.hidden = true; else if (e.target.id === "lbp") lbShow(lbI - 1); else if (e.target.id === "lbn") lbShow(lbI + 1); };
document.addEventListener("keydown", e => { if (e.key === "Escape") lb.hidden = true; if (lb.hidden) return; if (e.key === "ArrowLeft") lbShow(lbI - 1); if (e.key === "ArrowRight") lbShow(lbI + 1); });
const up = document.createElement("button"); up.id = "up"; up.type = "button"; up.textContent = "↑"; up.setAttribute("aria-label", "Back to top"); up.hidden = true; document.body.append(up);
up.onclick = () => { window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); const b = $("#brandName"); if (b) b.focus({ preventScroll: true }); }; window.addEventListener("scroll", () => { up.hidden = window.scrollY < 300; });
const toast = tx => { const n = document.createElement("div"); n.className = "toast"; n.textContent = tx; document.body.append(n); setTimeout(() => n.remove(), 4500); };
/* dark / light switch (1 click, remembered) */
const root = document.documentElement; let st = null; try { st = localStorage.getItem("m2l-theme"); } catch (e) {}
if (st) root.dataset.theme = st;
$("#dm").onclick = () => { const cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); const n = cur === "dark" ? "light" : "dark"; root.dataset.theme = n; try { localStorage.setItem("m2l-theme", n); } catch (e) {} };
/* notifications */
let seen = 0; try { seen = +localStorage.getItem("m2l-seen") || 0; } catch (e) {}
const unread = Math.max(0, D.news.length - seen); if (unread) { $("#bd").textContent = unread; $("#bd").hidden = false; }
$("#bell").onclick = (e) => { e.stopPropagation(); const bp = $("#bp"); if (bp.hidden) { bp.innerHTML = (D.news.length ? D.news.map(n => `<div><small>${esc(n.date)}</small>${esc(n.text)}</div>`).join("") : `<div>No notifications yet.</div>`) + (D.updated ? `<div><small>Last updated</small>${esc(fmt(D.updated))}</div>` : ""); $("#qr").hidden = true; try { localStorage.setItem("m2l-seen", D.news.length); } catch (x) {} $("#bd").hidden = true; } bp.hidden = !bp.hidden; };
/* search */
const idxEls = [...document.querySelectorAll("main section")].flatMap(s => { const sn = (s.querySelector("h2") || { textContent: "Home" }).textContent; return [...s.querySelectorAll(".sc,.grid>.card,tbody tr,.pub,.nw,figure,li,.lead,.lead2,.nc,.rc,.pcard")].map(el => ({ el, sn, tx: el.textContent.replace(/\s+/g, " ").trim() })); }).filter(x => x.tx);
$("#q").oninput = () => { const q = $("#q").value.trim().toLowerCase(), box = $("#qr"); $("#bp").hidden = true; if (q.length < 2) { box.hidden = true; return; }
  const ws = q.split(/\s+/), hits = idxEls.filter(x => ws.every(w => x.tx.toLowerCase().includes(w)));
  box.innerHTML = hits.length ? hits.slice(0, 8).map((h, i) => { const k = h.tx.toLowerCase().indexOf(ws[0]), s = Math.max(0, k - 30); return `<a href="#" data-i="${idxEls.indexOf(h)}"><small>${esc(h.sn)}</small>${esc((s ? "…" : "") + h.tx.slice(s, s + 110))}</a>`; }).join("") + (hits.length > 8 ? `<div>+${hits.length - 8} more results, refine your search</div>` : "") : `<div>No results found.</div>`; box.hidden = false; };
$("#qr").onclick = (e) => { const a = e.target.closest("a[data-i]"); if (!a) return; e.preventDefault(); const el = idxEls[+a.dataset.i].el, host = el.closest("[data-p]"); $("#qr").hidden = true; if (host && host.hidden) { const P2 = { home: "home", about: "academic", research: "research", facilities: "facilities", meeting: "meeting", projects: "projects", publications: "publications", group: "group", teaching: "teaching", vacancy: "vacancies", gallery: "gallery", news: "news", contact: "contact", collaborators: "collaborators" }; location.hash = "#" + P2[host.dataset.p.split(" ")[0]]; } setTimeout(() => { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 2500); }, 120); };
document.addEventListener("click", (e) => { if (!e.target.closest(".sw")) $("#qr").hidden = true; if (!e.target.closest(".nb")) $("#bp").hidden = true; });
/* CV download */
const loadPdf = () => new Promise((res, rej) => { if (window.jspdf) return res(window.jspdf); const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = () => res(window.jspdf); s.onerror = rej; document.head.append(s); });
const clean = a => (a || []).filter(x => x && !String(x).includes("[Add"));
async function makeCV() {
  const { jsPDF } = await loadPdf(), doc = new jsPDF({ unit: "mm", format: "a4" }); let y = 18;
  const ln = (tx, sz = 10, b = false, gap = 1.2) => { doc.setFont("helvetica", b ? "bold" : "normal"); doc.setFontSize(sz); doc.splitTextToSize(String(tx), 174).forEach(l => { if (y > 281) { doc.addPage(); y = 18; } doc.text(l, 18, y); y += sz * 0.45; }); y += gap; };
  const sec = (h, arr) => { arr = clean(arr); if (!arr.length) return; y += 3; ln(h, 12, true, 1.5); arr.forEach(x => ln("• " + x, 10, false, 0.6)); };
  ln(p.name, 18, true, 1); ln(p.title, 11); ln(p.dept + ", " + p.inst, 10);
  ln([c.email, c.phone, (c.address || "").replace(/\n/g, ", ")].filter(Boolean).join(" | "), 9, false, 2);
  ln(p.intro, 10, false, 2);
  sec("Education", a.education); sec("Academic Positions", a.positions); sec("Responsibilities", a.responsibilities); sec("Memberships", a.memberships);
  sec("Research Areas", D.research.map(r => r.title + ": " + r.desc));
  sec("Projects", D.projects.map(r => [r.title, r.agency, r.dates, r.team && "Team: " + r.team].filter(Boolean).join(". ")));
  sec("Ph.D. Scholars (current)", D.currentScholars.map(r => [r.name, r.topic].filter(Boolean).join(": ")));
  sec("Ph.D. Theses Awarded", D.phdTheses.map(r => [r.name, r.title, r.year].filter(Boolean).join(". ")));
  sec("Publications", D.publications.map(r => [r.authors, r.title, r.venue, r.year].filter(Boolean).join(". ")));
  sec("Courses, Workshops & Training", a.training);
  return doc.output("blob");
}
$("#cvb").onclick = async () => { const b = $("#cvb"), old = b.textContent; b.disabled = true; b.textContent = "Preparing…";
  try { const dl = window.claude && await claude.use("downloads"); if (!dl) throw 0; const blob = p.cv ? await (await fetch(p.cv)).blob() : await makeCV(); await dl.save({ filename: p.name.replace(/[^A-Za-z0-9]+/g, "_") + "_CV.pdf", data: blob }); b.textContent = old; }
  catch (e) { b.textContent = "Download not available here"; setTimeout(() => b.textContent = old, 3000); } b.disabled = false; };

$("#menu").onclick = () => $("#nav").classList.toggle("open");
const closeDD = () => document.querySelectorAll("#navList .dd.open").forEach(x => { x.classList.remove("open"); x.querySelector(".dt").setAttribute("aria-expanded", "false"); });
document.querySelectorAll("#navList .dt").forEach(b => b.onclick = e => { e.stopPropagation(); const li = b.parentElement, open = !li.classList.contains("open"); closeDD(); li.classList.toggle("open", open); b.setAttribute("aria-expanded", open); });
document.addEventListener("click", closeDD);
$("#navList").onclick = e => { if (e.target.closest("a")) { $("#nav").classList.remove("open"); closeDD(); } };
const links = [...document.querySelectorAll("#navList a")];
const HP = { admin: "admin", sitemap: "sitemap", terms: "terms", privacy: "privacy", cookies: "cookies", home: "home", academic: "about", research: "research", facilities: "facilities", meeting: "meeting", projects: "projects", publications: "publications", group: "group", current: "group", staff: "group", former: "group", dissertations: "group", phd: "group", teaching: "teaching", vacancies: "vacancy", gallery: "gallery", news: "news", latest: "home", contact: "contact", collaborators: "collaborators" };
const route = () => { const h = decodeURIComponent(location.hash.slice(1)) || "home", pg = HP[h] || "home";
  document.querySelectorAll("[data-p]").forEach(el => el.hidden = !el.dataset.p.split(" ").includes(pg));
  links.forEach(l => l.classList.toggle("on", l.hash === "#" + h)); document.querySelectorAll("#navList .dd").forEach(dd => dd.classList.toggle("on", !!dd.querySelector("a.on")));
  const tg = document.getElementById(h); if (tg && !tg.hidden && !["group", "home"].includes(h) && ["current", "staff", "former", "dissertations", "phd"].includes(h)) tg.scrollIntoView(); else window.scrollTo(0, 0); };
window.addEventListener("hashchange", route); route();


/* India flag image instead of emoji / "IN" fallback letters */
const FLAG = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="7" fill="#FF9933"/><rect y="7" width="30" height="6" fill="#fff"/><rect y="13" width="30" height="7" fill="#138808"/><circle cx="15" cy="10" r="2.7" fill="none" stroke="#000080" stroke-width=".45"/><circle cx="15" cy="10" r="1.3" fill="none" stroke="#000080" stroke-width="2.4" stroke-dasharray=".1 .2403"/></svg>');
const flagify = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (w.currentNode.nodeValue.includes("\u{1F1EE}\u{1F1F3}")) L.push(w.currentNode);
  L.forEach(n => { const f = document.createDocumentFragment(); n.nodeValue.split("\u{1F1EE}\u{1F1F3}").forEach((t, i, a) => { f.append(t); if (i < a.length - 1) { const im = new Image(); im.src = FLAG; im.alt = "India"; im.className = "flag"; f.append(im); } }); n.replaceWith(f); }); };
flagify(document.body); new MutationObserver(() => flagify(document.body)).observe(document.body, { childList: true, subtree: true });
document.addEventListener("click", e => { const b = e.target.closest(".cpb"); if (!b) return; const t = b.previousElementSibling.textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("BibTeX copied"), () => toast("Copy failed, select the text manually")); });

/* email link, notification bar (home only), reading comfort, gallery buttons */
$("#hm").href = "mailto:" + c.email + "?subject=Enquiry%20from%20website";
{ const tk = $("#tk"), homeOn = () => { const h = document.querySelector('[data-p="home"]'); return !!h && !h.hidden && h.offsetParent !== null; };
  const sync = () => { if (tk) tk.hidden = !TK.length || !homeOn(); };
  addEventListener("hashchange", () => setTimeout(sync, 30)); setTimeout(sync, 30); }
{ const rc = $("#rc"), set = on => { document.documentElement.classList.toggle("ragged", on); rc.setAttribute("aria-pressed", on); try { localStorage.setItem("m2l-align", on ? "left" : "justify"); } catch (e) {} };
  let v = null; try { v = localStorage.getItem("m2l-align"); } catch (e) {} if (v === "left") set(true); rc.onclick = () => set(!document.documentElement.classList.contains("ragged")); }
{ const st = document.querySelector(".gstrip"); if (st) { const by = d => st.scrollBy({ left: d * st.clientWidth * .85, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  document.querySelector(".gprev").onclick = () => by(-1); document.querySelector(".gnext").onclick = () => by(1);
  st.addEventListener("keydown", e => { if (e.key === "ArrowRight") by(1); if (e.key === "ArrowLeft") by(-1); }); } }
