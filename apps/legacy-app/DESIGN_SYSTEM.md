# KodNest Premium Build System

**Design System v1.0** — Calm, intentional, coherent. One mind.

---

## 1. Design Philosophy

- **Calm** — No visual noise. Breathing room.
- **Intentional** — Every element has a purpose. No decoration for its own sake.
- **Coherent** — Same rules everywhere. No drift between pages or components.
- **Confident** — Clear hierarchy, decisive typography, restrained color.

**Out of scope:** Flashy, loud, playful, hackathon-style. No gradients, glassmorphism, neon colors, or animation noise.

---

## 2. Color System

**Maximum 4 colors across the entire system.**

| Role        | Hex       | Usage |
|------------|-----------|--------|
| Background | `#F7F6F3` | Page and card backgrounds (off-white) |
| Primary text | `#111111` | Headings, body copy, primary UI text |
| Accent     | `#8B0000` | Primary actions, key links, emphasis |
| Success    | Muted green | Success states, confirmations |
| Warning    | Muted amber | Warnings, caution (counts as one semantic tint) |

- **Success:** Use a muted green (e.g. `#2D5A3D` or equivalent). No bright lime.
- **Warning:** Use a muted amber (e.g. `#8B6914` or equivalent). No bright yellow.
- No additional palette colors. Grays derived from primary text where needed (e.g. borders, secondary text).

---

## 3. Typography

### Headings
- **Font:** Serif. Large, confident, generous letter-spacing and spacing.
- **Scale:** Clear hierarchy (e.g. one main headline size, one subhead size). No random sizes.
- **No decorative or novelty fonts.**

### Body
- **Font:** Clean sans-serif.
- **Size:** 16–18px for body copy.
- **Line height:** 1.6–1.8.
- **Measure:** Max width 720px for text blocks. Never full-width long-form text.

### Rules
- No decorative fonts. No random font sizes. Sizes must come from a defined scale.

---

## 4. Spacing System

**Single scale. No arbitrary values.**

| Token | Value |
|-------|--------|
| `space-1` | 8px |
| `space-2` | 16px |
| `space-3` | 24px |
| `space-4` | 40px |
| `space-5` | 64px |

**Rule:** Never use values such as 13px, 27px, 33px. Whitespace is part of the design. Use only the scale above.

---

## 5. Global Layout Structure

Every page follows this structure, in order, from top to bottom:

1. **Top Bar**
2. **Context Header**
3. **Primary Workspace + Secondary Panel** (main content row)
4. **Proof Footer**

### 5.1 Top Bar
- **Left:** Project name.
- **Center:** Progress indicator — "Step X / Y".
- **Right:** Status badge: one of **Not Started** | **In Progress** | **Shipped**.
- Full-width, single row. No extra decoration.

### 5.2 Context Header
- **Headline:** Large serif, one line when possible.
- **Subtext:** One line. Clear purpose. No hype language.
- Establishes context only. No marketing copy here.

### 5.3 Primary Workspace (≈70% width)
- Where the main product interaction happens.
- Clean cards, predictable components. No crowding.
- Uses spacing scale and component rules consistently.

### 5.4 Secondary Panel (≈30% width)
- **Step explanation** — Short.
- **Copyable prompt box** — For prompts or code.
- **Actions:** Copy, Build in Lovable, It Worked, Error, Add Screenshot.
- Calm styling. Same borders and padding as rest of system.

### 5.5 Proof Footer (persistent bottom section)
- **Checklist style:**
  - □ UI Built
  - □ Logic Working
  - □ Test Passed
  - □ Deployed
- Each checkbox requires user proof input.
- Sticky or persistent at bottom of viewport or content.

---

## 6. Component Rules

### Buttons
- **Primary:** Solid deep red (`#8B0000`). One primary per context when possible.
- **Secondary:** Outlined (border same as accent, transparent fill).
- **Same hover effect** on all buttons (e.g. slight darkening or opacity change).
- **Same border radius** everywhere (define one radius token, e.g. 6px or 8px).

### Inputs
- Clean borders. No heavy shadows.
- Clear focus state (e.g. border color change to accent).
- Height and padding from spacing scale.

### Cards
- Subtle border. No drop shadows.
- Balanced padding from spacing scale (e.g. 24px).

### General
- One hover treatment. One border radius. No mixing of styles across similar components.

---

## 7. Interaction Rules

- **Transitions:** 150–200ms, ease-in-out.
- **No bounce.** No parallax. No decorative motion.
- Use for: focus states, hover states, panel open/close. Keep minimal.

---

## 8. Error & Empty States

### Errors
- Explain **what went wrong** and **how to fix it**.
- Never blame the user. Tone: helpful and neutral.

### Empty states
- Provide a **next action** (e.g. "Add your first item" with a clear button or link).
- Never leave a dead, unexplained blank area.

---

## 9. Summary

- **Colors:** 4 max (background, primary text, accent, success/warning as muted).
- **Typography:** Serif headlines, sans body, 16–18px, 1.6–1.8 line-height, 720px max for text.
- **Spacing:** 8, 16, 24, 40, 64px only.
- **Layout:** Top Bar → Context Header → Workspace + Panel → Proof Footer.
- **Components:** Primary = solid accent, Secondary = outline; same hover and radius.
- **Motion:** 150–200ms ease-in-out only.

Everything must feel like one mind designed it. No visual drift.
