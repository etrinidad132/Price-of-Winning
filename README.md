# Price of Winning

A D3 visualization of what each of the 30 MLB clubs spent on payroll in 2019, and what each win cost them.

**Live:** https://etrinidad132.github.io/Price-of-Winning/

## Features

- Compare total payroll across MLB, by league, or by division
- Switch to cost per win for the same group of teams
- Hover over a logo to see the exact figure

## Built with

JavaScript, D3 7, Sass, and GitHub Pages. Data is from Baseball Prospectus and is stored in `data/`.

## Run it locally

```
npm install
npm run build
npm start
```

`npm run build` compiles the Sass in `src/styles` to `dist/main.css`, which GitHub Pages serves.
