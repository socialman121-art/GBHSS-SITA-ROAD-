# GBHSS Sita Road — Website

Government Boys Higher Secondary School, Sita Road, Sindh, Pakistan.

## Files
- `index.html` — all page content (Home, About, Principal, Staff, Classes, Timetable, Notices, Gallery, Contact)
- `style.css` — all styling
- `script.js` — all interactivity (menu, search, timetable filters, notices, gallery lightbox, contact form validation)
- `images/staff/` — put teacher & principal photos here (see naming used in index.html)
- `images/gallery/` — put school photos here (see naming used in index.html)

## How to edit content
Everything is plain text inside `index.html`. Search for `<!-- EDIT` comments —
they mark every spot meant to be replaced: staff names/subjects, class teacher
names, timetable rows, notices, gallery photos, phone/email/principal name.

To add a real photo, just add the image file to `images/staff/` or
`images/gallery/` with the filename already referenced in `index.html`
(e.g. `images/staff/teacher1.jpg`) — no code changes needed. Until a real
photo is added, a neutral icon placeholder shows automatically.

## How to host this for free
**GitHub Pages** (recommended):
1. Create a free GitHub account and a new repository (e.g. `gbhss-sita-road`).
2. Upload `index.html`, `style.css`, `script.js`, and the `images/` folder.
3. Go to the repo's Settings → Pages → set Source to "main" branch, root folder.
4. Your site will be live at `https://<your-username>.github.io/gbhss-sita-road/`.

Other free options that work the same way: Netlify Drop, Cloudflare Pages, or Vercel.

## Contact form note
The contact form validates input in the browser but does not send email on
its own (no paid service was used). To receive real messages for free,
sign up at Formspree (formspree.io) or Getform (getform.io) and set the
form's `action` attribute in `index.html` to the endpoint they give you.
