# Rony Smith | Senior Full-Stack Engineer & AI Developer

A responsive, single-page portfolio for Rony Smith. The site presents full-stack engineering, AI focus areas, selected client work, and direct contact options.

## Page structure

- **Hero:** professional positioning, availability, specialties, and primary calls to action.
- **About and experience:** full-stack background and a clearly marked career-history placeholder.
- **Technical expertise:** engineering disciplines, with verification notes for tools that still need confirmation.
- **Selected work:** four existing client projects with live links and project-detail placeholders.
- **AI engineering:** stated focus areas and a placeholder for a verified AI case study.
- **Engineering philosophy and contact:** principles, email, Calendly, GitHub, and the contact form.

## Technology

This is a static site built with HTML, CSS, and vanilla JavaScript. It has no package installation or build step. The project carousel uses native horizontal scrolling and scroll snapping; the mobile menu and scroll behavior are implemented in `main.js`.

Google Fonts are loaded from Google Fonts. The contact form submits to FormSubmit. These external services require an internet connection.

The portfolio screenshots and portrait use compressed JPEGs in `src/optimized/`; the original images remain in their existing asset folders.

## Preview locally

Open `index.html` in a browser, or serve the project root with any static file server. For example:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Contact

- Email: [ronysmith@gmail.com](mailto:ronysmith@gmail.com)
- Schedule a conversation: [Calendly](https://calendly.com/smithrony0619/)
- GitHub: [github.com/RonySmith0619](https://github.com/RonySmith0619)

## Content verification before publishing

Replace the visible placeholders in `index.html` with verified employment history, project roles, engineering challenges, technology stacks, and outcomes. Confirm each listed tool before presenting it as expertise. No company, project result, AI implementation, or technology should be inferred from a project screenshot or client description.

## Deployment

Deploy the repository root to a static host; there is no build command. The target portfolio URL is [ronysmith.vercel.app](https://ronysmith.vercel.app/). This repository also contains a `CNAME` for `v1.vinodjangid.site`; confirm the intended hosting provider and primary domain before changing deployment configuration.

## License

This project is released under the MIT License. See [LICENSE](./LICENSE).
