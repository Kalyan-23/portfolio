# Krishna Kalyan Allampalli

[Visit my portfolio](https://krishna-kalyan.krishna-kaly-6516.chatgpt.site/) · [Explore the demos](https://krishna-kalyan.krishna-kaly-6516.chatgpt.site/#projects) · [Get in touch](https://krishna-kalyan.krishna-kaly-6516.chatgpt.site/#contact)

[![Krishna Kalyan Allampalli, software developer](worker/assets/portfolio.jpg)](https://krishna-kalyan.krishna-kaly-6516.chatgpt.site/)

I build full-stack applications and machine learning tools. This site lets you try the decisions behind eight of my projects, from preventing duplicate seat reservations to measuring the impact of low-rank adapters.

## Try it out

- **Finance NLP** — Explore the results of our Mistral 7B sentiment evaluation and change the LoRA rank to estimate adapter size.
- **Godavari Travels** — Choose a seat and see how the reservation state changes.
- **Text Summarizer** — Compare the sentences that four ranking methods select from a passage.
- **RoundCue** — Practice an interview answer and compare takes in your browser.

## Run locally

Use Node.js 24 and Bash. There are no npm dependencies.

```sh
npm run dev
```

Open [localhost:4173](http://localhost:4173). The development server runs on loopback, uses a temporary SQLite database, and disables email delivery and access to the private inbox. Restarting clears local test comments.

```sh
npm test
```

The tests build the Worker and exercise simulated submissions, access controls, project demos, the assistant and GitHub data handling. They use local fixtures and send no email.

## Design and implementation

| Area | Implementation |
| --- | --- |
| Interface | HTML, CSS and JavaScript modules with local fonts and SVG project art |
| Portrait | Canvas particles form my initials and return to the original photograph. Reduced motion is supported. |
| Demos | Modules load on demand. Interactive examples run in the browser. |
| Backend | A Worker serves the site, caches public GitHub activity and saves comments in D1. |
| Privacy | The production host authenticates the inbox owner. Visitor submissions, credentials and deployment settings stay out of this repository. |

The optional notification integration is disabled locally. Hosting requires a D1 binding named `DB`, the migrations in `drizzle/`, and a trusted authentication gateway that strips client-supplied identity headers. Do not use a static file server for the private inbox or comment endpoint.

The font licenses and icon credits are in [worker/assets](worker/assets/).
