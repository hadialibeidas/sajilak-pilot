/* SAJILAK colour system — three directions as complete semantic token sets.
   Every value here is measured by color.html with the WCAG 2.2 relative-luminance formula.
   Status hover/active are derived by one written rule (see DERIVE) so they can be rebuilt in CSS with color-mix(). */
window.CS = (() => {
  const st = (fg, bg, border, icon) => ({ fg, bg, border, icon });
  const DIRS = {
    A: {
      name: 'Calm Clinical', code: 'A',
      concept: 'Cool white paper, a soft medical blue and a restrained green. Quiet, exact, clinical without the hospital-system look.',
      rationale: 'Plays to the strongest convention in health: a single clear blue for action, cool neutrals for data. Lowest learning cost; risk is that it looks like every other health app.',
      type: { display: 'Inter 600', text: 'Inter / IBM Plex Sans Arabic 400–500', data: 'Inter tabular figures' },
      light: {
        'brand-primary': '#2B66A8', 'brand-primary-hover': '#235792', 'brand-primary-active': '#1C477A', 'brand-secondary': '#2F7A5D', 'brand-accent': '#5B4C9A',
        'background-primary': '#F6F8FA', 'background-secondary': '#EDF1F5', 'background-tertiary': '#E2E8EF', 'background-inverse': '#17222E',
        'surface-primary': '#FFFFFF', 'surface-secondary': '#F3F6F9', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#17222E7A', 'surface-disabled': '#E6EBF0',
        'text-primary': '#18232F', 'text-secondary': '#4A5866', 'text-tertiary': '#5E6B78', 'text-inverse': '#FFFFFF', 'text-disabled': '#717C88', 'text-link': '#1F5FA8',
        'border-subtle': '#E1E6EC', 'border-default': '#CBD3DC', 'border-strong': '#7D8B99', 'border-focus': '#1F5FA8',
        success: st('#1E6B46', '#E6F3EC', '#9CCBB2', '#2A7F55'), warning: st('#8A4B00', '#FFF3E0', '#F0C27F', '#A65A00'),
        error: st('#A1271F', '#FDECEA', '#EDA9A3', '#BF3328'), information: st('#1F5FA8', '#E8F0FA', '#A9C4E6', '#2B66A8'),
        chart: ['#2B66A8', '#25224F', '#542F1C', '#A4466D', '#987B52']
      },
      dark: {
        'brand-primary': '#7FB2EC', 'brand-primary-hover': '#9CC4F1', 'brand-primary-active': '#B6D4F5', 'brand-secondary': '#7CCBA6', 'brand-accent': '#B9A9F0',
        'background-primary': '#0F1720', 'background-secondary': '#141E29', 'background-tertiary': '#1B2733', 'background-inverse': '#F3F6F9',
        'surface-primary': '#17212C', 'surface-secondary': '#1D2935', 'surface-elevated': '#223040', 'surface-overlay': '#000000A6', 'surface-disabled': '#26323F',
        'text-primary': '#E7EDF3', 'text-secondary': '#AEBBC8', 'text-tertiary': '#95A3B1', 'text-inverse': '#0F1720', 'text-disabled': '#6E7B88', 'text-link': '#8DBDF2',
        'border-subtle': '#243140', 'border-default': '#33424F', 'border-strong': '#74848F', 'border-focus': '#8DBDF2',
        success: st('#8FD6B0', '#10291D', '#2E6B4C', '#6CC596'), warning: st('#F5C07A', '#2C1D08', '#7A5216', '#E8A64A'),
        error: st('#FFA39B', '#33130F', '#8A3029', '#F2837A'), information: st('#9CC7F4', '#10233A', '#2D5683', '#7FB2EC'),
        chart: ['#7FB2EC', '#C3D6DF', '#E0C7A3', '#B4748F', '#825EC9']
      }
    },
    B: {
      name: 'Human-centred Healthcare', code: 'B',
      concept: 'The Record Book: warm paper, pen-ink navy, one sage green, a muted plum reserved for the AI assistant. A personal health notebook, not a clinic.',
      rationale: 'Warm neutrals and a book serif separate SAJILAK from cold-blue health apps while the ink-navy action colour keeps it serious. This is close to the palette already live in the prototype, which is a bias to declare, not a reason to choose it.',
      type: { display: 'Noto Naskh Arabic 600 / Newsreader 500 (headings only)', text: 'IBM Plex Sans Arabic / Inter 400–500', data: 'Inter tabular figures' },
      light: {
        'brand-primary': '#1F3A5F', 'brand-primary-hover': '#192F4D', 'brand-primary-active': '#13243B', 'brand-secondary': '#2E6B52', 'brand-accent': '#6B4C7A',
        'background-primary': '#F3EEE4', 'background-secondary': '#ECE5D8', 'background-tertiary': '#E3DACB', 'background-inverse': '#1B2430',
        'surface-primary': '#FBF8F2', 'surface-secondary': '#F6F1E8', 'surface-elevated': '#FFFDF9', 'surface-overlay': '#1B24307A', 'surface-disabled': '#E6E0D5',
        'text-primary': '#1B2430', 'text-secondary': '#585F69', 'text-tertiary': '#5F656D', 'text-inverse': '#FBF8F2', 'text-disabled': '#79746C', 'text-link': '#24548A',
        'border-subtle': '#E4DCCD', 'border-default': '#D2C7B4', 'border-strong': '#857D70', 'border-focus': '#1F3A5F',
        success: st('#24573F', '#E3ECE5', '#A7C4B2', '#2E6B52'), warning: st('#7A4100', '#F7EAD3', '#DDB57A', '#8F4C00'),
        error: st('#8E2A23', '#F6E3DF', '#DDA39B', '#A3322A'), information: st('#1F3A5F', '#E4E8EE', '#AEBBCD', '#2E5378'),
        chart: ['#1F3A5F', '#46332A', '#93586C', '#4675A4', '#938958']
      },
      dark: {
        'brand-primary': '#A9C1E4', 'brand-primary-hover': '#BFD1EB', 'brand-primary-active': '#D2DFF1', 'brand-secondary': '#93CDB1', 'brand-accent': '#CDB3DA',
        'background-primary': '#13161B', 'background-secondary': '#171B21', 'background-tertiary': '#1E232B', 'background-inverse': '#EDE6D8',
        'surface-primary': '#1B1F26', 'surface-secondary': '#20252D', 'surface-elevated': '#262C35', 'surface-overlay': '#000000A6', 'surface-disabled': '#2A2F37',
        'text-primary': '#EDE6D8', 'text-secondary': '#B3AC9F', 'text-tertiary': '#9C968B', 'text-inverse': '#13161B', 'text-disabled': '#87827A', 'text-link': '#A9C1E4',
        'border-subtle': '#262B33', 'border-default': '#343A44', 'border-strong': '#7A746B', 'border-focus': '#A9C1E4',
        success: st('#93CDB1', '#182A21', '#3B6B53', '#7FBF9F'), warning: st('#F2B266', '#2B1F0F', '#7A5626', '#E09A45'),
        error: st('#FF968C', '#31181A', '#84403B', '#EF7F76'), information: st('#A9C1E4', '#1A2436', '#3E5677', '#8FAAD3'),
        chart: ['#A9C1E4', '#E3DDBF', '#B49974', '#5E8BC9', '#BF698D']
      }
    },
    C: {
      name: 'Premium Health Technology', code: 'C',
      concept: 'Deep blue on refined white, blue-grey structure, a restrained teal, indigo for the AI. Precise, private, engineered.',
      rationale: 'Signals security and technical competence, suits dense data and charts. Risk: cool and corporate, closer to fintech than to care.',
      type: { display: 'Inter 650, tight tracking (Latin) / IBM Plex Sans Arabic 600', text: 'Inter / IBM Plex Sans Arabic 400', data: 'Inter tabular figures' },
      light: {
        'brand-primary': '#0B3D7A', 'brand-primary-hover': '#093266', 'brand-primary-active': '#072851', 'brand-secondary': '#0F6E73', 'brand-accent': '#4F46A8',
        'background-primary': '#F7F8FA', 'background-secondary': '#EEF0F4', 'background-tertiary': '#E3E7ED', 'background-inverse': '#0C1622',
        'surface-primary': '#FFFFFF', 'surface-secondary': '#F5F6F8', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#0C16227A', 'surface-disabled': '#E7EAEF',
        'text-primary': '#0E1726', 'text-secondary': '#4B5565', 'text-tertiary': '#5D6676', 'text-inverse': '#FFFFFF', 'text-disabled': '#7F8794', 'text-link': '#0B4A8F',
        'border-subtle': '#E4E7EC', 'border-default': '#CDD2DA', 'border-strong': '#7A8393', 'border-focus': '#0B4A8F',
        success: st('#176B4D', '#E7F4EE', '#9FD0BA', '#1A7D59'), warning: st('#8A4600', '#FFF4E5', '#F2C690', '#A85600'),
        error: st('#B42318', '#FEF0EE', '#F4B4AD', '#C8291D'), information: st('#0B4A8F', '#EAF2FB', '#A8C6EA', '#1460B4'),
        chart: ['#0B3D7A', '#544B1C', '#793451', '#4685A4', '#819852']
      },
      dark: {
        'brand-primary': '#7EAEF0', 'brand-primary-hover': '#9BC1F3', 'brand-primary-active': '#B7D3F6', 'brand-secondary': '#5FC9C6', 'brand-accent': '#A9A2F0',
        'background-primary': '#0A0F17', 'background-secondary': '#0E1520', 'background-tertiary': '#141C28', 'background-inverse': '#F1F4F8',
        'surface-primary': '#121A26', 'surface-secondary': '#172030', 'surface-elevated': '#1C2738', 'surface-overlay': '#000000B3', 'surface-disabled': '#222C3A',
        'text-primary': '#EEF2F7', 'text-secondary': '#A9B4C3', 'text-tertiary': '#8E99A9', 'text-inverse': '#0A0F17', 'text-disabled': '#6F7B8C', 'text-link': '#8CB8F0',
        'border-subtle': '#1E2838', 'border-default': '#2B3749', 'border-strong': '#6E7B8C', 'border-focus': '#8CB8F0',
        success: st('#7DDBB0', '#0D261C', '#2A6B4F', '#57C996'), warning: st('#F7BE70', '#2A1C08', '#7C5416', '#E9A13F'),
        error: st('#FF9E94', '#2F1210', '#8C2F27', '#F47A6E'), information: st('#8CB8F0', '#0E2138', '#2C5486', '#6FA2EA'),
        chart: ['#7EAEF0', '#C3D6DF', '#E0C7A3', '#B4748F', '#675EC9']
      }
    }
  };

  // Usage and restrictions, shared by all directions
  const META = {
    'brand-primary': ['Primary buttons, selected states, the one action per screen', 'Never for body text on tinted surfaces; never for status'],
    'brand-primary-hover': ['Pointer hover on primary controls', 'Not a resting colour'],
    'brand-primary-active': ['Pressed state', 'Not a resting colour'],
    'brand-secondary': ['Secondary brand marks, progress fills, “done” ticks paired with an icon', 'Never the only sign that a result is normal'],
    'brand-accent': ['The AI assistant only: its icon, label and outline', 'Not decorative; not for status'],
    'background-primary': ['App canvas behind cards and lists', 'Not inside cards'],
    'background-secondary': ['Grouped sections, segmented control track', '—'],
    'background-tertiary': ['Skeleton loading blocks, tab tracks', 'Never behind body text longer than a label'],
    'background-inverse': ['Toasts, the next-step hero card', 'Text on it must use text-inverse'],
    'surface-primary': ['Cards, sheets, lists, reading surfaces for records', '—'],
    'surface-secondary': ['Nested rows, table zebra, input fill', '—'],
    'surface-elevated': ['Menus and dialogs above other surfaces', 'Elevation is shown by border + this, not by heavy shadow'],
    'surface-overlay': ['Scrim behind sheets and dialogs (alpha)', 'Not a surface for content'],
    'surface-disabled': ['Disabled control fill', 'Keep its label readable (text-disabled ≥ 3:1 target)'],
    'text-primary': ['Body text, values, headings', '—'],
    'text-secondary': ['Supporting text, metadata, units', 'Not for anything a person must read to stay safe'],
    'text-tertiary': ['Timestamps, captions, placeholders', 'Still ≥ 4.5:1; never fainter'],
    'text-inverse': ['Text on brand-primary and background-inverse', '—'],
    'text-disabled': ['Labels of disabled controls', 'WCAG exempts disabled controls; we still target ≥ 3:1 so the label stays legible'],
    'text-link': ['Inline links, always underlined', 'Never colour-only; underline is mandatory'],
    'border-subtle': ['Hairline dividers between rows', 'Decorative only; never a control boundary'],
    'border-default': ['Card outlines', 'Decorative; cards are also separated by space'],
    'border-strong': ['Input, checkbox, switch and chip boundaries', 'Must reach 3:1 against its surface (WCAG 1.4.11)'],
    'border-focus': ['Keyboard focus ring, 3px, offset 2–3px', 'On inverse surfaces swap to text-inverse']
  };
  const GROUPS = { Brand: ['brand-primary', 'brand-primary-hover', 'brand-primary-active', 'brand-secondary', 'brand-accent'], Backgrounds: ['background-primary', 'background-secondary', 'background-tertiary', 'background-inverse'], Surfaces: ['surface-primary', 'surface-secondary', 'surface-elevated', 'surface-overlay', 'surface-disabled'], Text: ['text-primary', 'text-secondary', 'text-tertiary', 'text-inverse', 'text-disabled', 'text-link'], Borders: ['border-subtle', 'border-default', 'border-strong', 'border-focus'] };
  const STATUS = ['success', 'warning', 'error', 'information'];
  const CHART_ROLES = ['Series 1 · primary measure (systolic), adherence bars', 'Series 2 · comparison (diastolic, previous period)', 'Series 3 · a third measure in the same chart (e.g. pulse)', 'Series 4 · second person or second lab', 'Series 5 · baseline / other'];
  // Status hover = mix 8% of fg into bg; active = 16%. In CSS: color-mix(in srgb, fg 8%, bg)
  const DERIVE = { hover: 0.08, active: 0.16 };
  return { DIRS, META, GROUPS, STATUS, CHART_ROLES, DERIVE };
})();
/* Adjustment log: what the audit found in the first draft, and what changed */
window.CS.ADJUST = [
  ['All · light and dark', 'Chart series 1–5', 'First-draft palettes (e.g. B light #1F3A5F #B0602A #2E6B52 #7A5A8C #6B6258) collapsed under simulated protan/deutan: smallest ΔE 1.9–9.1 across the six sets.', 'Replaced by sets found with an exhaustive search: series 1 fixed to the brand colour, the rest chosen from muted candidates (HSL saturation ≤ 50%, red hues excluded because red means error) that are ≥ 3.2:1 on the surface, maximising the smallest ΔE under typical, protan, deutan and tritan vision, minus a penalty for chroma.', 'Smallest ΔE now 23.4–27.7. B light was searched a second time with saturation ≤ 40% because the first result put a loud purple on the medicines screen (ΔE 26.1 → 23.4, chroma 34 → 24). Visual cost: the palettes rely on lightness steps (one very dark, one pale series) more than on hue, so lines look less “colourful”; markers and dashes still mandatory.'],
  ['A light', 'text-disabled', '#7E8996 on surface-disabled = 2.96:1 (our 3:1 target; WCAG exempts disabled controls).', '#717C88', 'Slightly darker disabled labels; still clearly lighter than enabled text.'],
  ['B light', 'text-disabled', '#8A857D = 2.79:1', '#79746C', 'Same.'],
  ['B dark', 'text-disabled', '#6E6A62 = 2.50:1', '#87827A', 'Disabled labels a little brighter in dark mode.'],
  ['C dark', 'text-disabled', '#647081 = 2.80:1', '#6F7B8C', 'Same.'],
  ['All', 'Status colours in grey', 'In achromatopsia simulation the four status icons are nearly identical (ΔE 0–1.2). Not fixable by colour: making error darker and warning lighter breaks the 3:1 icon minimum.', 'No colour change. Rule enforced instead: every status has a distinct icon shape (tick, triangle, cross, i) and a word.', 'Grey-only users rely on shape and text, as WCAG 1.4.1 intends.']
];
