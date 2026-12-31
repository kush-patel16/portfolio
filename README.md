# Kush Patel — Portfolio

My personal portfolio: the tools I have built, how they work, and how to reach me.

**Live site:** https://kep-ebon.vercel.app

Built with Next.js, React, TypeScript and Tailwind CSS, and hosted on Vercel.

## What is on it

- **Home page:** an introduction, my three tools, how each one works, the n8n automation behind the support bot, more projects, and a contact form.
- **A page for each tool** with its features, how to get it, and screenshots:
  [TokenPilot](https://kep-ebon.vercel.app/tools/tokenpilot),
  [IPO Lens](https://kep-ebon.vercel.app/tools/ipo-lens) and
  [AI Support Bot](https://kep-ebon.vercel.app/tools/ai-support-bot).
- **A 3D robot** that follows the cursor and walks down the page as you scroll.
- **Seasons:** the site changes with the visitor's weather and date (summer, winter or monsoon). A small button in the bottom-right corner switches the effects off.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

1. Download the code and go into the folder:

   ```bash
   git clone https://github.com/kush-patel16/portfolio.git
   cd portfolio
   ```

2. Install what it needs (once):

   ```bash
   npm install
   ```

3. Start it:

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 in your browser. The page updates by itself when you save a file.

To stop it, press `Ctrl + C` in the terminal.

## Change the content

Almost all the wording lives in two files. You do not need to touch the layout code to change text.

| I want to change… | Edit this file |
| --- | --- |
| My name, headline, intro, About text, skills, email, WhatsApp, LinkedIn, GitHub | `app/site.ts` (the `site` block at the top) |
| A tool's card on the home page: summary, three points, steps, tags, links | `app/site.ts` (the `projects` list) |
| The "More on GitHub" cards | `app/site.ts` (the `moreRepos` list) |
| The n8n automation section | `app/site.ts` (the `automation` block) |
| A tool's own page: why it is useful, full feature list, how to get it, screenshots | `app/tool-details.ts` |
| What the robot says in each section | `app/buddy.tsx` (the `LINES` list at the top) |
| The example messages in the animated workflow | `app/workflow-demo.tsx` (the `runs` list at the top) |

### Replace a screenshot

1. Put the new picture in `public/projects/`.
2. Give it the **same file name** as the one it replaces (for example `ipo-lens.png`).
3. Save. No code change is needed.

### Add a new tool

1. Add its screenshots to `public/projects/`.
2. In `app/site.ts`, copy one entry in the `projects` list and change it. Give it a new `slug`, for example `my-tool`.
3. In `app/tool-details.ts`, add an entry with that same slug.
4. Copy the folder `app/tools/ipo-lens/` to `app/tools/my-tool/` and change `"ipo-lens"` to `"my-tool"` in both places inside its `page.tsx`.

The new tool then appears on the home page and gets its own page at `/tools/my-tool`.

## Preview a season

The site picks a season by itself. To see a particular one, add this to the end of the address:

| Season | Address |
| --- | --- |
| Summer | `?season=summer` |
| Winter | `?season=winter` |
| Monsoon | `?season=monsoon` |

For example: http://localhost:3000/?season=monsoon

How a season is chosen: rain where the visitor is shows monsoon, snow or frost shows winter, heat of 32°C or more shows summer. Otherwise the calendar decides. For India that is summer from March to June, monsoon from July to September and winter from October to February.

On your own computer only the calendar is used. The weather lookup works on the live site, where Vercel provides the visitor's rough location.

## The contact form

The form emails each message to the address set as `email` in `app/site.ts`, using [Resend](https://resend.com).

- **On the live site** it needs one secret called `RESEND_API_KEY`, saved in the Vercel project. To set or replace it:

  ```bash
  vercel env add RESEND_API_KEY --environment production
  ```

  Choose **Secret**, paste the key when asked, then deploy again.

- **On your own computer** the form does not send. It shows a note saying so. This is expected, because the key exists only on Vercel.

Never put the key in a file in this folder or in a commit.

## Check your changes

```bash
npm run lint                          # looks for mistakes in the code
node --test app/season-theme.test.ts  # tests the season-picking rules
npm run build                         # makes sure the whole site builds
```

Run these before publishing. If all three finish without errors, the site is safe to deploy.

## Publish

1. Put the new version on the live site:

   ```bash
   vercel deploy --prod
   ```

2. Save the code to GitHub:

   ```bash
   git add -A
   git commit -m "Describe what changed"
   git push
   ```

Pushing to GitHub does not update the live site on its own. Step 1 does that.

## Where things are

| Path | What it is |
| --- | --- |
| `app/page.tsx` | The home page layout |
| `app/site.ts` | The home page's text and links |
| `app/tool-details.ts` | The text for each tool's page |
| `app/tools/` | The three tool pages and the layout they share |
| `app/buddy.tsx` | The 3D robot: its body, outfits, walk and staircase |
| `app/season.tsx`, `app/season-theme.ts` | The seasonal effects and the rules that pick a season |
| `app/api/season/route.ts` | Looks up the visitor's weather |
| `app/workflow-demo.tsx` | The animated n8n workflow |
| `app/contact-form.tsx`, `app/actions.ts` | The contact form and the code that sends the email |
| `app/globals.css` | Colours, animations and all custom styling |
| `public/projects/` | Screenshots of the tools |

## Contact

- Portfolio: https://kep-ebon.vercel.app
- LinkedIn: https://in.linkedin.com/in/kush-kaneria
