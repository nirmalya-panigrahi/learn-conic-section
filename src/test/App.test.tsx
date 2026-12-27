import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { ALL_CONCEPTS } from '../data/content';
import { getVisualizerComponent } from '../components/visualizers/VisualizerRegistry';

describe('Conic Studio v2.2 (50 concepts + moving-plane hero + math typesetting)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#hero');
  });

  it('registers a working visualizer for every single one of the 69 concepts', () => {
    expect(ALL_CONCEPTS).toHaveLength(69);
    for (const entry of ALL_CONCEPTS) {
      const Comp = getVisualizerComponent(entry.concept.id);
      expect(Comp, `Missing visualizer for ${entry.concept.id}`).not.toBeNull();
    }
  });

  it('renders the moving-plane cone hero with live 2D cross-section inset and enters learning view', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Conic sections, in one plane\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /double cone sliced by a moving plane/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/As seen in the plane/i)).toBeInTheDocument();

    const tiltSlider = screen.getByLabelText(/Plane tilt/i);
    expect(tiltSlider).toHaveValue('30');

    const main = screen.getByRole('main');
    // Preset buttons jump directly to Circle, Parabola, Hyperbola and update 2D inset
    await user.click(within(main).getByRole('button', { name: 'Parabola' }));
    expect(
      screen.getByRole('img', { name: /2D cross-section showing a parabola/i })
    ).toBeInTheDocument();

    await user.click(within(main).getByRole('button', { name: 'Hyperbola' }));
    expect(
      screen.getByRole('img', { name: /2D cross-section showing a hyperbola/i })
    ).toBeInTheDocument();

    fireEvent.change(tiltSlider, { target: { value: '0' } });
    expect(
      screen.getByRole('img', { name: /2D cross-section showing a circle/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Start learning/i }));
    expect(
      screen.getByRole('heading', { name: /Power of a Point, Radical Axis, and Coaxal Pencils/i })
    ).toBeInTheDocument();

    // Clicking the brand wordmark returns to the hero page
    await user.click(screen.getByRole('button', { name: 'Conic Studio' }));
    expect(
      screen.getByRole('heading', { name: /Conic sections, in one plane\./i })
    ).toBeInTheDocument();
  });

  it('renders theorem formulas with proper HTML math typesetting (italic vars, sup/sub)', async () => {
    window.history.replaceState(null, '', '#circles/circle_power_radical');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Key invariants/i }));
    const invariantsList = screen.getByRole('list');
    const formulaItem = within(invariantsList).getByText((_, el) => {
      return el?.tagName === 'LI' && /PA\s*·\s*PB\s*=\s*PC\s*·\s*PD/.test(el.textContent ?? '');
    });
    expect(formulaItem.querySelectorAll('sup').length).toBeGreaterThanOrEqual(2);
    expect(formulaItem.querySelectorAll('i.math-var').length).toBeGreaterThanOrEqual(4);
  });

  it('places the concept name and description first before the visualization and controls', async () => {
    window.history.replaceState(null, '', '#projective/conic_unified_focus_directrix');
    const user = userEvent.setup();
    render(<App />);

    const heading = screen.getByRole('heading', {
      name: /Focus-Directrix-Eccentricity Unification/i,
    });
    const description = screen.getByText(/Every non-degenerate conic is the locus/i);
    const svg = screen.getByRole('img');

    expect(
      heading.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      description.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    const invariantsBtn = screen.getByRole('button', { name: /Key invariants/i });
    await user.click(invariantsBtn);
    const invariantsList = screen.getByRole('list');
    const matchingItem = within(invariantsList).getByText((_, el) => {
      return el?.tagName === 'LI' && /1\/FP \+ 1\/FQ = 2\/l/i.test(el.textContent ?? '');
    });
    expect(matchingItem).toBeInTheDocument();
  });

  it('switches sections from the top bar and steps through concepts with Next/Previous and Arrow keys', async () => {
    window.history.replaceState(null, '', '#circles/circle_power_radical');
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Conic sections' });
    await user.click(within(nav).getByRole('button', { name: 'Parabola' }));
    expect(
      screen.getByRole('heading', { name: /Optical Reflection and Subnormal/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(
      screen.getByRole('heading', { name: /Focal Chord Polarity and Fregier's Theorem/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Previous$/i }));
    expect(
      screen.getByRole('heading', { name: /Optical Reflection and Subnormal/i })
    ).toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(
      screen.getByRole('heading', { name: /Focal Chord Polarity and Fregier's Theorem/i })
    ).toBeInTheDocument();
  });

  it('searches concepts in the Contents drawer and shows an empty state for unmatched queries', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Contents/i }));
    const dialog = screen.getByRole('dialog', { name: /Concept index/i });
    const searchInput = within(dialog).getByLabelText(/Filter concepts/i);

    await user.type(searchInput, 'unmatched-term-xyz');
    expect(within(dialog).getByText(/No matching concepts/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Clear search/i }));
    await user.type(searchInput, 'Desargues');
    await user.click(within(dialog).getByRole('button', { name: /Desargues Involution Theorem/i }));

    expect(
      screen.getByRole('heading', { name: /Desargues Involution Theorem/i })
    ).toBeInTheDocument();
  });

  it('navigates directly to prerequisite concepts via clickable links', async () => {
    window.history.replaceState(null, '', '#ellipse/ellipse_poncelet_tangent_pair');
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Poncelet's Tangent-Pair Theorem/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Focal Reflection and Isogonal Property/i }));
    expect(
      screen.getByRole('heading', { name: /Focal Reflection and Isogonal Property/i })
    ).toBeInTheDocument();
  });

  it('smoke-renders every single visualizer cleanly across all 69 concepts', () => {
    for (const entry of ALL_CONCEPTS) {
      const Visualizer = getVisualizerComponent(entry.concept.id)!;
      const { unmount } = render(
        <Visualizer showGrid={true} showPolePolar={false} resetToken={0} />
      );
      expect(screen.getByRole('img')).toBeInTheDocument();
      unmount();
    }
  });

  it('offers Kiepert circumconic, renders an actual pencil conic in Desargues, and supports Orthocentric mode in Conic Pencils', async () => {
    const user = userEvent.setup();

    window.history.replaceState(null, '', '#projective/tri_named_circumconics');
    const view1 = render(<App />);
    const kiepertBtn = screen.getByRole('button', { name: 'Kiepert' });
    expect(kiepertBtn).toBeInTheDocument();
    await user.click(kiepertBtn);
    expect(screen.getByRole('img')).toBeInTheDocument();
    view1.unmount();

    window.history.replaceState(null, '', '#projective/proj_desargues_involution');
    const view2 = render(<App />);
    const invTerm = screen.getByText((_, el) => el?.tagName === 'DT' && /Involution residual/i.test(el.textContent ?? ''));
    expect(invTerm).toBeInTheDocument();
    expect(screen.getByText('0.0000')).toBeInTheDocument();
    expect(screen.getByText('4/4')).toBeInTheDocument();
    const desarguesSvg = screen.getByRole('img');
    expect(desarguesSvg.querySelectorAll('path').length).toBeGreaterThanOrEqual(1);
    expect(within(desarguesSvg).getByText('P₁')).toBeInTheDocument();
    expect(within(desarguesSvg).getByText('P₂')).toBeInTheDocument();
    view2.unmount();

    window.history.replaceState(null, '', '#projective/proj_conic_pencils_nine_point_newton');
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Orthocentric/i }));
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('opens Full proof and inline Practice problems with graded progressive hints and solution reveal', async () => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '#circles/circle_power_radical');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Full proof$/i }));
    expect(
      screen.getByText(/Power of a Point and Perpendicularity of the Radical Axis/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Practice problems/i }));
    expect(screen.getByText(/Orthocenter as a Radical Center/i)).toBeInTheDocument();

    const hintButtons = screen.getAllByRole('button', { name: /Hint 1 of 3/i });
    await user.click(hintButtons[0]);
    expect(screen.getByText(/Hint 1\./i)).toBeInTheDocument();

    const showSolutionBtns = screen.getAllByRole('button', { name: /^Show solution$/i });
    await user.click(showSolutionBtns[0]);
    expect(screen.getByText(/^Solution$/i)).toBeInTheDocument();

    const markSolvedBtns = screen.getAllByRole('button', { name: /^Mark solved$/i });
    await user.click(markSolvedBtns[0]);
    expect(screen.getByRole('button', { name: /^Solved$/i })).toBeInTheDocument();
  });

  it('navigates cleanly to Learning Path and Problems views with filtering and empty state', async () => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '#hero');
    const user = userEvent.setup();
    render(<App />);

    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('button', { name: /^Path$/i }));
    expect(screen.getByRole('heading', { name: /Learning path/i })).toBeInTheDocument();
    expect(screen.getByText(/Stage 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Stage 5/i)).toBeInTheDocument();

    await user.click(within(header).getByRole('button', { name: /^Problems$/i }));
    expect(screen.getByRole('heading', { name: /Practice problems/i })).toBeInTheDocument();

    // Filter to Parabola section and verify matching problem appears
    await user.click(
      within(screen.getByRole('main')).getByRole('button', { name: 'Parabola' })
    );
    expect(
      screen.getByText(/Circle on a Focal Chord Touches the Directrix/i)
    ).toBeInTheDocument();

    // Jump straight from a problem to its concept
    await user.click(
      screen.getAllByRole('button', { name: /Focal Chord Polarity and Fregier's Theorem/i })[0]
    );
    expect(
      screen.getByRole('heading', { name: /Focal Chord Polarity and Fregier's Theorem/i })
    ).toBeInTheDocument();
  });
});
