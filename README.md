# Homeschool GPA Calculator

Works out a homeschool high schooler's GPA for each year and overall, weighted and unweighted. Free, runs in the browser, nothing uploaded.

**Use it online:** https://yearbound.org/homeschool-gpa-calculator

![The GPA calculator with 9th and 10th grade courses entered](docs/screenshot.png)

## Features

- Courses grouped by year, 9th to 12th grade, with a GPA for each year and a cumulative GPA.
- Grades as letters or as percentages (the letter is worked out for you).
- A–F scale or a plus and minus scale.
- Optional weighted GPA for Honors, AP and dual enrollment courses; the unweighted GPA always shows too.
- Credits from 0.25 to 2.0 per course.
- Print a plain one-page summary.
- Undo after removing a course or starting over.

## How it works

- **Points:** A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0. On the plus and minus scale: A 4.0, A− 3.7, B+ 3.3, B 3.0,
  B− 2.7, C+ 2.3, C 2.0, C− 1.7, D+ 1.3, D 1.0, D− 0.7, F 0.
- **Percent to letter:** A–F uses 90 / 80 / 70 / 60. Plus and minus uses 93 A, 90 A−, 87 B+, 83 B, 80 B−, 77 C+, 73 C,
  70 C−, 67 D+, 63 D, 60 D−, below 60 F (a common split, not a universal standard). Decimals round half up, so 89.5 is 90.
- **GPA** = sum of (points × credits) ÷ sum of credits, over every course with a grade. F counts; courses without a
  grade don't.
- **Weighted:** Honors +0.5, AP +1.0, dual enrollment +0, +0.5 or +1.0 (your choice). No bonus on an F.
- **Cumulative GPA** is worked out over every course, not as an average of the yearly GPAs.
- All maths uses whole hundredths and rounds half up once, at the end, to two decimals.

The logic is in [`src/lib/`](src/lib) with tests in [`src/lib/gpa.test.ts`](src/lib/gpa.test.ts).

## Run it locally

```sh
npm install
npm run dev
npm test
```

Node 20 or newer. `npm run build` makes a static site in `dist/`.

## Privacy

Everything stays in your browser. Your courses are saved in `localStorage` on your device so they are there next
time; nothing is sent anywhere. There are no cookies, analytics or tracking. "Start over" clears the saved data.

## License

MIT. See [LICENSE](LICENSE). The Yearbound name and logo are not covered by the license.

## About

Made by Yearbound (https://yearbound.org), a homeschool planner and records app that's free to use for one child.

Other free tools:

- [homeschool-transcript-maker](https://github.com/Year-bound/homeschool-transcript-maker)
- [homeschool-attendance-sheet](https://github.com/Year-bound/homeschool-attendance-sheet)
- [homeschool-schedule-template](https://github.com/Year-bound/homeschool-schedule-template)
- [homeschool-letter-of-intent](https://github.com/Year-bound/homeschool-letter-of-intent)
- [homeschool-laws](https://github.com/Year-bound/homeschool-laws)
