# Yash Raj Sharma, portfolio

Software, built to order. The site is a coachbuilder's workshop: one car, formed from wire, panelled, polished and painted as you move through it.

Live: [my-portfolio-ten-tau-95.vercel.app](https://my-portfolio-ten-tau-95.vercel.app)

## Pages

| Page | What it does |
| --- | --- |
| `/` | The car is built in four steps while you scroll, then the work and the services |
| `/work` | A showroom of six products, each with its own paint. Every one has its own page |
| `/method` | Five steps with a 20-point checklist. Ticks stay on the device |
| `/build` | Shape and paint a car, name it, send the link or save a picture |
| `/commission` | Six questions that turn into a brief you can copy or mail |

## How it is made

Next.js, React, TypeScript, Tailwind CSS and three.js. The car has no model file: `src/scenes/body.ts` works out every surface from four numbers, and `src/scenes/car.ts` lights and paints it. The same numbers draw the blueprint in `src/components/drawing.tsx`.

The text is on the page before the 3D loads. Without WebGL there is a still picture, and with reduced motion nothing moves by itself. Nothing typed into the site is sent anywhere by the site.

Projects live in `src/data/projects.json`.

## Run it

```bash
npm ci
npm run dev
```

Before a pull request: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.

After changing the car, take new pictures for `public/stills` and `public/og`.
