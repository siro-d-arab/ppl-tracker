# PPL Tracker — 5's PRO + FSL

12-week Push/Pull/Legs strength tracker. All data is stored locally in your browser (no server, no account).

## Features

- All 12 weeks across 3 cycles, including deload weeks
- Auto-calculates working weights from your Training Maxes
- Log actual kg, reps, and notes per exercise
- Check off exercises as you go
- Weekly tracking (bodyweight, sleep, energy, joint pain)
- TM progression reminder at end of each cycle
- Export / import JSON backup
- Works on mobile

## Deploy to Vercel (free, 5 minutes)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "initial"
   # create a repo on github.com, then:
   git remote add origin https://github.com/YOUR_USERNAME/ppl-tracker.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com) → New Project
   - Import your GitHub repo
   - Click Deploy — that's it

3. **Your app is live** at `https://your-project.vercel.app`

## Run Locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Updating Training Maxes

After a clean cycle, go to **Settings** and update your TMs. All working weights recalculate instantly.

The increments are:
- Incline Press: +2.5 kg
- OHP: +2.0 kg  
- Squat: +5.0 kg
- Deadlift: +5.0 kg
