# Rony Smith | Senior Full-Stack Engineer & AI Developer

A responsive, single-page portfolio for Rony Smith. The site presents full-stack engineering, AI focus areas, selected client work, and direct contact options.

## Page structure

- **Hero:** professional positioning, availability, specialties, and primary calls to action.
- **About and experience:** full-stack background and a clearly marked career-history placeholder.
- **Technical expertise:** engineering disciplines, with verification notes for tools that still need confirmation.
- **Selected work:** four existing client projects with live links and project-detail placeholders, with a separate technology illustration as the section background.
- **AI engineering:** stated focus areas and a placeholder for a verified AI case study.
- **Engineering philosophy and contact:** principles, email, Calendly, GitHub, and the contact form.

## Technology

This is a static site built with HTML, CSS, and vanilla JavaScript. It has no package installation or build step. The project carousel uses native horizontal scrolling and scroll snapping; the mobile menu and scroll behavior are implemented in `main.js`. Typography motion uses character-level hero and heading reveals, word reveals for supporting copy, magnetic hero letters, animated gradient accents, and a CSS-driven rotating focus line, triggered with `IntersectionObserver`. Fine-pointer interactions include magnetic navigation and buttons, a native-pointer glow halo, restrained project-card tilt and spotlight, technology-badge glow, and cursor-reactive experience borders. Canvas neural-network particles remain limited to the hero and About visuals; the hero also uses a Lottie signal animation with a static SVG fallback. Pointer effects are disabled for reduced-motion preferences and coarse/mobile pointers.

Google Fonts and the Lottie renderer are loaded from external CDNs; the hero animation has a static SVG fallback. The contact form submits to FormSubmit. These external services require an internet connection.

The portfolio screenshots, portrait, project-section illustration, and hero, experience, and AI section backgrounds use JPEGs in `src/optimized/`; the Lottie animation data is in `src/animations/`. The original images remain in their existing asset folders. The hero image is cropped to exclude the reference mockup's embedded text and navigation. The experience and AI Engineering sections use distinct, darkened image backdrops behind the live content and interactive visuals.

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
