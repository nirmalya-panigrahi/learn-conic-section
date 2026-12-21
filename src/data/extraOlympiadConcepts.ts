import type { ConceptItem, ConicSectionId } from '../types/conics';

export interface ExtraConceptEntry {
  sectionId: ConicSectionId;
  item: ConceptItem;
}

/**
 * High-yield modern Olympiad conic & circle theorems extending the
 * v2.2-imo-complete specification to a full 69-concept compendium.
 */
export const EXTRA_OLYMPIAD_CONCEPTS: ReadonlyArray<ExtraConceptEntry> = [
  {
    sectionId: 'circles',
    item: {
      id: 'circle_casey_ptolemy',
      name: "Casey's Theorem (Generalized Ptolemy)",
      statement:
        'Four circles gamma1, gamma2, gamma3, gamma4 tangent to a common circle Omega (in cyclic order) satisfy t12 * t34 + t23 * t41 = t13 * t24, where tij is the common tangent length between gamma_i and gamma_j (external if both touch Omega on the same side, internal otherwise).',
      key_invariants: [
        't12 * t34 + t23 * t41 = t13 * t24 (signed common tangents)',
        'When radii r1 = r2 = r3 = r4 = 0, reduces directly to Ptolemy: AB * CD + BC * DA = AC * BD',
        'Internal vs. external tangency determined by whether circles lie on the same side of Omega',
      ],
      degenerate_limits: [
        'All four radii -> 0 yields classical Ptolemy theorem on cyclic quadrilateral ABCD',
        'Sending Omega to a line yields four circles tangent to a line (Feuerbach/tangent-line Casey)',
      ],
      visual_controls: ['Adjust tangent circle radii', 'Toggle zero-radius Ptolemy limit'],
      olympiad_use: [
        'Proves Feuerbach theorem in three lines using the three midpoints of the triangle sides',
        'Closes tangency-chain problems (Sangaku, IMO Shortlist, INMO) with pure algebra',
      ],
      difficulty: 4,
      prerequisites: ['circle_power_radical', 'circle_inversion_apollonius'],
      proof_techniques: [
        'Invert at a tangency point to turn Omega into a line and apply collinearity/tangency lengths',
        'Compute t_ij^2 = (d_ij)^2 - (r_i +- r_j)^2 and substitute into Ptolemy on centers/tangency points',
      ],
      common_pitfalls: [
        'Using the external tangent length when one circle is internally tangent and the other is externally tangent',
        'Forgetting that converse of Casey requires checking orientation / non-degeneracy',
      ],
      problem_archetypes: [
        'Prove four circles share a common tangent circle',
        'Feuerbach-style tangency relations between nine-point, incircle, and excircles',
      ],
    },
  },
  {
    sectionId: 'circles',
    item: {
      id: 'circle_limiting_points',
      name: 'Limiting Points (Poncelet Points) of a Coaxal Pencil',
      statement:
        'A non-intersecting coaxal pencil of circles has two real zero-radius point circles L1, L2 symmetric across the radical axis. Every circle in the pencil is orthogonal to every circle through L1 and L2, and inversion centered at L1 maps the entire pencil into concentric circles centered at L2.',
      key_invariants: [
        'L1 and L2 are mutually inverse with respect to every circle in the pencil',
        'Radical axis is the perpendicular bisector of segment L1L2',
        'Inversion centered at L1 maps the coaxal family to concentric circles centered at the image of L2',
      ],
      degenerate_limits: [
        'When the two base circles become tangent, L1 and L2 coalesce at the tangency point',
        'Intersecting pencils have imaginary limiting points and real base points instead',
      ],
      visual_controls: ['Move radical axis separation', 'Highlight orthogonal conjugate pencil'],
      olympiad_use: [
        'Powers Steiner porism proofs and Apollonian circle network identities',
        'Solves problems asking for fixed points or constant angles across a family of circles',
      ],
      difficulty: 4,
      prerequisites: ['circle_power_radical', 'circle_inversion_apollonius'],
      proof_techniques: [
        'Find L1, L2 as the intersections of the line of centers with a circle orthogonal to both base circles',
        'Invert at L1 to instantly straighten ratios and concentric distances',
      ],
      common_pitfalls: [
        'Attempting to find real limiting points for an intersecting pencil (they do not exist in R^2)',
      ],
      problem_archetypes: [
        'Two non-intersecting circles and an arbitrary circle orthogonal to both',
        'Chains of circles tangent to two nested circles',
      ],
    },
  },
  {
    sectionId: 'circles',
    item: {
      id: 'circle_mixtilinear_incircle',
      name: 'Mixtilinear Incircle and Sawayama-Thebault Lemma',
      statement:
        'The A-mixtilinear incircle omega_A is tangent to sides AB, AC at U, V and internally tangent to circumcircle (ABC) at T. Its chord of contact UV passes through the incenter I (as midpoint of UV), and AT is isogonal to AI in angle BAC.',
      key_invariants: [
        'Midpoint of chord UV is the incenter I of triangle ABC',
        'Lines AI and AT are isogonal conjugates with respect to angle BAC',
        'T, I, and the midpoint M_A of arc BAC (not containing A) lie on a circle / line configuration',
        'Homothety centered at T maps omega_A to circumcircle (ABC) and sends U, V to arc midpoints',
      ],
      degenerate_limits: [
        'In an isosceles triangle with AB = AC, T lies directly on the altitude/median and U, V reflect symmetrically',
      ],
      visual_controls: ['Slide vertex A along circumcircle', 'Toggle homothety rays from T'],
      olympiad_use: [
        'One of the highest-frequency IMO / ISL / USAMO circle configurations',
        'Bridges incenter, excenters, arc midpoints, and isogonal conjugates effortlessly',
      ],
      difficulty: 5,
      prerequisites: ['circle_inversion_apollonius', 'circle_feuerbach_inversion'],
      proof_techniques: [
        'Use homothety at T mapping omega_A -> (ABC): tangents at images of U, V are parallel to AB, AC',
        'Apply sqrt(bc)-inversion (composition of inversion at A with radius sqrt(AB*AC) and reflection across AI)',
      ],
      common_pitfalls: [
        'Confusing the tangency point T with the reflection of A across I or the arc midpoint itself',
      ],
      problem_archetypes: [
        'Proving collinearity of T, I, and reflection/arc-midpoint points',
        'Radical axis and concurrency of the three mixtilinear incircles',
      ],
    },
  },
  {
    sectionId: 'circles',
    item: {
      id: 'circle_spiral_similarity_miquel',
      name: 'Spiral Similarity and Miquel Point of a Complete Quadrilateral',
      statement:
        'For any four lines forming a complete quadrilateral with vertices A, B, C, D and intersections E = AB cap CD, F = AD cap BC, the four circumcircles (EAD), (EBC), (FAB), (FCD) concur at the Miquel point M. M is the unique center of spiral similarity mapping AB -> DC and AD -> BC.',
      key_invariants: [
        'Four circumcircles (EAD), (EBC), (FAB), (FCD) concur at M',
        'Spiral similarity centered at M maps segment AB -> DC (and pairs A -> D, B -> C)',
        'M, the circumcenters O1, O2, O3, O4 of the four triangles lie on a single circle (Steiner/Miquel circle)',
        'When ABCD is cyclic, M lies on the line EF joining the two opposite side intersections',
      ],
      degenerate_limits: [
        'When AB || CD, M becomes the reflection/intersection point of the two remaining circumcircles',
      ],
      visual_controls: ['Move quadrilateral vertex C', 'Toggle spiral similarity triangles'],
      olympiad_use: [
        'Fastest route to proving concyclicity of four points or similarity of paired triangles',
        'Key ingredient in IMO Shortlist, EGMO, and USAMO synthetic geometry solutions',
      ],
      difficulty: 4,
      prerequisites: ['circle_butterfly_miquel', 'proj_harmonic_complete_quadrilateral'],
      proof_techniques: [
        'Angle chase directly around M using cyclic quads (EAD), (EBC), (FAB), (FCD)',
        'Compose spiral similarities: if S(A) = D and S(B) = C, then S also maps line AB -> DC',
      ],
      common_pitfalls: [
        'Swapping the paired spiral similarity orientation (check A -> D, B -> C vs. A -> C, B -> D)',
      ],
      problem_archetypes: [
        'Given two intersecting circles meeting at P, Q and lines through P, identify spiral center Q',
        'Complete quadrilateral with cyclic vertices and polar/Brocard point M on EF',
      ],
    },
  },
  {
    sectionId: 'ellipse',
    item: {
      id: 'ellipse_poncelet_tangent_pair',
      name: "Poncelet's Tangent-Pair Theorem (Focal Isogonality)",
      statement:
        'From an external point P, draw two tangents PA and PB to an ellipse (or hyperbola) with foci F1, F2. Then PF1 and PF2 are isogonal conjugates in angle APB (angle APF1 = angle BPF2), and PF1 bisects angle AF1B (angle PF1A = angle PF1B).',
      key_invariants: [
        'angle APF1 = angle BPF2 (isogonal focal rays from external point P)',
        'angle PF1A = angle PF1B and angle PF2A = angle PF2B (equal subtended angles at each focus)',
        'Holds uniformly for ellipses, parabolas (F2 at infinity), and hyperbolas (directed angles)',
      ],
      degenerate_limits: [
        'Sending F2 -> infinity recovers the parabola tangent-pair theorem: angle APF1 = angle BPF2_dir and FP^2 = FA * FB',
        'As P approaches the curve, both tangency points A, B coalesce to P and reduce to the reflection law',
      ],
      visual_controls: ['Drag external point P', 'Toggle equal focal angle arcs'],
      olympiad_use: [
        'Single most-used focal theorem on modern Olympiads for ellipse/hyperbola tangent configurations',
        'Directly proves two tangents from a point form congruent angles with the focal rays and builds incircle/excircle bridges',
      ],
      difficulty: 4,
      prerequisites: ['ellipse_isogonal_focal', 'parabola_tangent_pair_focal'],
      proof_techniques: [
        'Reflect F1 across tangent PA to F1a and across tangent PB to F1b; show triangles PF1aF2 and PF1bF2 are congruent (SSS)!',
        'Use the focal reflection circle: F2F1a = F2F1b = 2a and PF1a = PF1 = PF1b',
      ],
      common_pitfalls: [
        'Forgetting directed angles modulo pi when A and B lie on opposite branches of a hyperbola',
      ],
      problem_archetypes: [
        'Quadrilateral circumscribed about an ellipse: sum of opposite subtended angles at a focus is 180 deg',
        'Tangents from P to a conic sharing a focus with a triangle inconic',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'proj_dandelin_spheres',
      name: 'Dandelin Spheres (3D Proof of Focus-Directrix)',
      statement:
        'Inside a circular double cone, place spheres tangent to both the cone (along horizontal circles) and a slicing plane Pi at points F1, F2. The tangency points F1, F2 are the exact foci of the conic section, and the intersections of Pi with the planes of the tangency circles are its directrices.',
      key_invariants: [
        'PF1 + PF2 = slant distance between the two sphere contact circles = 2a (ellipse)',
        '|PF1 - PF2| = slant distance between contact circles = 2a (hyperbola)',
        'PF / dist(P, directrix) = sin(theta) / cos(alpha) = e uniformly for all conics',
      ],
      degenerate_limits: [
        'At theta = 0 (horizontal slice), both spheres touch on the axis and F1 = F2 (circle, e = 0)',
        'At theta = 90 - alpha (parabola), only one Dandelin sphere fits inside the nappe (F2 -> infinity, e = 1)',
      ],
      visual_controls: ['Tilt slicing plane theta', 'Highlight tangent segments PF1 and PF2'],
      olympiad_use: [
        'Gives a pure synthetic 3D proof of focal sum/difference and eccentricity without coordinates',
        'Inspires 3D lifting tricks in solid geometry and sphere-tangency problems',
      ],
      difficulty: 3,
      prerequisites: ['conic_unified_focus_directrix'],
      proof_techniques: [
        'All tangents from an external point P to the same sphere have equal length: PF1 = PT1 and PF2 = PT2',
        'T1T2 lies along a generator of the cone and therefore has constant length independent of P',
      ],
      common_pitfalls: [
        'For a hyperbola, placing both Dandelin spheres in the same nappe (one sits in each nappe)',
      ],
      problem_archetypes: [
        'Derive focal sum, focal difference, or directrix distance from a 3D cone section',
        'Spheres inscribed in a cylinder or cone cut by an oblique plane',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'proj_laguerre_circular_points',
      name: 'Laguerre Formula and Circular Points at Infinity (I, J)',
      statement:
        'Every circle in the projective plane passes through the two complex circular points at infinity I = [1 : i : 0] and J = [1 : -i : 0]. Two lines l1, l2 are perpendicular iff their points at infinity are harmonic conjugates with respect to I and J, and angle(l1, l2) = (1 / 2i) ln (l1, l2; I, J).',
      key_invariants: [
        'All circles pass through I and J -> every conic through I, J is a circle',
        'l1 perp l2 <=> (L1_inf, L2_inf; I, J) = -1',
        'Isogonal rays l1, l2 in angle (a, b) <=> (a, b; I, J) shares the same involution with (l1, l2)',
        'A conic is a rectangular hyperbola iff its two points at infinity are harmonic with I, J',
      ],
      degenerate_limits: [
        'Two isotropic lines through a focus F are tangent to the conic at its intersections with the directrix polar',
      ],
      visual_controls: ['Rotate line pair angle', 'Inspect cross-ratio and perpendicularity'],
      olympiad_use: [
        'Explains why foci are intersections of tangents from I, J (Plucker definition of foci!)',
        'Unifies rectangular hyperbola, director circle, and focal isogonality in one projective frame',
      ],
      difficulty: 5,
      prerequisites: ['proj_cross_ratio_chasles_steiner', 'proj_harmonic_complete_quadrilateral'],
      proof_techniques: [
        'Use Plucker definition: foci of a conic are the finite intersections of tangents drawn from I and J',
        'Convert perpendicularity into harmonic conjugation with I, J on the line at infinity',
      ],
      common_pitfalls: [
        'Mixing up real vs. complex points at infinity when reading off involution fixed points',
      ],
      problem_archetypes: [
        'Proving the orthocenter of a triangle inscribed in a rectangular hyperbola lies on the curve',
        'Proving the director circle is the orthoptic locus via Desargues involution with I, J',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'proj_double_contact_pencil',
      name: 'Double-Contact Pencils (S + lambda * L^2 = 0)',
      statement:
        'All conics tangent to a given conic S = 0 at the two endpoints of a chord L = 0 form a double-contact pencil S + lambda * L^2 = 0. Every transversal line meets the pencil in pairs of points forming an involution, and L = 0 is the degenerate double-line member.',
      key_invariants: [
        'Every conic in S + lambda * L^2 = 0 shares the exact same tangent lines at both points of S cap L',
        'By DIT, any line through P meets all conics in the pencil plus the double point on L in an involution',
        'Any circle inside a conic bitangent along a chord belongs to a double-contact pencil with that conic',
      ],
      degenerate_limits: [
        'lambda -> infinity collapses the conic to the double line L^2 = 0',
        'When L is the line at infinity, the pencil consists of homothetic concentric conics',
      ],
      visual_controls: ['Vary pencil parameter lambda', 'Drag common chord L height'],
      olympiad_use: [
        'Key tool for circle-inside-ellipse bitangency problems and Poncelet double-contact setups',
        'Turns tangent-length ratios into instant Desargues involution statements',
      ],
      difficulty: 5,
      prerequisites: ['proj_conic_pencils_nine_point_newton', 'proj_desargues_involution'],
      proof_techniques: [
        'Set up S + lambda * L^2 = 0 whenever two conics share two common tangents at known points',
        'Read off a harmonic bundle using the double point where a transversal crosses chord L',
      ],
      common_pitfalls: [
        'Forgetting the multiplicity-2 intersection at L when applying Desargues Involution Theorem',
      ],
      problem_archetypes: [
        'Incircle or tangent circle touching a conic at two symmetric points',
        'Conic tangent to two lines at A, B passing through a third condition point',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'proj_barycentric_conics',
      name: 'Barycentric Equations for Circumconics and Inconics',
      statement:
        'In barycentric coordinates (x : y : z) with respect to triangle ABC, every circumconic has the form u*yz + v*zx + w*xy = 0 (isotomic conjugate of line u*x + v*y + w*z = 0; isogonal conjugate of (u/a^2)*x + (v/b^2)*y + (w/c^2)*z = 0). Every inconic has the form u^2*x^2 + v^2*y^2 + w^2*z^2 - 2uv*xy - 2vw*yz - 2wu*zx = 0 with tangency points (0 : w : v), (w : 0 : u), (v : u : 0).',
      key_invariants: [
        'Circumconic: u/x + v/y + w/z = 0 with center (u(-u + v + w) : v(u - v + w) : w(u + v - w))',
        'Inconic tangency triangle is the cevian triangle of perspector (1/u : 1/v : 1/w)',
        'Circumconic is a circle iff u : v : w = a^2 : b^2 : c^2',
        'Steiner circumellipse: yz + zx + xy = 0; Steiner inellipse: perspector G = (1 : 1 : 1)',
      ],
      degenerate_limits: [
        'Circumconic discriminant Delta = u^2 + v^2 + w^2 - 2uv - 2vw - 2wu classifies ellipse (< 0), parabola (= 0), and hyperbola (> 0)',
      ],
      visual_controls: ['Adjust perspector weights (u, v, w)', 'Switch circumconic / inconic'],
      olympiad_use: [
        'Standard computational hammer for IMO/USAMO/ELMO G6-G8 triangle-conic problems',
        'Gives instant tangent equations, centers, and concurrency checks in 3 lines of algebra',
      ],
      difficulty: 5,
      prerequisites: ['tri_circumconic_isogonal_conjugation', 'tri_inconic_foci_isogonal'],
      proof_techniques: [
        'Choose perspector P = (p : q : r) for the inconic contact triangle to set (u, v, w) = (1/p, 1/q, 1/r)',
        'Use the circumconic tangency condition: tangent at A is w*y + v*z = 0',
      ],
      common_pitfalls: [
        'Mixing up standard barycentric coordinates (x:y:z) with trilinear coordinates (alpha:beta:gamma)',
      ],
      problem_archetypes: [
        'Identify the center or perspector of a triangle circumconic/inconic',
        'Check whether a circumconic is a rectangular hyperbola (passes through orthocenter H)',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'proj_moving_points',
      name: 'Method of Moving Points (Projective Degree)',
      statement:
        'To prove a geometric identity (collinearity, concurrency, or concyclicity) holds for all positions of a point P moving on a line or conic, parameterize the derived points as projective maps of degree d and verify the condition at only 2d + 1 (or sum of degrees + 1) special/degenerate positions.',
      key_invariants: [
        'Map along a line or conic parameterized by P^1 has degree 1; reflection/intersections multiply or add degrees',
        'Determinant det(A(t), B(t), C(t)) is a polynomial of degree <= deg(A) + deg(B) + deg(C)',
        'Vanishing at d_A + d_B + d_C + 1 distinct positions forces the identity to hold identically!',
      ],
      degenerate_limits: [
        'Always verify the special positions are truly distinct and non-degenerate (or count multiplicities properly)',
      ],
      visual_controls: ['Move parameter P along conic', 'Check verified special positions'],
      olympiad_use: [
        'Dominant modern Olympiad strategy for proving hard collinearity/concurrence lemmas cleanly',
        'Handles conic intersections, pedal lines, and projective pencils without coordinate bash',
      ],
      difficulty: 5,
      prerequisites: ['proj_cross_ratio_chasles_steiner', 'proj_desargues_involution'],
      proof_techniques: [
        'Count projective degree of each moving point (remember a point on a conic has degree 2 in homogeneous coords of P^2, degree 1 on P^1!)',
        'Test easy positions: vertices, points at infinity, symmetry axes, and tangency coincidences',
      ],
      common_pitfalls: [
        'Under-counting the degree of a point obtained by intersecting two moving lines (deg = deg(l1) + deg(l2))',
      ],
      problem_archetypes: [
        'Fix triangle ABC and vary P on a conic; prove three derived points are always collinear',
        'Fixed line moves across a conic; prove the resulting envelope/locus passes through a fixed point',
      ],
    },
  },
  {
    sectionId: 'projective',
    item: {
      id: 'tri_isotomic_conjugation',
      name: 'Isotomic Conjugation and Anticevian Conics',
      statement:
        'For a point P not on the sidelines of triangle ABC, reflect each cevian foot D, E, F across the midpoint of its side to get D\', E\', F\'. By Ceva, lines AD\', BE\', CF\' concur at the isotomic conjugate P^tau of P. Isotomic conjugation swaps lines not through vertices with circumconics (mapping the line at infinity to the Steiner circumellipse).',
      key_invariants: [
        'In barycentric coordinates: (x : y : z) <-> (1/x : 1/y : 1/z)',
        'Fixed points are the centroid G and the three ex-centroids (-1:1:1), (1:-1:1), (1:1:-1)',
        'Isotomic conjugate of the Gergonne point is the Nagel point',
        'Isotomic conjugate of the line at infinity is the Steiner circumellipse (yz + zx + xy = 0)',
      ],
      degenerate_limits: [
        'As P approaches side BC, its isotomic conjugate P^tau approaches the opposite vertex A',
      ],
      visual_controls: ['Drag point P inside/outside ABC', 'Toggle reflected cevian feet'],
      olympiad_use: [
        'Completes the triangle-conic duality alongside isogonal conjugation',
        'Effortlessly proves properties of the Steiner circumellipse, Nagel point, and anticomplementary triangle',
      ],
      difficulty: 4,
      prerequisites: ['tri_circumconic_isogonal_conjugation', 'proj_barycentric_conics'],
      proof_techniques: [
        'Pair isotomic conjugation with barycentrics: line u*x + v*y + w*z = 0 maps immediately to u/x + v/y + w/z = 0',
        'Use the centroid G = (1:1:1) to verify affine invariance (unlike isogonal conjugation, isotomic conjugation commutes with ALL affine maps!)',
      ],
      common_pitfalls: [
        'Confusing isotomic conjugation (reflect across side midpoints; affine invariant) with isogonal conjugation (reflect across angle bisectors; similarity invariant)',
      ],
      problem_archetypes: [
        'Problems involving the Gergonne point, Nagel point, and Steiner circumellipse/inellipse',
        'Affine-invariant triangle concurrency statements',
      ],
    },
  },
];
