# Project Prompts

This file collates all prompts used to build **SG BusNow** in chronological order.

---

## Prompt 1 — Initial Frontend Build

> 1. Build me a singapore based bus application that tracks realtime bus arrival times and includes search bar to input bus stop code for quick access to arrival data and favourites functionality.
> 2. Build just the front end for now, i will establish an api connection later.

---

## Prompt 2 — Preview Troubleshooting

> Why cant i preview the app

---

## Prompt 3 — LTA DataMall Serverless Integration

> 1. Add a serverless connection that pulls data from LTA's datamall using the following endpoints: 
> 
> # Next buses at a stop (v3, the current version; refreshes every 20 seconds):
> https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=04121
> # To ask about one service only, add &ServiceNo=7
> 
> # Every request needs the header:  AccountKey: <LTA_ACCOUNT_KEY>
> 2. Store this in /api at project root level (not the src file)
> 3. Include a /health.ts and /busarrivals.ts within the same subfolder
> 4. Do not hardcode any key, i will input them manually

---

## Prompt 4 — Vercel Build Dependency Fix

> ```
> 10:18:00.936 Running build in Washington, D.C., USA (East) – iad1
> 10:18:00.937 Build machine configuration: 2 cores, 8 GB
> 10:18:01.095 Cloning github.com/whyyinsy/Buswhen (Branch: main, Commit: 296834a)
> 10:18:01.097 Previous build caches not available.
> 10:18:01.385 Cloning completed: 289.000ms
> 10:18:02.730 Running "vercel build"
> 10:18:02.745 Vercel CLI 66.6.0
> 10:18:03.768 Installing dependencies...
> 10:18:04.555 npm warn Unknown env config "cache-dir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
> 10:18:20.927 npm error code ERESOLVE
> 10:18:20.928 npm error ERESOLVE could not resolve
> 10:18:20.928 npm error
> 10:18:20.929 npm error Found: esbuild@0.25.12
> 10:18:20.929 npm error node_modules/esbuild
> 10:18:20.929 npm error   dev esbuild@"^0.25.0" from the root project
> 10:18:20.929 npm error
> 10:18:20.929 npm error Could not resolve dependency:
> 10:18:20.929 npm error peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
> 10:18:20.929 npm error node_modules/vite
> 10:18:20.929 npm error   vite@"^8.3.0" from the root project
> 10:18:20.929 npm error   peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
> 10:18:20.929 npm error   node_modules/@tailwindcss/vite
> 10:18:20.930 npm error     @tailwindcss/vite@"^4.3.3" from the root project
> 10:18:20.930 npm error   1 more (@vitejs/plugin-react)
> 10:18:20.930 npm error
> 10:18:20.930 npm error Conflicting peer dependency: esbuild@0.28.2
> 10:18:20.930 npm error node_modules/tsx/node_modules/esbuild
> 10:18:20.930 npm error   peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
> 10:18:20.930 npm error   node_modules/vite
> 10:18:20.930 npm error     vite@"^8.3.0" from the root project
> 10:18:20.930 npm error     peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
> 10:18:20.930 npm error     node_modules/@tailwindcss/vite
> 10:18:20.930 npm error       @tailwindcss/vite@"^4.3.3" from the root project
> 10:18:20.930 npm error     1 more (@vitejs/plugin-react)
> 10:18:20.930 npm error
> 10:18:20.930 npm error Fix the upstream dependency conflict, or retry this command with --force or --legacy-peer-deps to accept an incorrect (and potentially broken) dependency resolution.
> 10:18:20.930 npm error
> 10:18:20.930 npm error
> 10:18:20.930 npm error For a full report see:
> 10:18:20.930 npm error /vercel/.npm/_logs/2026-11-27T02_18_04_039Z-eresolve-report.txt
> 10:18:20.933 npm error A complete log of this run can be found in: /vercel/.npm/_logs/2026-11-27T02_18_04_039Z-debug-0.log
> 10:18:20.986 Error: [BUILD_UTILS_SPAWN_1] Command "npm install" exited with 1
> ```

---

## Prompt 5 — Prompt Collation

> Collate all prompts and storethem in PROMPTS.md file
