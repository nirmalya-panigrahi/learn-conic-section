import type { ExpandedConceptNotes } from './types';

export const ELLIPSE_NOTES: Record<string, ExpandedConceptNotes> = {
  ellipse_isogonal_focal: {
    key_invariants: [
      'Optical reflection law: at any point P on an ellipse with foci F1 and F2, the tangent line is the external bisector of angle F1PF2, while the normal line is the internal bisector. A ray emitted from F1 reflects off the ellipse directly into F2.',
      'Auxiliary circle pedal locus: the feet of the perpendiculars dropped from either focus F1 or F2 onto any tangent line of the ellipse x^2/a^2 + y^2/b^2 = 1 lie on the auxiliary circle x^2 + y^2 = a^2 (centered at O with radius a).',
      'Constant product of focal distances: for every tangent line l of the ellipse, the perpendicular distances from the two foci satisfy d(F1, l) * d(F2, l) = b^2, independent of the tangency point.',
      'Focal reflection circle: reflecting F1 across any tangent touching the ellipse at P produces a point F1\' lying on circle(F2, 2a), with F2, P, and F1\' collinear in that order (since PF1\' = PF1 and F2P + PF1\' = F2P + PF1 = 2a).',
    ],
    proof_techniques: [
      'Synthetic proof of reflection: reflect F1 across the tangent at P to F1\' on ray F2P. For any other point Q on the tangent, triangle inequality gives QF1 + QF2 = QF1\' + QF2 > F1\'F2 = 2a, proving the line meets the ellipse only at P (hence is the tangent) and makes equal angles with PF1 and PF2.',
      'To prove d(F1, l) * d(F2, l) = b^2 and the auxiliary-circle locus in two lines, let H1 be the foot of F1 on l (midpoint of F1F1\'). By homothety centered at F1 with factor 1/2, circle(F2, 2a) maps to circle(O, a), so H1 lies on the auxiliary circle; power of F1 and F2 with respect to circle(O, a) then yields d1 * d2 = a^2 - c^2 = b^2.',
      'If H1 and H2 are the pedal feet of F1 and F2 on l, line H1F1 is parallel to H2F2; extending H1F1 to meet circle(O, a) again at H1* gives H1* = -H2 by central symmetry, so Power(F1) gives F1H1 * F1H1* = a^2 - c^2 = b^2.',
    ],
    common_pitfalls: [
      'Do not reverse internal and external bisectors: on an ellipse, the tangent is the EXTERNAL bisector of angle F1PF2 and the normal is the INTERNAL bisector (whereas on a hyperbola, the tangent is the internal bisector and the normal is the external bisector).',
      'Always use the signed distances d(F1, l) and d(F2, l): for an ellipse, both foci lie on the same side of every tangent, so the product d1 * d2 = +b^2 is positive (for a hyperbola, opposite sides yield -b^2 when signed).',
    ],
    degenerate_limits: [
      'When the eccentricity e -> 0 (circle, c = 0, a = b), both foci coincide at O, the auxiliary circle equals the curve itself, and d(O, l)^2 = r^2.',
      'When P is a major-axis vertex (+-a, 0), the tangent is vertical (x = +-a), both pedal feet equal (+-a, 0), and d1 * d2 = (a - c)(a + c) = b^2.',
    ],
    olympiad_use: [
      'Reflecting a focus across a tangent line is the single strongest synthetic trick for ellipse problems: it turns the sum PF1 + PF2 = 2a into a single straight segment F2F1\' of length 2a and creates free congruent triangles.',
      'Whenever a circle has diameter joining a focus F1 to a point on a tangent, check its relationship with the auxiliary circle: circle(F1, P) is NOT tangent to the auxiliary circle, rather the circle on diameter PF1 is tangent to the auxiliary circle at the pedal foot H1 (by homothety centered at F1 with factor 1/2).',
    ],
    problem_archetypes: [
      'Given an ellipse and a tangent, prove angles made with focal radii are equal or locate the second focus using the reflection circle circle(F2, 2a).',
      'Prove the feet of perpendiculars from the foci to a family of tangents are concyclic (auxiliary circle) and use their product b^2 to compute areas or distances.',
    ],
  },
  ellipse_poncelet_tangent_pair: {
    key_invariants: [
      'Isogonal focal rays: if two tangents PA and PB are drawn from an external point P to a central conic (ellipse or hyperbola) with foci F1, F2, then the rays PF1 and PF2 are isogonal conjugates in angle APB, meaning angle APF1 = angle BPF2.',
      'Equal subtended focal angles: line PF1 bisects the angle subtended by chord AB at focus F1 (angle PF1A = angle PF1B), and likewise line PF2 bisects angle AF2B (angle PF2A = angle PF2B).',
      'Unified conic scope: the theorem holds verbatim for ellipses, hyperbolas (using directed angles modulo pi when A and B sit on opposite branches), and parabolas (sending F2 to infinity along the axis, where PF1 bisects angle AFB and FP^2 = FA * FB).',
    ],
    proof_techniques: [
      'Classic 4-line SSS congruence proof: reflect F1 across tangent PA to F1a and across tangent PB to F1b. By the reflection circle property, F2F1a = F2F1b = 2a; by reflection, PF1a = PF1 = PF1b; and PF2 is shared. Hence triangle PF1aF2 ~= triangle PF1bF2 (SSS)!',
      'Read off both conclusions directly from that single congruence: angle F1aPF2 = angle F1bPF2 yields angle APF1 = angle BPF2 after halving/subtracting reflections, and angle PF2F1a = angle PF2F1b gives angle PF2A = angle PF2B since A lies on F2F1a and B lies on F2F1b.',
    ],
    common_pitfalls: [
      'On a hyperbola, when A and B lie on opposite branches, ordinary unsigned angles can flip into supplements; always state the isogonality and bisector equalities with directed angles modulo pi.',
      'The external point P must lie outside the ellipse (so two real tangents exist). Do not confuse this theorem with the single-tangent reflection law, which only applies when P lies on the curve itself.',
    ],
    degenerate_limits: [
      'As P moves onto the ellipse, both tangency points A and B coalesce with P, and angle APF1 = angle BPF2 collapses to the optical reflection law.',
      'Sending F2 to infinity along the axis yields the parabola tangent-pair theorem: angle APF = angle(axis, PB) and FP^2 = FA * FB.',
    ],
    olympiad_use: [
      'Arguably the single highest-yield focal theorem in modern Olympiad geometry (IMO, ISL, USAMO, RMM): whenever two tangents from a point touch an inconic of a triangle, Poncelet instantly hands you isogonal conjugates and free angle bisectors at both foci.',
      'Applying Poncelet around all four vertices of a circumscribed quadrilateral proves that the sum of opposite angles subtended by opposite sides at a focus equals 180° (angle AF1B + angle CF1D = 180°).',
    ],
    problem_archetypes: [
      'Show that the foci of an ellipse inscribed in triangle ABC are isogonal conjugates with respect to ABC (immediate corollary applied at vertices A, B, C!).',
      'Prove equal angles or concyclicity in a quadrilateral circumscribed around an ellipse or parabola with a marked focus.',
    ],
  },
  ellipse_billiards_caustics: {
    key_invariants: [
      'Confocal caustic invariant: every segment of an elliptic billiard trajectory stays tangent to one fixed confocal conic (its caustic) — a smaller confocal ellipse if the segment misses the focal segment F1F2, or a confocal hyperbola if the segment crosses strictly between F1 and F2.',
      'Joachimsthal integral: the signed product of perpendicular distances from the two foci to every segment line l_n along the orbit, J = d(F1, l_n) * d(F2, l_n), is strictly conserved across all bounces. (Positive for an elliptic caustic, negative for a hyperbolic caustic, zero if the orbit passes through a focus.)',
      'Focal orbit convergence: any billiard trajectory passing through F1 must bounce to pass through F2, then F1 again; because angle with the major axis contracts on every bounce, generic focal orbits converge exponentially toward the major axis.',
    ],
    proof_techniques: [
      'Prove tangency conservation using Poncelet\'s tangent-pair theorem: if bounce segment l_n touches a confocal conic gamma with foci F1, F2, and reflects off the ellipse at P into l_{n+1}, the normal at P bisects both the angle between l_n, l_{n+1} and angle F1PF2. Thus l_n and l_{n+1} are isogonal with respect to PF1, PF2 — forcing l_{n+1} to be the second tangent from P to the exact same confocal conic gamma!',
      'Analytically, for any chord segment l_n bouncing at P(x, y) with tangent unit vector t and normal n = (x/a^2, y/b^2), reflection flips the normal component of velocity while leaving the tangential component untouched. Direct substitution verifies that the Joachimsthal product d(F1, l_n) * d(F2, l_n) equals b_gamma^2 (for an elliptic caustic) or -b_gamma^2 (for a hyperbolic caustic) and stays strictly unchanged after the bounce.',
    ],
    common_pitfalls: [
      'An orbit crossing the focal segment F1F2 does NOT stay tangent to an ellipse — its caustic is a confocal hyperbola, and consecutive segments alternate crossing between the two foci.',
      'Do not assume every elliptic billiard orbit is periodic: generic orbits are dense in the ring between the ellipse and its confocal caustic, and periodicity occurs only for special Cayley closure values of the caustic parameter (in which case EVERY starting point produces a closed n-gon of the same perimeter!).',
    ],
    degenerate_limits: [
      'When J = 0, the orbit passes alternately through F1 and F2, converging to the doubly traversed major axis segment (the unique unstable periodic 2-bounce along the major axis is balanced by the stable 2-bounce along the minor axis).',
      'For a circular billiard (c = 0), confocal ellipses are concentric circles; every chord preserves its distance from the center and the caustic is simply a concentric inner circle.',
    ],
    olympiad_use: [
      'The invariant perimeter theorem for periodic elliptic billiard orbits (a direct consequence of Graves\'s theorem) is a favorite theme on math Olympiads and research-style contest problems.',
      'Even a 2-bounce question on an ellipse is often solved immediately by remembering that the normal bisects angle F1PF2 and applying isogonality to two reflections.',
    ],
    problem_archetypes: [
      'Prove that if a ray leaves a point inside an ellipse without hitting F1F2 and bounces repeatedly, all chords remain tangent to a fixed smaller ellipse sharing the same foci.',
      'Prove that a polygon inscribed in an ellipse whose sides are tangent to a confocal ellipse can be rotated continuously while preserving both tangency and total perimeter.',
    ],
  },
  ellipse_joachimsthal_normals: {
    key_invariants: [
      'Apollonius rectangular hyperbola: if normals at four points Q1, Q2, Q3, Q4 on the ellipse x^2/a^2 + y^2/b^2 = 1 concur at a point P(h, k), then all four normal feet lie on the rectangular hyperbola c^2*x*y + b^2*k*x - a^2*h*y = 0 (where c^2 = a^2 - b^2), which passes through both P and the center O and has asymptotes parallel to the coordinate axes.',
      'Eccentric angle sum criterion: four distinct points on the ellipse with eccentric angles theta1, theta2, theta3, theta4 have concurrent normals iff theta1 + theta2 + theta3 + theta4 = pi (mod 2*pi) (equivalently odd multiples of pi).',
      'Evolute boundary (astroid): the envelope of all normals to the ellipse is the stretched astroid (a*x)^(2/3) + (b*y)^(2/3) = (a^2 - b^2)^(2/3). A point P strictly inside this evolute has 4 distinct real normals; on the evolute (away from cusps) 3 distinct normals (one double); strictly outside it, exactly 2 real normals.',
    ],
    proof_techniques: [
      'Write the normal at Q(x, y) as a^2*h/x - b^2*k/y = a^2 - b^2 (from matching (h - x)/(x/a^2) = (k - y)/(y/b^2)). Clearing denominators gives c^2*x*y + b^2*k*x - a^2*h*y = 0, which is immediately a rectangular hyperbola through O(0, 0) and P(h, k) with asymptotes x = a^2*h/c^2 and y = -b^2*k/c^2.',
      'Substitute x = a*cos(theta), y = b*sin(theta) and set t = tan(theta/2) to obtain Joachimsthal\'s quartic equation in t: the vanishing of the coefficients e1 - e3 = 0 immediately forces tan((theta1 + theta2 + theta3 + theta4)/2) = infinity, hence sum(theta_i) = pi (mod 2*pi)!',
    ],
    common_pitfalls: [
      'Compare carefully with the concyclicity condition! Four points on an ellipse are CONCYCLIC iff sum(theta_i) = 0 (mod 2*pi), whereas their NORMALS concur iff sum(theta_i) = pi (mod 2*pi) — they differ by exactly pi!',
      'At the four cusps of the evolute — (+-c^2/a, 0) and (0, +-c^2/b) — three of the four normals coalesce into a single principal-axis normal, so there are only 2 distinct lines visually even though multiplicity is 3 + 1.',
    ],
    degenerate_limits: [
      'As the ellipse approaches a circle (a = b, c = 0), the evolute shrinks to the single point O(0, 0), and all normals pass through the center.',
      'If P lies on the major axis (k = 0) with |h| < c^2/a, the Apollonius hyperbola splits into the two perpendicular lines y = 0 and x = a^2*h/c^2, giving the two major-axis normals plus two symmetric slanted normals.',
    ],
    olympiad_use: [
      'Provides the fast eccentric-angle check for four concurrent normals on an ellipse and cleanly explains the relation between three feet Q1, Q2, Q3 and the fourth foot Q4.',
      'Combined with the concyclicity criterion (sum = 0 mod 2*pi), gives instant proofs that the circle through three normal feet cuts the ellipse at a fourth point diametrically opposite the fourth normal foot (since subtracting pi adds pi to theta4)!',
    ],
    problem_archetypes: [
      'Show that if normals at A, B, C, D on an ellipse concur, then the circumcircle (ABC) passes through the reflection of D through the center O.',
      'Find the region in the plane from which four real normals can be drawn to an ellipse (interior of the evolute).',
    ],
  },
  ellipse_poncelet_graves: {
    key_invariants: [
      'Poncelet closure porism: given two nested ellipses (or any two conics in general position), if there exists ONE n-gon inscribed in the outer conic and circumscribed about the inner conic, then there exists an entire one-parameter family of such n-gons — one starting at every single point of the outer conic.',
      'Graves\'s string theorem: if the outer and inner ellipses are CONFOCAL, take any point P on the outer ellipse and draw the two tangents PA, PB to the inner ellipse. The excess length (PA + PB) - arc(AB) (where arc(AB) is the minor arc of the inner ellipse between the contact points) is strictly constant as P moves around the outer ellipse!',
      'Constant perimeter corollary: consequently, for any closed Poncelet n-gon inscribed in an outer ellipse and circumscribed about a confocal inner ellipse, the total perimeter of the n-gon is strictly independent of the starting vertex.',
    ],
    proof_techniques: [
      'Prove Graves\'s theorem by differentiating (or taking an infinitesimal step) along the outer ellipse: let P move by ds along the outer curve. Because the outer ellipse bisects the external angle between tangents PA and PB (same normal bisects angle APB by confocal isogonality!), the first-order changes in PA and PB along ds satisfy d(PA + PB) = ds_A + ds_B = d(arc(AB)), giving zero net derivative!',
      'For the classic triangle case (n = 3) with two circles (R, r, center distance d), Poncelet\'s closure condition collapses to Euler\'s formula R^2 - d^2 = 2Rr — the exact famous identity governing circumcircle and incircle of a triangle!',
    ],
    common_pitfalls: [
      'Graves\'s constant-excess theorem requires the two ellipses to be CONFOCAL (sharing the exact same two foci F1, F2). Poncelet\'s closure porism holds for ANY two nested ellipses, but the perimeter stays constant ONLY in the confocal case.',
      'In Graves\'s theorem, remember to subtract the arc AB between the two contact points on the inner ellipse — PA + PB by itself is NOT constant.',
    ],
    degenerate_limits: [
      'As the inner confocal ellipse shrinks to the focal segment F1F2, tangents PA and PB become focal segments PF1 and PF2, arc(AB) becomes 2c = F1F2, and Graves\'s theorem collapses directly to the defining ellipse equation PF1 + PF2 = 2a!',
      'For two concentric circles of radii R and r, Graves\'s constant equals 2*sqrt(R^2 - r^2) - 2*r*arccos(r/R), and Poncelet n-gons are simply regular n-gons with r = R*cos(pi/n).',
    ],
    olympiad_use: [
      'Provides the conceptual bridge connecting Euler\'s triangle formula R^2 - d^2 = 2Rr, Steiner\'s porism for circles, elliptic billiards, and the string construction of confocal ellipses.',
      'In contest problems where an n-gon is inscribed in one ellipse and tangent to another, check whether they are confocal to immediately unlock constant excess or equal angles at every vertex.',
    ],
    problem_archetypes: [
      'Show that a point tied to a closed loop of string wrapped around an inner ellipse traces a larger confocal ellipse (the gardener\'s proof of Graves\'s theorem!).',
      'Prove that triangles inscribed in a fixed circle and tangent to a fixed confocal/conic curve share a constant property (Euler/Chapple/Poncelet).',
    ],
  },
  ellipse_director_circle: {
    key_invariants: [
      'Monge (director) circle equation: the locus of all points P from which two perpendicular tangents can be drawn to the ellipse x^2/a^2 + y^2/b^2 = 1 is the circle x^2 + y^2 = a^2 + b^2, centered at O with radius sqrt(a^2 + b^2).',
      'Bounding rectangle property: every rectangle circumscribed around the ellipse (all four sides tangent to the ellipse) has all four vertices lying on the director circle, so its diagonal length is ALWAYS 2*sqrt(a^2 + b^2), completely independent of its tilt angle.',
      'Tangent-normal distance law: if a line of slope m is tangent to the ellipse, its y-intercept satisfies c^2 = a^2*m^2 + b^2. Multiplying two perpendicular slopes m and -1/m and adding the two squared distance relations cancels m completely to yield x^2 + y^2 = a^2 + b^2.',
    ],
    proof_techniques: [
      'Cleanest 3-line algebraic proof: write a tangent of slope m as y - m*x = +-sqrt(a^2*m^2 + b^2), and the perpendicular tangent through (x, y) as m*y + x = +-sqrt(a^2 + b^2*m^2). Square both equations and add: the cross-terms -2mxy and +2mxy cancel identically, yielding (1 + m^2)(x^2 + y^2) = (1 + m^2)(a^2 + b^2), so x^2 + y^2 = a^2 + b^2!',
      'Geometric support-function proof: the perpendicular distances from O to two orthogonal tangents are h(phi) and h(phi + pi/2). By Pythagoras, OP^2 = h(phi)^2 + h(phi + pi/2)^2 = (a^2*cos^2(phi) + b^2*sin^2(phi)) + (a^2*sin^2(phi) + b^2*cos^2(phi)) = a^2 + b^2!',
    ],
    common_pitfalls: [
      'Do not confuse the director circle (radius sqrt(a^2 + b^2), locus of perpendicular tangent intersections) with the auxiliary circle (radius a, pedal locus of the foci). Notice sqrt(a^2 + b^2) > a for every non-degenerate ellipse.',
      'Points inside the director circle see the ellipse at an obtuse angle (> 90°), points on it at exactly 90°, and points outside it at an acute angle (< 90°).',
    ],
    degenerate_limits: [
      'Circle limit (a = b = r): the director circle has radius r*sqrt(2), matching the diagonal of a circumscribed square around the circle.',
      'Flat segment limit (b -> 0): the ellipse collapses to the segment [-a, a], and the director circle becomes the circle with diameter [-a, a] (radius a), since right angles subtend a diameter!',
      'Parabola limit (a, c -> infinity with a - c = p/2 fixed): the arc of the director circle near the vertex flattens straight into the directrix line x = -p/2.',
    ],
    olympiad_use: [
      'Whenever an Olympiad geometry or optimization problem involves a rotated ellipse squeezed inside an axis-aligned rectangle (or two perpendicular tangents), immediately note that the center lies at distance sqrt(a^2 + b^2) from each corner!',
      'Gives an instant bound on the radius of the smallest circle containing all corners of any bounding rectangle.',
    ],
    problem_archetypes: [
      'An ellipse moves while remaining tangent to the positive x- and y-axes; find the locus of its center (a quarter-circle of radius sqrt(a^2 + b^2)!).',
      'Prove that the diagonal of any rectangle circumscribed about a fixed ellipse has constant length.',
    ],
  },
  ellipse_conjugate_diameters: {
    key_invariants: [
      'Mutual bisection definition: two diameters OP and OQ of an ellipse are conjugate iff the tangents at P and Q are parallel to the other diameter (equivalently, Q\'s diameter bisects all chords parallel to P\'s diameter, and vice versa). In eccentric angles, their parameters satisfy theta_Q = theta_P +- pi/2.',
      'Apollonius\'s first theorem (sum of squares): for any pair of conjugate semi-diameters a\' = OP and b\' = OQ, the sum of their squared lengths is strictly constant: a\'^2 + b\'^2 = a^2 + b^2.',
      'Apollonius\'s second theorem (constant area): the area of the parallelogram formed by the four tangents at P, Q, -P, -Q is strictly constant and equal to 4ab (so area(triangle OPQ) = ab / 2 for every conjugate pair!).',
    ],
    proof_techniques: [
      'Apply the affine map (x, y) -> (x/a, y/b) to turn the ellipse into the unit circle: conjugate diameters map directly to PERPENDICULAR diameters of the unit circle! Since affine maps preserve midpoints, parallelism, tangency, and scale all areas by 1/(ab), the bounding tangent parallelogram maps to a square of area 4 — immediately proving constant area 4ab!',
      'For the sum of squares, write P = (a*cos(theta), b*sin(theta)) and Q = (-a*sin(theta), b*cos(theta)). Direct expansion gives OP^2 + OQ^2 = a^2*(cos^2 + sin^2) + b^2*(sin^2 + cos^2) = a^2 + b^2 in one line!',
    ],
    common_pitfalls: [
      'Conjugate diameters are NOT generally perpendicular — they are perpendicular ONLY when they coincide with the major and minor axes (or when the ellipse is a circle).',
      'When writing slopes m1 and m2 of two conjugate diameters on x^2/a^2 + y^2/b^2 = 1, the relation is m1 * m2 = -b^2 / a^2 (NOT -1!).',
    ],
    degenerate_limits: [
      'For a circle (a = b = r), conjugate diameters are simply perpendicular diameters, and the bounding parallelogram is always a square of area 4r^2.',
      'When P is a major-axis vertex (theta = 0), Q is a minor-axis vertex (theta = pi/2), recovering a^2 + b^2 and the bounding rectangle of area 4ab.',
    ],
    olympiad_use: [
      'The affine dictionary turns every perpendicular-diameter property of circles into a conjugate-diameter property of ellipses (including minimum/maximum inscribed triangle and parallelogram areas!).',
      'Notice the bonus Apollonius link: if a rectangle is rotated around an ellipse, the chord of contact joins conjugate points when the rectangle becomes a parallelogram.',
    ],
    problem_archetypes: [
      'Find the minimum area of a parallelogram circumscribed about (or maximum area inscribed in) an ellipse — both reduce immediately to conjugate diameters (area 4ab and 2ab).',
      'Given an ellipse and a direction, construct the midpoint locus of parallel chords (the conjugate diameter) synthetically.',
    ],
  },
  ellipse_steiner_marden: {
    key_invariants: [
      'Steiner inellipse properties: the unique ellipse tangent to the three sides of triangle ABC at their midpoints D, E, F. It is centered at the centroid G, is the UNIQUE ellipse of maximum area inscribed in ABC (area = pi / (3*sqrt(3)) * Area(ABC)), and its axes/area scale cleanly under affine maps.',
      'Steiner circumellipse properties: the unique ellipse passing through vertices A, B, C whose center is the centroid G. It is the UNIQUE ellipse of minimum area circumscribed about ABC (area = 4 * pi / (3*sqrt(3)) * Area(ABC)), and is precisely the image of the Steiner inellipse under the homothety centered at G with factor -2.',
      'Marden\'s theorem (complex polynomial roots): identify vertices A, B, C with complex numbers z1, z2, z3, and set p(z) = (z - z1)(z - z2)(z - z3). The two foci F1 and F2 of the Steiner inellipse are the exact two roots of the derivative polynomial p\'(z) = 0! (And G = (z1 + z2 + z3)/3 is the unique root of p\'\'(z) = 0.)',
    ],
    proof_techniques: [
      'Affine normalization solves almost all area/tangency facts in two lines: map triangle ABC affinely to an equilateral triangle! Since affine maps preserve midpoints, centroids, tangency, and area ratios, the Steiner inellipse maps to the incircle (radius r) and circumellipse to the circumcircle (radius 2r = R). Comparing areas gives pi*r^2 / (3*sqrt(3)*r^2) = pi/(3*sqrt(3)) and factor 4 between circum- and inellipse!',
      'To prove Marden\'s theorem cleanly via Siebeck\'s lemma, express p\'(z)/p(z) = 1/(z - z1) + 1/(z - z2) + 1/(z - z3) = 0 and use the fact that if z0 is a root of p\'(z) = 0, then the three sides subtend angles satisfying the exact isogonal focal reflection property of an inconic (plus checking the midpoint contact condition using the double-root geometry of the derivative).',
    ],
    common_pitfalls: [
      'Marden\'s theorem gives the foci of the Steiner INELLIPSE (tangent at midpoints), NOT the Steiner circumellipse. (The circumellipse is homothetic by -2 about G, so its foci are the images of F1, F2 under that -2 homothety about G!)',
      'The Steiner inellipse is affine-invariant, so its foci are NOT generally the incenter, circumcenter, or Brocard points (they coincide with I = O = G only in an equilateral triangle).',
    ],
    degenerate_limits: [
      'Equilateral triangle: p\'(z) has a double root at G, so F1 = F2 = G, and both Steiner ellipses become concentric circles (the incircle and circumcircle).',
      'Right triangle with right angle at C: G sits at (A + B)/3, and the two foci remain distinct inside ABC (never at the right-angle vertex).',
    ],
    olympiad_use: [
      'Connects complex analysis (Gauss-Lucas theorem), affine geometry, and optimization (minimal bounding ellipse / maximal inscribed ellipse) into one celebrated theorem.',
      'Whenever an Olympiad problem asks about an ellipse centered at the centroid G touching sides of a triangle or passing through its vertices, immediately recognize Steiner\'s inellipse or circumellipse and normalize ABC to an equilateral triangle!',
    ],
    problem_archetypes: [
      'Prove that among all ellipses inscribed in triangle ABC, the one touching the side midpoints has strictly maximal area.',
      'Locate the foci of an inconic given a cubic polynomial whose roots are the vertices of the triangle (Marden\'s theorem).',
    ],
  },
  ellipse_fregier_point: {
    key_invariants: [
      'Right-angle chord concurrency: fix any point P(x0, y0) on the ellipse x^2/a^2 + y^2/b^2 = 1. Every chord AB of the ellipse that subtends a right angle at P (angle APB = 90°) passes through a single fixed point Q (the Fregier point of P).',
      'Explicit formula and normal incidence: Q = (lambda * x0, -lambda * y0), where lambda = (a^2 - b^2) / (a^2 + b^2) (note 0 <= lambda < 1). Q always lies strictly on the normal line to the ellipse at P.',
      'Shrunk locus: as P moves around the ellipse, its Fregier point Q traces a similar, concentric ellipse scaled down by factor lambda = (a^2 - b^2)/(a^2 + b^2) about the center O (reflected across the x-axis, which leaves the ellipse unchanged).',
    ],
    proof_techniques: [
      'Translate the origin to P(x0, y0) and write the ellipse as a quadratic in (X, Y): A*X^2 + B*Y^2 + 2g*X + 2f*Y = 0. Homogenize with a line L: u*X + v*Y = 1 to get the pair of lines PA, PB through the new origin: A*X^2 + B*Y^2 + (2g*X + 2f*Y)(u*X + v*Y) = 0. Perpendicularity (sum of coefficients of X^2 and Y^2 equals 0) yields (A + B) + 2g*u + 2f*v = 0 — a LINEAR equation in (u, v), proving EVERY such line u*X + v*Y = 1 passes through the fixed point (2g/(A+B), 2f/(A+B))!',
      'Translating back from P(x0, y0) gives Q = (x0 - (2b^2*x0)/(a^2+b^2), y0 - (2a^2*y0)/(a^2+b^2)) = ((a^2-b^2)/(a^2+b^2) * x0, -(a^2-b^2)/(a^2+b^2) * y0)! Check the normal vector at P: Q - P = -2/(a^2+b^2) * (b^2*x0, a^2*y0), which is strictly parallel to the normal vector (x0/a^2, y0/b^2)!',
    ],
    common_pitfalls: [
      'Do not confuse the Fregier ratio lambda = (a^2 - b^2) / (a^2 + b^2) with the eccentricity e = sqrt(a^2 - b^2) / a or e^2 = (a^2 - b^2) / a^2! They are distinct numbers.',
      'Be careful with the minus sign on the y-coordinate: Q = (lambda * x0, -lambda * y0), NOT (+lambda * x0, +lambda * y0).',
    ],
    degenerate_limits: [
      'Circle limit (a = b): lambda = 0, so Q = (0, 0) — the center O itself! Every chord subtending 90° at a point on a circle is a diameter, passing through O.',
      'Parabola limit (shift origin to vertex (-a, 0) and let a, b -> infinity with b^2/a = 2p fixed): Q converges to the parabola Fregier point (x_local + 4p, -y_local) on the normal.',
    ],
    olympiad_use: [
      'Fregier\'s theorem is an instant killer for any "right angle inscribed in a conic" concurrency problem — and notice it holds projectively via Desargues Involution Theorem (the right-angle involution on lines through P maps chord AB to a fixed point on the normal, the pole of the involution!).',
      'Even better: because Q lies on the normal at P, whenever two chords AB and CD both subtend 90° at P, the intersection AB cap CD immediately gives you the direction of the normal (and hence the tangent!) at P without any calculus.',
    ],
    problem_archetypes: [
      'Prove that the hypotenuse AB of every right triangle PAB inscribed in an ellipse passes through a fixed point lying on the normal at P.',
      'Find the locus of the Fregier point as P traverses an ellipse (a concentric ellipse scaled by (a^2 - b^2)/(a^2 + b^2)).',
    ],
  },
  ellipse_affine_transfer: {
    key_invariants: [
      'Compression map dictionary: the standard ellipse x^2/a^2 + y^2/b^2 = 1 is the exact image of its auxiliary circle x^2 + y^2 = a^2 under the vertical scaling T(x, y) = (x, (b/a)*y). Conversely, stretching y by a/b maps any ellipse back to a circle.',
      'Affine-invariant properties (ALWAYS preserved): collinearity, concurrency, tangency, parallelism, ratios of lengths along parallel lines, midpoints, centroids, harmonic bundles, and ALL ratios of areas (every area multiplies by the constant determinant det(T) = b/a).',
      'Non-invariant metric properties (BROKEN by affine maps): angles, perpendicularity, distance ratios along non-parallel lines, circle-ness, circumcenters, incenters, orthocenters, and foci.',
    ],
    proof_techniques: [
      'To prove any affine-invariant statement on an ellipse (like maximum inscribed triangle area, Pascal\'s theorem, midpoint collinearity, or Steiner inellipse tangency), apply T^-1 to transform the ellipse into a circle where symmetry makes the theorem trivial, then apply T back!',
      'To transfer triangle area optimization: a triangle inscribed in a circle has maximum area iff it is equilateral (area = 3*sqrt(3)/4 * a^2). Multiplying by b/a immediately proves the maximum area of a triangle inscribed in an ellipse is 3*sqrt(3)/4 * a*b — achieved by ALL triangles whose eccentric angles differ by 2*pi/3!',
    ],
    common_pitfalls: [
      'NEVER transfer a statement involving angles, right angles, orthocenters, circumcenters, or foci via an affine map! For example, the image of a circle\'s center IS the ellipse\'s center, but the image of a perpendicular bisector is NOT a perpendicular bisector, and the focus does NOT map to the circle\'s center.',
      'Check that a chord intersection or tangent condition uses only incidence/parallelism/ratios along the same line before invoking the circle-to-ellipse transfer.',
    ],
    degenerate_limits: [
      'When b/a = 1, T is the identity map (circle stays a circle).',
      'When b/a -> 0, the ellipse flattens onto the major axis segment [-a, a], and det(T) -> 0 collapses every area to 0 while preserving midpoint ratios along the line.',
    ],
    olympiad_use: [
      'One of the greatest time-savers on Olympiads: whenever a problem states "given an ellipse" and asks only about tangents, midpoints, centroids, parallelism, or area ratios, normalize the ellipse straight to the unit circle x^2 + y^2 = 1 and forget a and b completely!',
      'Turns the Steiner inellipse and circumellipse problems into elementary equilateral-triangle facts in one sentence.',
    ],
    problem_archetypes: [
      'Prove that the locus of midpoints of chords of an ellipse parallel to a fixed line is a straight line through the center (affine image of a perpendicular diameter of a circle).',
      'Maximize or minimize areas of polygons inscribed in or circumscribed about an ellipse.',
    ],
  },
  ext_support_function_extrema: {
    key_invariants: [
      'Cauchy-Schwarz support function: for the ellipse x^2/a^2 + y^2/b^2 = 1 and any vector (p, q), the linear functional p*x + q*y achieves its exact maximum sqrt(a^2*p^2 + b^2*q^2) at the unique point (a^2*p/M, b^2*q/M) where the tangent is perpendicular to (p, q).',
      'Normal-angle form: setting (p, q) = (cos(phi), sin(phi)), the perpendicular distance from the center O to the tangent with outward unit normal (cos(phi), sin(phi)) is h(phi) = sqrt(a^2*cos^2(phi) + b^2*sin^2(phi)).',
      'Classical extremal areas: the maximum area of an inscribed triangle is (3*sqrt(3)/4)*a*b; of an inscribed quadrilateral or rectangle is 2*a*b; and the minimum area of a circumscribed triangle is 3*sqrt(3)*a*b (achieved when the contact points are side midpoints — the Steiner inellipse!).',
    ],
    proof_techniques: [
      'Apply Cauchy-Schwarz directly: (p*x + q*y)^2 = ((a*p)*(x/a) + (b*q)*(y/b))^2 <= (a^2*p^2 + b^2*q^2)(x^2/a^2 + y^2/b^2) = a^2*p^2 + b^2*q^2. Equality holds iff (x/a) : (y/b) = (a*p) : (b*q), which is precisely the point whose tangent normal is proportional to (p, q)!',
      'For the director circle in one line: h(phi)^2 + h(phi + pi/2)^2 = (a^2*cos^2(phi) + b^2*sin^2(phi)) + (a^2*sin^2(phi) + b^2*cos^2(phi)) = a^2 + b^2, proving every circumscribed rectangle has diagonal 2*sqrt(a^2 + b^2).',
      'Combine with the affine map (x, y) -> (x/a, y/b) to prove inscribed/circumscribed polygon area bounds using Jensen\'s inequality on sin(theta).',
    ],
    common_pitfalls: [
      'Notice the maximum of p*x + q*y is NOT attained at the point on the ellipse parallel to (p, q), unless (p, q) lies along an axis! It is attained at (a^2*p, b^2*q) / sqrt(a^2*p^2 + b^2*q^2), whose outward NORMAL is parallel to (p, q).',
      'Remember that the distance from the origin to a tangent is h(phi) = sqrt(a^2*cos^2(phi) + b^2*sin^2(phi)), NOT the radius r(phi) of the ellipse in direction phi.',
    ],
    degenerate_limits: [
      'For a circle (a = b = r), h(phi) = r is constant, and Cauchy-Schwarz reduces to |p*x + q*y| <= r*sqrt(p^2 + q^2).',
      'When (p, q) = (1, 0), h(0) = a (semi-major axis); when (p, q) = (0, 1), h(pi/2) = b (semi-minor axis).',
    ],
    olympiad_use: [
      'Provides crisp, zero-calculus proofs of optimization bounds on ellipses and turns tangent conditions into elementary algebraic inequalities.',
      'The tangent-line condition |p*x + q*y| <= sqrt(a^2*p^2 + b^2*q^2) is the fastest way to check whether a line intersects, touches, or misses an ellipse.',
    ],
    problem_archetypes: [
      'Find the maximum or minimum value of p*x + q*y (or distance from a fixed line) over all points (x, y) on an ellipse.',
      'Prove the width/shadow of a rotated ellipse or bound the area of a triangle/rectangle inscribed in an ellipse.',
    ],
  },
};
