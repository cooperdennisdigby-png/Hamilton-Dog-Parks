# Hamilton Dog Parks

A volunteer community guide for dog owners in Hamilton, Ontario: leash-free parks on a map by ward, pet-friendly patios, vets, spay and neuter help, dog licences, your city councillor, City Hall news, emergency contacts, a newsletter and ways to give.

Founded by Vanessa. Intended web address: **hamiltondogparks.ca**

## What's in this folder

| File | What it does |
|---|---|
| `index.html` | The page itself |
| `styles.css` | Colours, fonts and layout |
| `app.js` | The map, menus, search and other interactive parts |
| `data.js` | Parks, vets, patios, councillors and site settings (social links, etc.) |
| `news.json` | Items for the news ticker under the header |
| `og-image.png` | The preview picture shown when the site is shared on social media |
| `photos/` | Banner photo and founder photo |

It is a plain website (no build step), so it can be hosted anywhere, including free on GitHub Pages.

## Publish it with GitHub Pages

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then click **Save**.
4. After a minute or two the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Use the hamiltondogparks.ca domain (later)

1. Buy or open the domain at your registrar (for example GoDaddy, Namecheap, or a Canadian registrar for .ca).
2. In **Settings → Pages → Custom domain**, type `hamiltondogparks.ca` and click **Save**. GitHub adds a `CNAME` file for you.
3. At your registrar, add the DNS records GitHub lists in its guide: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
4. Once it works, tick **Enforce HTTPS**.

## Editing

Most content (parks, vets, patios, social links) lives in `data.js`. You can edit any file right on GitHub: open it, click the pencil icon, make the change, then click **Commit changes**. The live site updates within a few minutes.
