import type { ExpandedConceptNotes } from './types';

export const PROJECTIVE_A_NOTES: Record<string, ExpandedConceptNotes> = {
  conic_unified_focus_directrix: {
    key_invariants: [
      'Unified eccentricity definition: every non-degenerate conic (except the circle, obtained as the limit e -> 0 with directrix sent to infinity) is the exact locus of points P satisfying PF = e * d(P, directrix), where e < 1 is an ellipse, e = 1 is a parabola, and e > 1 is a hyperbola. Projectively, the directrix is simply the polar line of the focus F.',
      'Polar equation from focus F: placing F at the pole and the axis perpendicular to the directrix gives r = l / (1 + e * cos(theta)), where the semi-latus rectum is l = b^2 / a for central conics (ellipse and hyperbola) and l = 2a for the parabola y^2 = 4ax.',
      'Harmonic focal-chord law: for any chord PQ passing through focus F (at angles theta and theta + pi), the signed polar radii r1, r2 satisfy 1/r1 + 1/r2 = 2/l identically. When F lies on segment PQ (always true for ellipses, parabolas, and single-branch hyperbola chords), this is 1/FP + 1/FQ = 2/l; for a hyperbola chord crossing both branches, F lies outside segment PQ and unsigned distances satisfy |1/FP - 1/FQ| = 2/l.',
      'Directrix tangent intersection: the tangents at the endpoints P and Q of any focal chord intersect at a point T lying on the directrix, and segment FT is strictly perpendicular to chord PQ.',
    ],
    proof_techniques: [
      'Derive the harmonic law in one line from the polar equation: r1 = l / (1 + e*cos(theta)) and r2 = l / (1 - e*cos(theta)), so 1/r1 + 1/r2 = ((1 + e*cos(theta)) + (1 - e*cos(theta))) / l = 2/l. Remember that r1 and r2 are positive only when both points lie on the same branch as F.',
      'Prove T lies on the directrix via pole-polar reciprocity (La Hire): since F lies on the chord of contact PQ, the pole T of PQ must lie on the polar of F, which is the directrix.',
    ],
    common_pitfalls: [
      'Be careful with the factor of 2 in the semi-latus rectum l: the FULL latus rectum length is 2l (so 2b^2/a for ellipses/hyperbolas and 4a for y^2 = 4ax), while l itself is HALF that length (b^2/a or 2a).',
      'In the hyperbola polar equation r = l / (1 + e*cos(theta)), negative values of r indicate points on the opposite branch reflected through the origin F (angle theta + pi). When a chord crosses both branches, unsigned 1/FP + 1/FQ = 2/l fails; use signed r1, r2 instead.',
    ],
    degenerate_limits: [
      'Circle limit (e -> 0): the directrix escapes to infinity at distance l / e -> infinity, and r = l is constant.',
      'Parabola transition (e = 1): r = l / (1 + cos(theta)) sends theta = pi to infinity, leaving a single open branch.',
    ],
    olympiad_use: [
      'The polar equation r = l / (1 + e*cos(theta)) crushes contest problems asking about sums/reciprocals of focal chord lengths, rotating perpendicular focal chords (1/r(theta) + 1/r(theta + pi/2) patterns), and constant focal ratios.',
      'Remember the directrix-focus polar duality: any line through F has its pole on the directrix, and conversely the chord of contact from any point T on the directrix passes through F.',
    ],
    problem_archetypes: [
      'Prove that for two perpendicular focal chords PQ and RS of any conic, 1/(r1*r2) + 1/(r3*r4) = (2 - e^2)/l^2 is constant in signed polar radii (equal to unsigned 1/(FP*FQ) + 1/(FR*FS) for ellipses, parabolas, and same-branch hyperbola chords).',
      'Use PF = e * d(P, directrix) to prove that a focal chord subtends a right angle between F and the tangent intersection T on the directrix.',
    ],
  },
  proj_dandelin_spheres: {
    key_invariants: [
      'Sphere-tangency focus theorem: inside a right circular double cone, place spheres tangent simultaneously to the cone (along horizontal circles C1, C2) and to a slicing plane Pi (at points F1, F2). Then F1 and F2 are the exact foci of the conic section cut out by Pi.',
      'Directrix intersection rule: each plane containing a tangency circle C_i meets the slicing plane Pi in a directrix line d_i of the conic, and the eccentricity equals e = sin(beta) / cos(alpha), where alpha is the cone\'s half-opening angle and beta is the tilt angle of Pi from the horizontal.',
      'Constant focal sum/difference: because all tangents from an external point P to the same sphere have equal length, PF1 = PT1 and PF2 = PT2 along the cone generator through P. For an ellipse, PF1 + PF2 = PT1 + PT2 = T1T2 = 2a; for a hyperbola (one sphere in each nappe), |PF1 - PF2| = |PT1 - PT2| = T1T2 = 2a.',
    ],
    proof_techniques: [
      'Pure 3D tangent-equality proof: pick any point P on the conic curve. Segment PF1 lies in Pi and touches sphere S1 at F1; the cone generator through P touches S1 along circle C1 at T1. Equal tangent lengths to a sphere give PF1 = PT1, and similarly PF2 = PT2. Since the distance T1T2 between the two parallel horizontal circles along any generator is constant, PF1 +- PF2 = 2a without a single coordinate!',
      'To extract the eccentricity PF1 / d(P, d1) = e, drop a perpendicular PH from P to the horizontal plane of circle C1, and a perpendicular PQ from P to the directrix line d1. Right-triangle trigonometry gives PH = PT1 * cos(alpha) = PF1 * cos(alpha) and PH = PQ * sin(beta), dividing immediately to PF1 / PQ = sin(beta) / cos(alpha)!',
    ],
    common_pitfalls: [
      'For a hyperbola, the two Dandelin spheres sit in OPPOSITE nappes of the double cone (one above the apex, one below), NOT both inside the same nappe. Thus P lies outside the segment T1T2 along the generator, giving |PF1 - PF2| = T1T2.',
      'Make sure alpha is measured between the cone generator and the axis (so a horizontal plane has beta = 0 and a plane parallel to a generator has beta = pi/2 - alpha, giving sin(beta) = cos(alpha) and e = 1!).',
    ],
    degenerate_limits: [
      'Horizontal slice (beta = 0): both spheres touch the plane at the exact same point on the cone\'s axis, so F1 = F2, e = 0, and the section is a circle.',
      'Parallel-to-generator slice (beta = pi/2 - alpha): only ONE Dandelin sphere fits inside the cone (the second escapes to infinity), giving a parabola with e = 1.',
      'Plane passing through the apex: the Dandelin spheres shrink to radius 0 at the apex, yielding a point, a tangent line (double line), or two intersecting lines.',
    ],
    olympiad_use: [
      'Provides the definitive zero-algebra proof of why slicing a cone produces the exact same curves defined by PF1 +- PF2 = 2a and PF = e * d(P, directrix).',
      'Inspires 3D sphere-lifting proofs in solid geometry problems (e.g., Monge\'s theorem on three circles, or planes cutting cylinders and cones).',
    ],
    problem_archetypes: [
      'Given a sphere inside a cylinder cut by an oblique plane, prove the cross-section is an ellipse whose foci are the sphere contact points.',
      'Compute the eccentricity or semi-axes of a conic obtained by tilting a plane through a right circular cone of given apex angle.',
    ],
  },
  conic_parametrization_toolkit: {
    key_invariants: [
      'Parabola y^2 = 4ax: point P(t) = (a*t^2, 2a*t); chord joining t1, t2 is 2x - (t1 + t2)*y + 2a*t1*t2 = 0; tangent at t is x - t*y + a*t^2 = 0; normal at t is t*x + y = a*t^3 + 2a*t.',
      'Ellipse x^2/a^2 + y^2/b^2 = 1: eccentric angle P(theta) = (a*cos(theta), b*sin(theta)); chord(alpha, beta) is (x/a)*cos((alpha+beta)/2) + (y/b)*sin((alpha+beta)/2) = cos((alpha-beta)/2); tangent(theta) is (x/a)*cos(theta) + (y/b)*sin(theta) = 1.',
      'Hyperbola x^2/a^2 - y^2/b^2 = 1: trigonometric form (a*sec(theta), b*tan(theta)) or rational form ((a/2)(t + 1/t), (b/2)(t - 1/t)) with t != 0 (smoothly covering BOTH branches with no asymptote blow-up at theta = +-pi/2!).',
      'Rectangular hyperbola xy = k^2: P(t) = (k*t, k/t); chord(t1, t2) is x + t1*t2*y = k*(t1 + t2); tangent(t) is x + t^2*y = 2kt; normal(t) is t^3*x - t*y = k*(t^4 - 1).',
    ],
    proof_techniques: [
      'Substitute the parametrization directly into any line equation A*x + B*y + C = 0 (or circle equation) to turn geometric incidence into a polynomial equation in t whose Vieta relations immediately yield collinearity, concurrency, or concyclicity!',
      'For the ellipse, convert (cos(theta), sin(theta)) via the Weierstrass half-angle substitution t = tan(theta/2) into ((1 - t^2)/(1 + t^2), 2t/(1 + t^2)) whenever rational Vieta algebra is cleaner than trig identities.',
    ],
    common_pitfalls: [
      'On the ellipse, the eccentric angle theta is NOT the polar angle measured from the center O (it satisfies tan(polar) = (b/a)*tan(theta)); it is the angle of the corresponding point on the auxiliary circle x^2 + y^2 = a^2.',
      'On the hyperbola, (a*cosh(u), b*sinh(u)) covers only the RIGHT branch (x > 0), whereas ((a/2)(t + 1/t), (b/2)(t - 1/t)) covers the right branch for t > 0 and the left branch for t < 0.',
    ],
    degenerate_limits: [
      'Setting t1 = t2 in any chord equation recovers the exact tangent equation at t1 smoothly.',
      'Letting t -> 0 or t -> infinity on xy = k^2 sends the point out to infinity along the two perpendicular asymptotes.',
    ],
    olympiad_use: [
      'Choosing the right parametrization converts messy square roots into clean rational or symmetric polynomial expressions where Vieta\'s formulas do all the heavy lifting.',
      'In particular, parabola t-parameters and rectangular hyperbola xy = k^2 parameters routinely shorten IMO/INMO analytic solutions from two pages to ten lines.',
    ],
    problem_archetypes: [
      'Prove that three points on a parabola/hyperbola are collinear or four points are concyclic by plugging parametric coordinates into a line/circle equation.',
      'Find the locus of the intersection of tangents or midpoint of chords subject to a symmetric relation between t1 and t2.',
    ],
  },
  conic_general_equation_classification: {
    key_invariants: [
      'Five-point uniqueness: the general second-degree equation A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0 has six homogeneous coefficients (5 independent ratios), so 5 points in general position (no 4 collinear) determine a UNIQUE conic, while 4 points determine a one-parameter pencil.',
      'Degeneracy determinant: form the symmetric 3x3 matrix M = [[A, B/2, D/2], [B/2, C, E/2], [D/2, E/2, F]]. The conic is degenerate (pair of real lines, double line, or single real point) iff det(M) = 0.',
      'Rotation-invariant classification (non-degenerate case): the discriminant Delta = B^2 - 4AC classifies ellipses (Delta < 0), parabolas (Delta = 0), and hyperbolas (Delta > 0). In addition, A + C (the trace) and B^2 - 4AC are invariant under all rigid rotations and translations.',
      'Special metric tests: the conic is a CIRCLE iff A = C and B = 0 (equivalent to passing through the circular points I, J at infinity); it is a RECTANGULAR HYPERBOLA iff A + C = 0 (with det(M) != 0).',
    ],
    proof_techniques: [
      'To eliminate the cross-term B*xy by rotating axes through angle theta, choose tan(2*theta) = B / (A - C) (or theta = pi/4 if A = C). Since the 2x2 upper-left block Q = [[A, B/2], [B/2, C]] is orthogonally diagonalized, both trace(Q) = A + C and -4*det(Q) = B^2 - 4AC remain strictly unchanged!',
      'To find the center (h, k) of a central conic (B^2 - 4AC != 0) without rotating, simply solve the linear partial-derivative system dS/dx = 0 and dS/dy = 0 (i.e., 2Ax + By + D = 0 and Bx + 2Cy + E = 0).',
    ],
    common_pitfalls: [
      'Do NOT classify solely by B^2 - 4AC without first checking det(M) != 0! For example, x^2 - y^2 = 0 has B^2 - 4AC = 4 > 0, yet it is a degenerate pair of intersecting lines (NOT a hyperbola); similarly, x^2 + y^2 = 0 is a single point, and x^2 + y^2 + 1 = 0 is the empty set in R^2.',
      'For A = C and B = 0, always check whether the completed-square radius squared is strictly positive (real circle), zero (point), or negative (empty/imaginary circle).',
    ],
    degenerate_limits: [
      'When det(M) = 0 and B^2 - 4AC > 0: two real intersecting lines (and if A + C = 0, two perpendicular lines).',
      'When det(M) = 0 and B^2 - 4AC = 0: two parallel lines, a single double line, or two parallel imaginary lines.',
      'When det(M) = 0 and B^2 - 4AC < 0: a single real point (intersection of two complex conjugate lines).',
    ],
    olympiad_use: [
      'Instant sanity check in coordinate geometry: whenever an equation of degree 2 pops out with A = C and B = 0, you immediately know it is a circle; whenever A + C = 0, you immediately know it is a rectangular hyperbola (or perpendicular lines)!',
      'Useful when showing five points lie on a conic or proving a locus is a parabola by verifying that the quadratic part factors as a perfect square (p*x + q*y)^2.',
    ],
    problem_archetypes: [
      'Identify the type, center, and axes of a tilted conic given by A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0.',
      'Determine the parameter values for which a family of quadratic equations degenerates into a pair of straight lines.',
    ],
  },
  conic_T_S1_polar_toolkit: {
    key_invariants: [
      'Polarization operator T = 0: for any conic S(x, y) = A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0 and point P(x1, y1), define T(x, y) = A*x*x1 + (B/2)(x*y1 + x1*y) + C*y*y1 + (D/2)(x + x1) + (E/2)(y + y1) + F. Then T = 0 is the polar line of P (becoming the tangent at P if S1 = 0, and the chord of contact if P is outside).',
      'Chord with given midpoint (T = S1): letting S1 = S(x1, y1), the unique chord of the conic whose midpoint is P(x1, y1) has the exact linear equation T = S1.',
      'Pair of tangents equation (S * S1 = T^2): for an external point P(x1, y1), the joint quadratic equation of the two tangents drawn from P to the conic is strictly S * S1 = T^2.',
    ],
    proof_techniques: [
      'Parameterize any line through P(x1, y1) as P + t*v and substitute into S = 0: you get a quadratic Q(v)*t^2 + 2*(T(P + v) - S1)*t + S1 = 0! All three formulas drop out immediately from this single quadratic: (1) midpoint at P means sum of roots t1 + t2 = 0 <=> coefficient of t is zero <=> T = S1; (2) tangency from P means repeated root (discriminant = 0) <=> (T - S1)^2 = Q(v)*S1, which rearranges via quadratic expansion directly to T^2 = S * S1!',
      'Notice the symmetry of T(P, Q) = P^T * M * Q: La Hire reciprocity (Q on polar of P <=> P on polar of Q) is literally the matrix transpose identity (P^T * M * Q) = (Q^T * M * P)!',
    ],
    common_pitfalls: [
      'When forming T from S, remember to replace x*y by (x*y1 + x1*y)/2, x by (x + x1)/2, and y by (y + y1)/2 — forgetting the factor of 1/2 ruins both T = 0 and T = S1.',
      'T = S1 always produces a line algebraically, even if P lies in a region where no real chord exists with midpoint P (for instance, outside an ellipse, the line misses the ellipse in R^2).',
    ],
    degenerate_limits: [
      'If P lies on the conic (S1 = 0), T = S1 collapses to T = 0 (the tangent at P), and S * S1 = T^2 collapses to T^2 = 0 (the tangent counted twice).',
      'If P is the center of a central conic, T = 0 produces a nonzero constant = 0, placing the polar on the line at infinity.',
    ],
    olympiad_use: [
      'Fastest algebraic toolkit in existence for tangent pairs, midpoint loci, and chords of contact — zero derivatives, zero discriminant bashing, works identically for circles, parabolas, ellipses, and hyperbolas!',
      'For the director circle, simply write S*S1 = T^2 and set the trace (coeff of x^2 + coeff of y^2) equal to zero: it yields x1^2 + y1^2 = a^2 + b^2 in TWO lines!',
    ],
    problem_archetypes: [
      'Find the locus of midpoints of chords of a conic passing through a fixed point (substitute that fixed point into T = S1 and solve for (x1, y1)!).',
      'Find the angle between two tangents from P(x1, y1) or prove they are perpendicular using the trace of S*S1 - T^2 = 0.',
    ],
  },
  conic_joukowski_complex: {
    key_invariants: [
      'Joukowski map formula: the holomorphic function w = z + 1/z maps every circle |z| = r (r > 1) bijectively onto the ellipse x^2 / (r + 1/r)^2 + y^2 / (r - 1/r)^2 = 1 with fixed foci at +-2, and maps every ray arg(z) = phi (phi != 0, pi/2, pi) onto a branch of the confocal hyperbola x^2 / (4*cos^2(phi)) - y^2 / (4*sin^2(phi)) = 1.',
      'Automatic confocal orthogonality: because w = z + 1/z is holomorphic (hence conformal) everywhere except the critical points z = +-1 (where w = +-2, the foci!), the orthogonal grid of concentric circles |z| = r and radial rays arg(z) = phi maps directly to an orthogonal grid of confocal ellipses and hyperbolas!',
      'General complex ellipse: every ellipse in the complex plane can be written as the affine image of the unit circle |z| = 1 via w(z) = alpha*z + beta*conj(z) + gamma (with |alpha| != |beta|), having center gamma, semi-major axis |alpha| + |beta|, and semi-minor axis ||alpha| - |beta||.',
    ],
    proof_techniques: [
      'Verify the ellipse equation in two lines: set z = r * e^(i*theta). Then w = (r + 1/r)*cos(theta) + i*(r - 1/r)*sin(theta), so x/(r + 1/r) = cos(theta) and y/(r - 1/r) = sin(theta). Squaring and adding gives the ellipse immediately, with c^2 = (r + 1/r)^2 - (r - 1/r)^2 = 4 (constant foci at +-2)!',
      'For the inverse relation: solving z^2 - w*z + 1 = 0 shows that the two preimages of w are reciprocals z and 1/z, explaining why both |z| = r and |z| = 1/r collapse onto the exact same ellipse!',
    ],
    common_pitfalls: [
      'The map w = z + 1/z is NOT conformal at z = +-1 because its derivative w\'(z) = 1 - 1/z^2 vanishes there — those critical points map precisely to the foci w = +-2 where the degenerate flat ellipse folds back on itself.',
      'Remember that the foci of w = z + 1/z sit at +-2 (NOT +-1!). To place foci at +-1, use w = (z + 1/z) / 2 instead.',
    ],
    degenerate_limits: [
      'Unit circle limit (r = 1): w = e^(i*theta) + e^(-i*theta) = 2*cos(theta), squashing the circle doubly onto the real focal segment [-2, 2].',
      'Large radius limit (r -> infinity): w ~ z, so the confocal ellipses become asymptotically circular.',
      'Special rays phi = 0, pi map to the outer rays [2, +infinity) and (-infinity, -2]; phi = +-pi/2 map to the imaginary axis (degenerate hyperbola).',
    ],
    olympiad_use: [
      'Gives an elegant complex-number model for ellipses and confocal families — turning ellipse problems (like Poncelet, Steiner, and chord identities) into unit-circle complex algebra!',
      'Using w(t) = a*t + b/t for |t| = 1 lets you compute midpoints, intersections, and tangent lines to an ellipse effortlessly with unit-circle conjugates (conj(t) = 1/t).',
    ],
    problem_archetypes: [
      'Prove that two confocal ellipses and hyperbolas meet perpendicularly using conformality of w = z + 1/z.',
      'Solve an ellipse tangent or Steiner inellipse problem using complex numbers via w = alpha*z + beta*conj(z) + gamma.',
    ],
  },
  cc_focal_reflection_circle_unified: {
    key_invariants: [
      'Unified focal reflection circle: for any central conic (ellipse or hyperbola) with foci F1, F2 and major semi-axis a, the reflection F1\' of focus F1 across ANY tangent line lies on circle(F2, 2a), and the three points F2, P (contact point), and F1\' are collinear. For a parabola, the reflection of F across any tangent lies on the directrix (limit of circle(F2, 2a) as F2 -> infinity).',
      'Unified pedal locus: the foot H of the perpendicular from a focus to ANY tangent line is the midpoint of F1F1\', so by homothety centered at F1 with factor 1/2, H lies on the auxiliary circle circle(O, a) for central conics, and on the vertex tangent line for a parabola.',
      'Dual tangent construction: given a focus F1 and the auxiliary circle (or vertex tangent), drawing the line through any point H on it perpendicular to F1H generates ALL tangents to the conic as an envelope!',
    ],
    proof_techniques: [
      'One proof rules them all: for a tangent at P, optical reflection implies F2, P, and F1\' are collinear. Thus F2F1\' = F2P + PF1\' = 2a (ellipse) or |F2P - PF1\'| = 2a (hyperbola). Applying homothety (F1, 1/2) sends F2 to the center O = mid(F1, F2), radius 2a to a, and F1\' to H = mid(F1, F1\') — proving H lies on circle(O, a)!',
      'Notice the converse gives the standard paper-folding construction: fold focus F1 onto points of circle(F2, 2a) (for F1 inside -> ellipse, F1 outside -> hyperbola) or onto a line (parabola); the crease is always tangent to the conic!',
    ],
    common_pitfalls: [
      'Remember which circle gets radius 2a and which gets radius a: the REFLECTION circle is centered at F2 with radius 2a; the PEDAL (auxiliary) circle is centered at O (midpoint of F1F2) with radius a.',
      'Check the collinearity order of F2, P, F1\': for an ellipse, P lies strictly BETWEEN F2 and F1\'; for a hyperbola, P lies outside segment F2F1\' (on the ray beyond F1\' or beyond F2).',
    ],
    degenerate_limits: [
      'Circle (F1 = F2 = O, a = r): the reflection circle is circle(O, 2r) and the pedal circle is circle(O, r) itself.',
      'Parabola (F2 -> infinity with F2 - a fixed at vertex): circle(F2, 2a) flattens into the directrix, and circle(O, a) flattens into the vertex tangent.',
    ],
    olympiad_use: [
      'This single unified lemma is the master key to synthetic conic problems in modern Olympiads (it immediately proves Poncelet\'s tangent-pair theorem, Lambert\'s parabola circumcircle, confocal orthogonality, and d(F1, l)*d(F2, l) = b^2!).',
      'Whenever a circle passes through the reflection of a point across three lines, check if those lines are tangent to a conic with foci at the point and the circle\'s center!',
    ],
    problem_archetypes: [
      'Prove three lines are tangent to a fixed ellipse/hyperbola with foci F1, F2 by showing the reflections of F1 across them lie on a circle centered at F2.',
      'Prove that the pedal feet of a point F on the sides of a triangle define an inscribed conic with F as one focus (and F* as the other focus!).',
    ],
  },
  cc_concyclic_criteria_osculating: {
    key_invariants: [
      'Four-point intersection limit: by Bezout\'s theorem, a circle and a non-circular conic intersect in at most 4 points (counted with multiplicity).',
      'Antiparallel chord theorem: four distinct points A, B, C, D on an axis-aligned non-circular conic are concyclic iff the chords AB and CD are equally inclined to the axes (i.e., slope(AB) + slope(CD) = 0).',
      'Unified parameter criteria: four points are concyclic iff t1 + t2 + t3 + t4 = 0 (parabola y^2 = 4ax); theta1 + theta2 + theta3 + theta4 = 0 mod 2*pi (ellipse eccentric angles); or t1 * t2 * t3 * t4 = 1 (rectangular hyperbola xy = k^2).',
      'Osculating circle fourth intersection: letting three points coalesce to a single point (t1 = t2 = t3 = t), the circle of curvature (osculating circle) at t cuts the conic again at parameter -3t (parabola), -3*theta (ellipse), or 1/t^3 (rectangular hyperbola xy = k^2).',
    ],
    proof_techniques: [
      'Universal algebraic proof of equal inclination: a circle x^2 + y^2 + 2g*x + 2f*y + c = 0 and a standard central conic x^2/a^2 +- y^2/b^2 = 1 share no x*y term! Therefore the combined pencil S_conic + lambda * S_circle = 0 has zero x*y term for ALL lambda. In particular, the degenerate pair of opposite chords (y - m1*x - c1)(y - m2*x - c2) = 0 must have x*y coefficient -(m1 + m2) = 0, forcing m1 + m2 = 0!',
      'To prove the three parameter formulas, plug the parametric coordinates into x^2 + y^2 + 2g*x + 2f*y + c = 0 and read the vanishing coefficient (t^3 coefficient = 0 for parabola; complex/trig sum = 0 for ellipse; e4 = 1 for xy = k^2).',
    ],
    common_pitfalls: [
      'The antiparallel condition slope(AB) + slope(CD) = 0 holds only relative to the conic\'s symmetry AXES (it does NOT apply directly to the tilted asymptote coordinates xy = k^2, where the product criterion t1*t2*t3*t4 = 1 applies instead!).',
      'Remember that for an ellipse, concyclicity gives sum(theta_i) = 0 (mod 2*pi), whereas concurrent normals give sum(theta_i) = pi (mod 2*pi).',
    ],
    degenerate_limits: [
      'Osculating circle at a vertex: at the parabola vertex t = 0, -3(0) = 0, so the osculating circle has 4-point contact (radius 2a) and meets the parabola nowhere else! Same at the four vertices of an ellipse (theta = 0, pi/2, pi, 3*pi/2).',
      'Circle tangent to a conic at two points (double contact): t1 = t2 and t3 = t4, so t3 = -t1 (parabola) or theta3 = -theta1 (ellipse) — meaning the contact chord is perpendicular to the axis of symmetry!',
    ],
    olympiad_use: [
      'One of the fastest tools in analytic Olympiad conic problems: proves concyclicity of four conic points in one line without ever finding the circle\'s center or radius!',
      'Also shows instantaneously why the circle of curvature at a generic point of a parabola crosses the curve (3-point contact at t plus a transverse 4th intersection at -3t).',
    ],
    problem_archetypes: [
      'Prove that two chords of a parabola or ellipse whose endpoints are concyclic make equal angles with the axis of symmetry.',
      'Find the fourth intersection point of the osculating circle at P with the conic, or locate the center of curvature from chord symmetry.',
    ],
  },
  cc_circle_tangency_loci: {
    key_invariants: [
      'Circle-and-point locus: let omega be a fixed circle (O, R) and F a fixed point. The centers P of all variable circles passing through F and tangent to omega satisfy PO + PF = R (an ELLIPSE with foci O, F) if F lies strictly inside omega, and |PO - PF| = R (a HYPERBOLA with foci O, F) if F lies strictly outside omega.',
      'Line-and-point locus: if omega is replaced by a fixed line L (with F not on L), the centers P of all circles through F tangent to L satisfy PF = d(P, L), which is a PARABOLA with focus F and directrix L.',
      'Paper-folding envelope duality: folding point F onto a moving point T of circle omega (or line L) creates a crease line that is the perpendicular bisector of FT. This crease passes through the circle center P and is strictly TANGENT to the exact same ellipse, hyperbola, or parabola at P!',
    ],
    proof_techniques: [
      'Check the center-distance sum/difference directly: if circle (P, r) passes through F, then r = PF. If it is internally tangent to (O, R), then PO = R - r = R - PF, so PO + PF = R! If externally tangent (for F outside), PO = R + r = R + PF, so PO - PF = R; if enclosing omega, PF - PO = R!',
      'To prove the perpendicular bisector of FT is tangent to the conic at P: note that T lies on line OP (tangency!), so for an ellipse, PF = PT and PO + PF = PO + PT = OT = R. Thus the crease reflects F onto T on circle(O, R) — the EXACT focal reflection circle property!',
    ],
    common_pitfalls: [
      'When F lies strictly OUTSIDE circle omega, the hyperbola locus has two branches: one branch consists of circles externally tangent to omega (PO - PF = R), while the other branch consists of circles enclosing omega internally (PF - PO = R).',
      'Make sure you fold F onto T on the circle/line: the crease line is the envelope of tangents to the conic, while the point P where the crease meets line OT traces the conic curve itself.',
    ],
    degenerate_limits: [
      'When F lies ON circle omega (OF = R), every circle through F tangent to omega has its center on the ray/line OF — degenerating to the single line OF (plus the point F itself).',
      'When F coincides with the center O, PO = R/2 is constant, giving a concentric circle of radius R/2 (eccentricity e = 0).',
    ],
    olympiad_use: [
      'Instant locus identification in geometric construction and Olympiad problems: whenever a moving circle touches two fixed circles or a circle and a line, rewrite the center distance as C1P +- C2P = r1 +- r2 to reveal a hidden ellipse, hyperbola, or parabola!',
      'Equally useful for origami/paper-folding questions about crease envelopes.',
    ],
    problem_archetypes: [
      'Find the locus of centers of circles tangent to two given circles (a pair of conics — ellipse/hyperbola — with foci at the two centers).',
      'Prove that the crease lines formed by folding a fixed point onto a fixed circle all remain tangent to a fixed ellipse (or hyperbola).',
    ],
  },
  proj_pole_polar_general: {
    key_invariants: [
      'La Hire reciprocity: polarity with respect to any non-degenerate conic C is a projective involution swapping points and lines: point A lies on the polar of point B iff point B lies on the polar of point A. Two such points are called conjugate points (and their polars are conjugate lines).',
      'Four-case geometric dictionary: if P lies outside C, its polar p is the chord of contact of the two tangents from P; if P lies on C, p is the tangent at P; if P is the center O, p is the line at infinity; if P lies inside C, p lies strictly outside C (and is the locus of poles of all chords through P).',
      'Harmonic secant property: for ANY secant line through P meeting the conic C at X, Y and the polar p at Q, the four points form a harmonic range: (X, Y; P, Q) = -1.',
      'Projective invariance: pole-polar incidence is preserved verbatim by ALL projective transformations (because polarity is purely defined by harmonic conjugation and tangency!).',
    ],
    proof_techniques: [
      'To prove three points are collinear or three lines concur, take polars with respect to a well-chosen conic (often a circle, circumcircle, or incircle!): collinear poles <=> concurrent polars!',
      'To construct the polar of ANY point P using only a straightedge (no compass!), draw two secants through P meeting C at (A, B) and (C, D); the two remaining intersections E = AC cap BD and F = AD cap BC determine the exact polar line EF of P (immediate consequence of Brocard\'s self-polar diagonal triangle!).',
    ],
    common_pitfalls: [
      'Only non-degenerate conics induce a bijective point-line polarity. For a degenerate conic (line pair), the symmetric matrix M is singular, so the intersection point has an undefined/ambiguous polar and points on the lines collapse.',
      'Remember that for a general ellipse/hyperbola/parabola (unlike a circle!), the line OP from center O to pole P is NOT perpendicular to the polar p — instead, p is parallel to the diameter CONJUGATE to OP!',
    ],
    degenerate_limits: [
      'Sending P to infinity along direction v: the polar of P is the diameter passing through the center O that bisects all chords parallel to v (conjugate diameter!).',
      'For a parabola, the center lies at infinity along the axis, so the polar of every point on the line at infinity is a line parallel to the axis.',
    ],
    olympiad_use: [
      'La Hire\'s theorem + Brocard\'s self-polar triangle form the backbone of projective Olympiad geometry. Whenever you see tangents meeting at a point and chords through that point, immediately write down the pole-polar dictionary.',
      'Crucial for proving two lines meet on a chord of contact, or showing a point lies on the radical/polar line of a triangle configuration (like the Lemoine axis!).',
    ],
    problem_archetypes: [
      'Prove that the intersection of tangents at the endpoints of variable chords through a fixed point P moves along a fixed straight line (the polar of P!).',
      'Prove three lines concur by proving their poles with respect to a triangle\'s incircle or circumcircle are collinear.',
    ],
  },
  proj_polar_reciprocation_focus: {
    key_invariants: [
      'Reciprocation-about-a-focus theorem: take polar reciprocation with respect to a fixed circle Gamma centered at F (radius r). A circle omega(K, rho) (not passing through F) reciprocates — as an envelope of polars of its points — into a conic C with focus F and exact eccentricity e = FK / rho.',
      'Type classification from F\'s position: the reciprocated conic C is an ELLIPSE if F lies strictly inside omega (FK < rho), a PARABOLA if F lies ON omega (FK = rho), and a HYPERBOLA if F lies strictly outside omega (FK > rho).',
      'Point-tangent duality: every point X on omega maps to a tangent line x of the conic C; every tangent line t of omega maps to a point T on C; and the directrix of C is the polar line of K (center of omega) with respect to Gamma.',
    ],
    proof_techniques: [
      'Proof of e = FK / rho in three lines: pick a point X on omega and let its polar x touch C at P. The foot H of the perpendicular from F to tangent x is precisely the inverse of X with respect to Gamma (since FX * FH = r^2). Because the inverse of circle omega centered at F is a circle centered on line FK (for central conics, the auxiliary circle!) or a straight line (when F lies on omega, the vertex tangent of a parabola!), the pedal curve immediately identifies C as a conic with focus F.',
      'Even simpler: take any line l tangent to omega; its pole is a point P on C with FP = r^2 / d(F, l). Since d(F, l) = rho +- FK*cos(theta) (tangent to circle(K, rho)!), inverting gives FP = (r^2/rho) / (1 +- (FK/rho)*cos(theta)) — literally the polar equation r = l / (1 + e*cos(theta)) with eccentricity e = FK / rho!',
    ],
    common_pitfalls: [
      'Do not confuse polar reciprocation (which sends points to lines and tangents to points, producing a curve envelope) with ordinary point inversion (which sends circles to circles). Notice they are tightly linked: the pedal curve of F on C equals the inverse of omega in Gamma!',
      'When F lies ON omega, one point of omega equals F itself, whose polar escapes to the line at infinity — confirming that the image is a parabola (tangent to the line at infinity!).',
    ],
    degenerate_limits: [
      'If F coincides with the center K of omega (FK = 0), then e = 0 and the reciprocated conic is simply a concentric circle centered at F with radius r^2 / rho.',
      'As omega shrinks to a point K (rho -> 0), e -> infinity and the envelope degenerates to a pencil of lines through the polar of K.',
    ],
    olympiad_use: [
      'Translates unfamiliar conic problems (especially focal chords, tangents, and inscribed/circumscribed theorems) directly into elementary circle problems!',
      'For example, Brianchon\'s theorem for a conic dualizes directly to Pascal\'s theorem on a circle, and Poncelet\'s tangent-pair theorem on a conic translates straight to symmetric chords of a circle!',
    ],
    problem_archetypes: [
      'Prove a theorem about tangents to a conic with a marked focus F by reciprocating in a circle centered at F to obtain a circle theorem.',
      'Find the eccentricity or directrix of the envelope of polars of points lying on a fixed circle.',
    ],
  },
  proj_harmonic_complete_quadrilateral: {
    key_invariants: [
      'Harmonic cross-ratio definition: four collinear points A, B; C, D form a harmonic bundle (A, B; C, D) = -1 iff (AC / CB) / (AD / DB) = -1 (directed lengths), equivalently 2/AB = 1/AC + 1/AD when ordered with A at an endpoint. Geometrically, C and D divide segment AB internally and externally in the exact same ratio.',
      'Complete quadrangle harmonic theorem: given four points A, B, C, D in general position with diagonal points P = AB cap CD, Q = AC cap BD, R = AD cap BC, the line QR meets AB at X and CD at Y such that (A, B; P, X) = -1 and (C, D; P, Y) = -1 (and cyclically on every side!).',
      'Midpoint-infinity pair: the harmonic conjugate of the midpoint M of segment AB with respect to A, B is the point at infinity P_inf on line AB. Equivalently, projecting a harmonic pencil through a line parallel to one ray forces that ray to bisect the segment cut off by the other two rays!',
    ],
    proof_techniques: [
      'Prove the complete quadrangle theorem cleanly via Ceva + Menelaus on triangle PQR (or triangle ABR with transversal/cevians from Q, C, D): Ceva gives a +1 ratio product and Menelaus gives -1, whose quotient directly yields (A, B; P, X) = -1!',
      'Master the "parallel-line harmonic trick": if (PA, PB; PC, PD) = -1 and you draw a line parallel to PD meeting PA, PB, PC at A\', B\', C\', then C\' is ALWAYS the exact midpoint of segment A\'B\'! Conversely, to prove a midpoint in a projective diagram, check whether the opposite ray is parallel to a harmonic conjugate.',
    ],
    common_pitfalls: [
      'Order matters in cross-ratio! (A, B; C, D) = -1 splits into pairs {A, B} and {C, D}; swapping within a pair or swapping the two pairs keeps it -1, whereas swapping across pairs (like (A, C; B, D)) changes it to 2 or 1/2!',
      'Remember that for a complete quadrangle ABCD, the diagonal triangle PQR is self-polar with respect to ANY conic passing through A, B, C, D (not just a circle!).',
    ],
    degenerate_limits: [
      'When opposite sides AB and CD are parallel, P lies at infinity, so X is the exact midpoint of AB and Y is the midpoint of CD (giving the classic trapezoid midpoint theorem: P, Q, R, and the midpoints of the parallel bases are collinear!).',
      'Orthogonality characterization: a harmonic pencil (PA, PB; PC, PD) = -1 has PC perp PD iff PC and PD are the internal and external angle bisectors of angle APB!',
    ],
    olympiad_use: [
      'Probably the single most ubiquitous projective tool on IMO/USAMO/ISL geometry: combines harmonic quadrilaterals, angle-bisector right angles, parallel midpoints, and Brocard\'s theorem into one fluid language.',
      'Key circle lemma: in any cyclic quad ABCD with tangent intersection P = tang(A) cap tang(C), B and D lie on the opposite arcs such that ABCD is harmonic iff AC and BD form a harmonic bundle — i.e., P, B, D are collinear (a symmedian!).',
    ],
    problem_archetypes: [
      'Prove a point is a midpoint by locating a harmonic bundle where the fourth line is parallel to the segment (or use the converse to prove two lines are parallel!).',
      'Prove an angle is 90° by showing two rays are harmonic with an angle\'s arms and perpendicular (bisector lemma!).',
    ],
  },
  proj_cross_ratio_chasles_steiner: {
    key_invariants: [
      'Cross-ratio invariance: for four collinear points A, B, C, D, define (A, B; C, D) = (AC/BC) / (AD/BD) (directed lengths). Projecting from ANY center O gives the pencil cross-ratio (OA, OB; OC, OD) = (sin(AOC)/sin(BOC)) / (sin(AOD)/sin(BOD)), which stays strictly identical across every transversal line.',
      'Chasles-Steiner conic theorem: for four fixed points A, B, C, D on a non-degenerate conic C, the pencil cross-ratio (PA, PB; PC, PD) is strictly independent of the fifth point P on C! (When P equals A, replace line PA by the tangent to C at A.)',
      'Steiner\'s converse (conic generation): given two distinct centers A, B and a non-identity projective map phi sending lines through A to lines through B, the intersections l cap phi(l) trace a conic passing through A and B (degenerate iff phi fixes line AB, in which case the locus is a straight line!).',
      'Dual Chasles-Steiner: four fixed tangents to a conic intersect every variable fifth tangent in four points of strictly constant cross-ratio.',
    ],
    proof_techniques: [
      'Use "re-projecting on a conic" (perspectivity bouncing): to prove a cross-ratio equality involving points on a conic, project from a vertex P onto another line or onto the conic itself! For example, (A, B; C, D) = -1 on a circle iff tangents at A, B meet on chord CD.',
      'To prove a locus is a conic without any coordinates (Steiner construction), simply verify that the lines joining the moving point P to two fixed points A and B are related by a composition of central perspectivities (each preserving cross-ratio)!',
    ],
    common_pitfalls: [
      'When applying Chasles-Steiner at a repeated vertex (e.g., P -> A), line PA MUST be replaced by the TANGENT line to the conic at A (NOT left undefined!).',
      'In Steiner\'s converse, if the projective map sends line AB to line BA itself, the conic degenerates into line AB union another line (the intersection points form a single straight line!).',
    ],
    degenerate_limits: [
      'On a circle, Chasles-Steiner reduces to the inscribed angle theorem: moving P along the circle leaves every angle sin(APC)/sin(BPC) unchanged because the inscribed angles themselves stay constant modulo pi!',
      'In a parabola, sending the tangent at infinity as one of the four fixed tangents reduces the dual Chasles-Steiner cross-ratio to the affine three-tangent ratio theorem AX/XT = TY/YB!',
    ],
    olympiad_use: [
      'This is the master engine of modern synthetic projective geometry — it powers harmonic quadrilaterals, the method of moving points, Pascal\'s theorem (proven in 4 lines by comparing two cross-ratios on the conic!), and Braikenridge-Maclaurin conic generation.',
      'Notice the classic 4-line proof of Pascal: for A, B, C, D, E, F on a conic, (B : A, C, D, F) = (E : A, C, D, F); intersecting the first pencil with CD and the second with FA gives identical cross-ratios sharing one common point, forcing collinearity of X, Y, Z!',
    ],
    problem_archetypes: [
      'Prove four points on a conic form a harmonic quadrilateral by transferring the cross-ratio onto a known harmonic line.',
      'Prove that the locus of intersections of two rotating/projected lines passes through a fixed conic (Steiner generation).',
    ],
  },
  proj_projective_normalization: {
    key_invariants: [
      'Line-to-infinity normalization: a real projective transformation (homography) in RP^2 can map ANY chosen straight line L to the line at infinity L_inf, and can simultaneously map ANY non-degenerate conic C to a circle (provided L does not intersect C in real points).',
      'Conic-type dictionary under L -> L_inf: the image of conic C becomes an ELLIPSE (or circle) if L misses C completely (0 real intersections); a PARABOLA if L is tangent to C (1 real tangency point); or a HYPERBOLA if L cuts C in 2 distinct real points.',
      'What stays invariant vs. what breaks: projective maps ALWAYS preserve collinearity, concurrency, incidence, tangency, harmonic bundles, cross-ratios, and pole-polar relations. They do NOT preserve angles, lengths, perpendicularity, midpoints, centroids, or parallelism (unless the relevant vanishing line is preserved!).',
    ],
    proof_techniques: [
      'Standard Olympiad "send the bad line to infinity" recipe: if a problem asks to prove a pure projective property (collinearity, concurrency, tangency, or harmonicity) involving a conic C and a line L that misses C, send L to L_inf and normalize C to a circle! Every point on L becomes a direction, every pair of lines meeting on L becomes PARALLEL, and every chord whose endpoints connect through the pole of L becomes a DIAMETER of the circle!',
      'To preserve a circle\'s center O as well: remember that O is the pole of L_inf. So sending the polar of P (for any point P strictly inside C) to L_inf maps C to a circle whose EXACT center is the image of P!',
    ],
    common_pitfalls: [
      'You CANNOT send a line L that intersects conic C in real points to infinity and turn C into a circle over R! (If L is tangent to C, C becomes a parabola; if L cuts C twice, C becomes a hyperbola.)',
      'Never use projective normalization on a problem that mentions angles, right angles, circumcenters, orthocenters, or fixed distances UNLESS you first translate those metric conditions into projective language (e.g., perpendicularity -> harmonic with circular points I, J; midpoint -> harmonic with L_inf)!',
    ],
    degenerate_limits: [
      'Restricting to maps that fix L_inf yields the subgroup of AFFINE transformations (which additionally preserve parallelism, midpoints, centroids, and area ratios!).',
      'Further fixing the circular points I and J on L_inf yields the subgroup of Euclidean similarities (preserving angles and distance ratios!).',
    ],
    olympiad_use: [
      'One of the greatest "magic wands" in IMO geometry: turns arbitrary skewed ellipse/hyperbola problems (like Butterfly Theorem, Pascal, Brianchon, Brocard, and Poncelet) into trivial symmetric circle facts in one sentence!',
      'Even on pure circle problems, sending the line joining two intersection points (or the polar of an interior point P!) to infinity turns P into the center of the circle and makes symmetry instantaneous!',
    ],
    problem_archetypes: [
      'Prove the generalized Butterfly Theorem on any conic by sending the polar of the chord midpoint M to the line at infinity — transforming the conic into a circle centered at M, where symmetry makes MX = MY immediate.',
      'Prove a concurrency or collinearity theorem for an ellipse/hyperbola by projecting the conic to a circle with a chosen interior point sent to its center.',
    ],
  },
};
