# GCSE Physics Equation Practice

A fully static, single-page website for GCSE Physics equation practice with randomised questions and worked solutions.

## Features

- ✅ **Professional Sidebar Layout** - Dark blue sidebar navigation with all topics
- ✅ **10 Physics Topics** - Covering density, speed, acceleration, forces, pressure, energy, power, electricity, waves, and moments
- ✅ **28 Question Types** - Multiple variations for each topic
- ✅ **Randomised Questions** - Different values every time using seeded RNG
- ✅ **Equation Filtering** - Select which specific equation types to practice
- ✅ **Toggle Equation Reference** - Show/hide equations at the top
- ✅ **Worked Solutions** - Step-by-step solutions rendered with KaTeX
- ✅ **GCSE-Friendly Marking** - Tolerance-based answer checking
- ✅ **URL-Based Sharing** - Share specific questions with seed parameters
- ✅ **Fully Static** - No backend, no database required

## Quick Start

1. Open `index.html` in a web browser, or
2. Start a local server:

```bash
python -m http.server 8000
```

Then navigate to `http://localhost:8000`

## Recent Updates

### UI Improvements
- Changed sidebar to dark blue (#0f172a) for a more professional look
- Added equation reference toggle button (📖) to show/hide equations
- Added equation type filtering in sidebar - select specific question types
- Removed share link feature
- Improved LaTeX rendering in solutions - no more scrolling needed
- Responsive design for mobile and desktop

### Navigation
- Sidebar remains visible at all times on desktop
- Click any topic to start practicing
- Active topic is highlighted in sidebar
- Filter panel appears below topics when a topic is selected

## File Structure

```
/index.html        → Single-page UI with sidebar layout
/style.css         → Professional styling with dark blue theme
/app.js            → UI logic, routing, filtering, state management
/solver.js         → Maths logic, variable generation, solutions
/questions.json    → Question templates grouped by topic
```

## How It Works

1. **Question Templates** - JSON file contains templates with variable ranges
2. **Seeded Random** - Generates consistent questions for given seeds
3. **Solver Functions** - Each question type has dedicated solving logic
4. **KaTeX Rendering** - Solutions displayed as textbook-quality maths
5. **Hash Routing** - URL structure: `#topic=density&seed=12345&question=dens_1`

## Customization

### Adding New Questions

Edit `questions.json` and add question objects following this structure:

```json
{
  "id": "example_1",
  "type": "example_calculate",
  "prompt": "Calculate X when Y = {y} and Z = {z}.",
  "vars": {
    "y": { "min": 1, "max": 10, "step": 1, "dp": 0 },
    "z": { "min": 0.1, "max": 1.0, "step": 0.1, "dp": 1 }
  },
  "solve_for": "x",
  "rounding": { "dp": 2 },
  "unit": "units"
}
```

Then add a solver function in `solver.js`:

```javascript
example_calculate: (vars) => ({
    answer: vars.y * vars.z,
    steps: [
        { latex: 'X = Y \\times Z' },
        { latex: `X = ${vars.y} \\times ${vars.z}` },
        { latex: `X = ${vars.y * vars.z}\\ \\text{units}` }
    ]
})
```

## Browser Support

Works in all modern browsers with ES6 support:
- Chrome/Edge 60+
- Firefox 60+
- Safari 12+

## Deployment

Can be hosted on any static hosting service:
- GitHub Pages
- Netlify
- Cloudflare Pages
- Vercel
- Any web server

No build process required - just upload the files!

## License

Free to use for educational purposes.
