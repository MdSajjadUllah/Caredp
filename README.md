# CARE-DP website

A simple website that explains CARE-DP: federated learning for chest X-rays with differential privacy, fairness and small uploads.

The site is fully static. There is no backend, no model file and no patient data. Every number comes from the recorded experiment results (126 runs), turned into small JSON files in `src/data/`.

## Pages

| Page | What it shows |
| --- | --- |
| `/` Research | The full work in order: 1 Topic, 2 Research gap, 3 Contributions, 4 Methodology (diagram), 5 Results, 6 Conclusion |
| `/results/` | All result charts: privacy, upload size, fairness, accuracy, explanations, second dataset |
| `/portal/` | Hospital portal demo: how a hospital admin prepares data, checks settings, trains with the other hospitals and gets a report |

## Run it on your computer (VS Code)

1. Install **Node.js 20 LTS or newer** from <https://nodejs.org>, **Git** from <https://git-scm.com> and **VS Code** from <https://code.visualstudio.com>.
2. Unzip this folder. In VS Code choose **File → Open Folder…** and open it.
3. Open a terminal (**Terminal → New Terminal**) and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open <http://localhost:3000>. Changes you save appear right away.
5. To test the same build Vercel will make:

   ```bash
   npm run build      # creates the static site in ./out
   npm start          # serves ./out at http://localhost:3000
   ```

## Put it on GitHub

Create an empty repository at <https://github.com/new> (no README), then run:

```bash
git init
git add .
git commit -m "CARE-DP website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/caredp-web.git
git push -u origin main
```

If you already pushed the earlier version, just run `git add .`, `git commit -m "Simpler site"` and `git push`.

## Deploy on Vercel

1. Sign in at <https://vercel.com> with GitHub.
2. **Add New… → Project**, choose the repository, press **Import**.
3. Keep the detected settings (Next.js) and press **Deploy**.

Every later `git push` updates the live site automatically.

## Editing

- Site name and short description: `src/lib/site.ts`
- Page text: `src/app/page.tsx` (Research), `src/app/results/page.tsx`, `src/components/HospitalPortal.tsx` (portal)
- Diagram: `src/components/MethodDiagram.tsx` (the downloadable PNG is `public/images/methodology-diagram.png`)
- Colours: `tailwind.config.ts`. Privacy is blue, fairness is pink-purple, upload size is green.

## Regenerating the data (only if results change)

Requires Python 3 with `pandas` and `numpy`:

```bash
python scripts/build_data.py
```

## Data credit

NIH ChestX-ray14 (NIH Clinical Center; Wang et al., CVPR 2017) and CheXpert (Stanford; Irvin et al., AAAI 2019). CheXpert images are not included. No patient identifiers are shown. Research prototype, not for diagnosis.

## Tech

Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 3, Recharts 3.
