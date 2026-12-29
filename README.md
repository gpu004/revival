# Revival

**Does old software still run?** Swing the hammer: **[revival-hammer.pages.dev](https://revival-hammer.pages.dev)**

[![385 old projects by release year, coloured by whether they still run](docs/screenshot.png)](https://revival-hammer.pages.dev)

I took 385 old projects, nearly all abandoned, and put each one back in the year it was released: that year's Linux, language and packages. I fixed nothing.

| Result | Projects |
|---|---:|
| Runs, main function tested | 261 |
| At least starts | 59 |
| Fails | 63 |
| Not really tested | 2 |

The most common reason for failing is that something the project downloads no longer exists.

## The rule

Each project gets one try, with no patches and no repairs. A person or an AI can get most old software running, but that measures the person. I wanted to measure the method.

## What's here

- [`results/projects.csv`](results/projects.csv): every project, with its version, result and cause of failure
- [`public/`](public/): the website, in plain HTML, CSS and JavaScript. `data.js` and `notes/` are generated from the results.

The commands and the end of each log are on the website. The scripts that ran the experiment aren't published yet.

To run the website locally:

```sh
python3 -m http.server 8791 --directory public
```

Then open http://localhost:8791.
