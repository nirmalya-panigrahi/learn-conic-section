import type { ExpandedConceptNotes } from './types';

export const HYPERBOLA_NOTES: Record<string, ExpandedConceptNotes> = {
  hyperbola_rectangular_orthocenter: {
    key_invariants: [
      'Orthocenter closure theorem: for ANY triangle ABC inscribed in a rectangular hyperbola (eccentricity e = sqrt(2), perpendicular asymptotes), the orthocenter H of triangle ABC ALWAYS lies on the exact same hyperbola.',
      'Nine-point circle center locus: the center O of every rectangular hyperbola passing through the four points of an orthocentric system (A, B, C, H) lies on the nine-point circle of triangle ABC.',
      'Parameter symmetry on xy = k^2: if vertices A, B, C have parameters a, b, c (i.e. (k*t, k/t)), the orthocenter H has the exact parameter t_H = -1 / (a*b*c), and the product of parameters of an orthocentric quadruple is always a*b*c*t_H = -1.',
    ],
    proof_techniques: [
      'Parameter proof on xy = k^2: the slope of chord AB is (k/b - k/a)/(kb - ka) = -1/(ab), so the altitude from C has slope +ab. Checking the equation of the altitude from C against H(-k/(abc), -k*abc) gives (k/c - (-k*abc)) / (kc - (-k/(abc))) = (1/c + abc)/(c + 1/(abc)) = ab — identically satisfied! By symmetry, all three altitudes pass through H(-k/(abc), -k*abc), which visibly satisfies xy = k^2.',
      'Notice the bonus projective proof: perpendicular directions correspond to pairs harmonic with the circular points I, J. A conic passes through A, B, C, H iff it lies in the pencil of conics through that orthocentric quadruple; since the three degenerate line pairs (AH, BC), (BH, CA), (CH, AB) are all perpendicular, every conic in the pencil has perpendicular asymptotes (is a rectangular hyperbola!), and its center traces the nine-point conic — which for A, B, C, H is the nine-point circle!',
    ],
    common_pitfalls: [
      'Do NOT confuse the orthocenter parameter condition (t1*t2*t3*t4 = -1) with the concyclicity condition (t1*t2*t3*t4 = +1)! They differ by a minus sign: if H lies on the curve at t_H, its reflection -H through the center O lies at -t_H, which is where circumcircle (ABC) meets the hyperbola again!',
      'This orthocenter-on-curve theorem is exclusive to RECTANGULAR hyperbolas (a = b, e = sqrt(2)); for a non-rectangular hyperbola, H does not generally lie on the curve.',
    ],
    degenerate_limits: [
      'When triangle ABC is right-angled at C, the orthocenter H equals vertex C itself, so the statement trivially holds (and the hyperbola can be any rectangular hyperbola through A, B, C).',
      'As one vertex slides to infinity along an asymptote, the opposite side becomes perpendicular to the other asymptote, keeping the altitude structure consistent.',
    ],
    olympiad_use: [
      'One of the highest-yield conic theorems in IMO/USAMO/ISL geometry! The moment you prove a rectangular hyperbola passes through A, B, C, you get H for free — and conversely, ANY four points A, B, C, H determine a one-parameter family of rectangular hyperbolas whose centers fill the nine-point circle.',
      'Explains why the three named circumhyperbolas — Jerabek, Kiepert, and Feuerbach — all pass through H and have their centers on the nine-point circle.',
    ],
    problem_archetypes: [
      'Prove that the reflection of the orthocenter H across the center O of a rectangular hyperbola inscribed with triangle ABC lies on circumcircle (ABC).',
      'Prove a conic passes through the orthocenter H by showing its asymptotes are perpendicular (A + C = 0 in general Cartesian form).',
    ],
  },
  hyperbola_apollonius_normals: {
    key_invariants: [
      'Apollonius rectangular hyperbola: if normals at four points Q1, Q2, Q3, Q4 on the hyperbola x^2/a^2 - y^2/b^2 = 1 concur at a point P(h, k), then all four feet lie on the rectangular hyperbola c^2*x*y - b^2*k*x - a^2*h*y = 0 (where c^2 = a^2 + b^2), which passes through P and O and has asymptotes parallel to the axes.',
      'Conjugate hyperbola pairing: the hyperbola x^2/a^2 - y^2/b^2 = 1 and its conjugate x^2/a^2 - y^2/b^2 = -1 share the exact same center and asymptotes y = +-(b/a)*x, and their eccentricities satisfy 1/e1^2 + 1/e2^2 = 1.',
      'Symmetric parameter condition on xy = k^2: normals at parameters t1, t2, t3, t4 concur iff the elementary symmetric polynomials satisfy e2(t1..t4) = 0 and t1*t2*t3*t4 = -1 (i.e., the four feet form an orthocentric system!).',
    ],
    proof_techniques: [
      'For x^2/a^2 - y^2/b^2 = 1, the normal at (x, y) passes through (h, k) iff (h - x)/(x/a^2) = (k - y)/(-y/b^2). Clearing denominators gives (a^2 + b^2)*x*y - b^2*k*x - a^2*h*y = 0 — a rectangular hyperbola through O(0, 0) and P(h, k) with axes-parallel asymptotes.',
      'On xy = k^2, the tangent at t has slope -1/t^2, so the normal has slope +t^2 and equation y - k/t = t^2*(x - kt), which expands to the quartic k*t^4 - x*t^3 + y*t - k = 0! By Vieta directly: e2 = 0 (no t^2 term!) and e4 = t1*t2*t3*t4 = -k/k = -1!',
    ],
    common_pitfalls: [
      'On xy = k^2, the vanishing of the t^2 term gives e2 = 0 in addition to t1*t2*t3*t4 = -1. Do not assume ANY orthocentric quadruple (which only satisfies t1*t2*t3*t4 = -1) has concurrent normals!',
      'Notice the sign flip between ellipse and hyperbola: for an ellipse c^2 = a^2 - b^2, whereas for a hyperbola c^2 = a^2 + b^2 (obtained formally by substituting b^2 -> -b^2).',
    ],
    degenerate_limits: [
      'When P lies at the center O(0, 0) of x^2/a^2 - y^2/b^2 = 1 (with a != b), the Apollonius hyperbola collapses to the axes x*y = 0, giving only the two real vertex normals at (+-a, 0).',
      'As P crosses the hyperbola evolute (a*x)^(2/3) - (b*y)^(2/3) = (a^2 + b^2)^(2/3), the count of real normals transitions between 4 and 2.',
    ],
    olympiad_use: [
      'On xy = k^2, the quartic k*t^4 - x*t^3 + y*t - k = 0 produces an astonishing 1-line corollary: if four normals concur, the four feet automatically form an orthocentric system (since t1*t2*t3*t4 = -1) AND their center of gravity satisfies a linear constraint with (x, y)!',
      'Because x = k*e1 and y = k*e3 (since e4 = -1 gives e3 = -sum(1/t_i)), you can reconstruct the concurrency point P directly from the feet!',
    ],
    problem_archetypes: [
      'Prove that if four normals to the rectangular hyperbola xy = k^2 concur at P, then each normal foot is the orthocenter of the triangle formed by the other three.',
      'Prove that the sum of the coordinates of the four concurrent normal feet determines P uniquely (x_P = sum(x_i), y_P = sum(y_i) on xy = k^2!).',
    ],
  },
  hyperbola_asymptote_intercepts: {
    key_invariants: [
      'Midpoint bisection law: if a tangent to a hyperbola meets its two asymptotes at A and B, the point of tangency P is ALWAYS the exact midpoint of the intercepted segment AB (AP = PB).',
      'Constant-area triangle: the triangle OAB formed by the center O and the two asymptote intercepts A, B of ANY tangent line has strictly constant area equal to a*b, completely independent of the tangency point P.',
      'Equal outer secant segments: for ANY secant line cutting the hyperbola at P, Q and the two asymptotes at R, S (in order R, P, Q, S), the outer segments are always equal: RP = QS (equivalently, chords PQ and RS share the exact same midpoint!).',
    ],
    proof_techniques: [
      'Prove all three effortlessly in asymptote coordinates xy = k^2 (where a = b = k*sqrt(2), so area = ab = 2*k^2!): the tangent at P(k*t, k/t) is x/t + t*y = 2k, which meets the axes (asymptotes) at A(2k*t, 0) and B(0, 2k/t). Immediately, mid(A, B) = (k*t, k/t) = P, and Area(OAB) = (1/2)*(2k*t)*(2k/t) = 2*k^2 = ab!',
      'For the equal-outer-segments secant theorem on xy = k^2: the chord joining t1 and t2 is x + t1*t2*y = k*(t1 + t2), meeting the asymptotes at R(k*(t1+t2), 0) and S(0, k*(t1+t2)/(t1*t2)). Both mid(P, Q) and mid(R, S) equal (k*(t1+t2)/2, k*(t1+t2)/(2*t1*t2)) identically!',
    ],
    common_pitfalls: [
      'Remember the area of the tangent-asymptote triangle is a*b (NOT 2*a*b or a*b/2). On the standard rectangular hyperbola xy = c^2, notice a = b = c*sqrt(2), so the area equals 2*c^2!',
      'The equal-outer-segment rule RP = QS holds even when P and Q lie on opposite branches of the hyperbola (as long as you pair the asymptote points with their closer curve points: mid(P, Q) = mid(R, S) holds universally!).',
    ],
    degenerate_limits: [
      'At a vertex P(a, 0) of x^2/a^2 - y^2/b^2 = 1, the tangent x = a meets the asymptotes at (a, b) and (a, -b), visibly bisected at (a, 0), and the isosceles triangle has area (1/2)*a*(2b) = ab.',
      'As P escapes to infinity along a branch, segment AB stretches along one asymptote and shrinks along the other while keeping its area locked at ab.',
    ],
    olympiad_use: [
      'This constant-area triangle makes hyperbolas show up disguised in pure area-optimization problems (e.g., "a line through a fixed point P cuts the positive axes at A, B; minimize area(OAB)" -> the optimal line is the tangent to the unique hyperbola xy = x0*y0 through P, where P bisects AB!).',
      'The midpoint rule mid(P, Q) = mid(R, S) immediately constructs the second intersection of a line with a hyperbola given one intersection and the asymptotes.',
    ],
    problem_archetypes: [
      'Prove that the locus of a point moving so that the segment intercepted by two fixed lines is bisected at it and encloses a fixed area is a hyperbola asymptotic to those lines.',
      'Show that for any chord of a hyperbola, the two segments cut off between the curve and its asymptotes have equal length.',
    ],
  },
  hyperbola_fregier_chord: {
    key_invariants: [
      'Hyperbola Fregier point: fix any point P(x0, y0) on the hyperbola x^2/a^2 - y^2/b^2 = 1. Every chord AB subtending a right angle at P (angle APB = 90°) passes through the fixed point Q = (lambda * x0, -lambda * y0), where lambda = (a^2 + b^2) / (a^2 - b^2) (valid for a != b).',
      'Normal incidence: just as on the ellipse and parabola, Q always lies on the normal line to the hyperbola at P (obtained cleanly from the ellipse formula by substituting b^2 -> -b^2).',
      'Rectangular hyperbola miracle (a = b): as a -> b, lambda -> infinity, so the Fregier point escapes to infinity in the direction of the normal at P! Consequently, on a rectangular hyperbola, a chord AB subtends a right angle at P iff chord AB is PARALLEL to the normal at P.',
    ],
    proof_techniques: [
      'Direct one-line slope check for the rectangular hyperbola xy = k^2: let P = t, A = t1, B = t2. Slope(PA) * slope(PB) = (-1/(t*t1)) * (-1/(t*t2)) = 1 / (t^2*t1*t2). Perpendicularity means this equals -1, i.e., -1/(t1*t2) = t^2 — which states precisely that slope(AB) = -1/(t1*t2) equals the slope of the NORMAL at P (+t^2)!',
      'For the general hyperbola x^2/a^2 - y^2/b^2 = 1, apply the exact same origin-shift homogenization as for the ellipse (or substitute b^2 -> -b^2 into the ellipse Fregier point formula) to yield Q = ((a^2+b^2)/(a^2-b^2) * x0, -(a^2+b^2)/(a^2-b^2) * y0).',
    ],
    common_pitfalls: [
      'Watch the factor ratio: for a hyperbola, |lambda| = |(a^2 + b^2)/(a^2 - b^2)| > 1 (so Q lies on a LARGER concentric hyperbola, whereas for an ellipse |lambda| < 1 so Q lies on a smaller concentric ellipse!).',
      'When a < b, lambda is NEGATIVE, so Q flips to the opposite quadrant relative to (x0, -y0) — still remaining on the normal at P.',
    ],
    degenerate_limits: [
      'When a = b (rectangular hyperbola), Q lies at infinity along the normal direction, turning concurrency at Q into parallelism with the normal at P.',
      'As b -> 0, lambda -> 1 and Q collapses onto the mirror point (x0, -y0).',
    ],
    olympiad_use: [
      'The rectangular hyperbola rule "angle APB = 90° iff AB || normal at P" is a stunningly clean shortcut in analytic Olympiad geometry and gives an instant alternate proof that the orthocenter of triangle PAB lies on the curve (since P, A, B with angle APB = 90° has H = P, and more generally a perpendicular chord swaps tangents and normals!).',
      'Remember that Fregier\'s theorem works on EVERY non-degenerate conic: every right-angle involution at P induces a fixed chord-concurrency point on the normal at P.',
    ],
    problem_archetypes: [
      'On xy = k^2, prove that all chords subtending a right angle at a fixed point P are mutually parallel (and perpendicular to the tangent at P).',
      'Prove that the hypotenuse of a right triangle inscribed in a hyperbola passes through a fixed point on the normal at the right-angle vertex.',
    ],
  },
  hyperbola_confocal_ivory: {
    key_invariants: [
      'Confocal orthogonality theorem: any ellipse x^2/a1^2 + y^2/b1^2 = 1 and any hyperbola x^2/a2^2 - y^2/b2^2 = 1 that share the exact same two foci F1, F2 (so a1^2 - b1^2 = a2^2 + b2^2 = c^2) ALWAYS intersect at right angles (90°) at all four intersection points.',
      'Ivory\'s theorem: take any curvilinear rectangle formed by two confocal ellipses (E1, E2) and two branches of confocal hyperbolas (H1, H2) meeting at vertices A, B, C, D (in cyclic order). Its two Euclidean straight-line diagonals have EXACTLY EQUAL length: AC = BD.',
      'Parameterization via elliptic coordinates: every point in the first quadrant lies at the unique intersection of one ellipse x^2/(c^2*cosh^2(u)) + y^2/(c^2*sinh^2(u)) = 1 and one hyperbola x^2/(c^2*cos^2(v)) - y^2/(c^2*sin^2(v)) = 1, where (u, v) form a strictly orthogonal grid.',
    ],
    proof_techniques: [
      '3-line synthetic proof of orthogonality: at any intersection point P of a confocal ellipse and hyperbola, the ellipse tangent is the EXTERNAL angle bisector of angle F1PF2, while the hyperbola tangent is the INTERNAL angle bisector of angle F1PF2! Since the internal and external bisectors of any angle are perpendicular, the two curves meet at exactly 90°!',
      'Proof of Ivory\'s theorem in elliptic coordinates (x = c*cosh(u)*cos(v), y = c*sinh(u)*sin(v)): compute the squared distance between (u1, v1) and (u2, v2). Using cosh^2 - sinh^2 = 1 and cos^2 + sin^2 = 1, the cross-terms symmetrize identically so swapping v1 <-> v2 leaves the squared distance completely unchanged — giving AC^2 = BD^2!',
    ],
    common_pitfalls: [
      'Do not assume two arbitrary ellipses or two arbitrary hyperbolas share orthogonality: it must be ONE ellipse and ONE hyperbola (from opposite branches of the confocal family x^2/(a^2 + lambda) + y^2/(b^2 + lambda) = 1).',
      'In Ivory\'s theorem, the four vertices must be formed by two ellipses and two hyperbolas belonging to the same confocal family, and the equal diagonals AC = BD are straight Euclidean chords (NOT curved arcs along the ellipses).',
    ],
    degenerate_limits: [
      'When c -> 0, the confocal family collapses to concentric circles (u) and radial rays through the origin (v) — polar coordinates! Ivory\'s theorem becomes the obvious fact that an isosceles trapezoid inscribed in an annulus has equal diagonals.',
      'As the hyperbola collapses onto the y-axis (v = pi/2), it bisects the ellipses orthogonally; as it collapses onto the x-axis rays (v = 0), it meets the ellipse vertices orthogonally.',
    ],
    olympiad_use: [
      'Provides the fastest synthetic proof of orthogonal trajectories in the plane: prove two curves share the same foci F1 and F2, and orthogonality is instantaneous!',
      'Ivory\'s theorem is a classic surprise lemma for proving two distances are equal inside confocal grids (and also generalizes directly to the Joukowski map w = z + 1/z!).',
    ],
    problem_archetypes: [
      'Prove that two conics sharing the same foci intersect perpendicularly (using internal vs. external angle bisectors).',
      'Prove equal diagonal lengths of a curvilinear quadrilateral bounded by confocal ellipses and hyperbolas (or confocal parabolas!).',
    ],
  },
  hyperbola_director_circle: {
    key_invariants: [
      'Director circle equation: the locus of intersections of perpendicular tangents to the hyperbola x^2/a^2 - y^2/b^2 = 1 is the circle x^2 + y^2 = a^2 - b^2.',
      'Real-existence trichotomy: when a > b (angle between asymptotes < 90°), the director circle is a real circle of radius sqrt(a^2 - b^2); when a = b (rectangular hyperbola), it shrinks to the single point-circle {O} (the asymptotes themselves are perpendicular); when a < b (angle between asymptotes > 90°), NO real pair of perpendicular tangents exists in R^2.',
      'Tangent existence boundary: even when a > b, four specific points on x^2 + y^2 = a^2 - b^2 lie on the two asymptotes y = +-(b/a)*x (which lie in the exterior region between the two branches), where the two limiting tangents coincide with the asymptotes themselves.',
    ],
    proof_techniques: [
      'Same 3-line algebra as the ellipse (with b^2 -> -b^2): a tangent of slope m satisfies (y - m*x)^2 = a^2*m^2 - b^2, and the perpendicular tangent of slope -1/m satisfies (m*y + x)^2 = a^2 - b^2*m^2. Adding eliminates the cross-terms and gives (1 + m^2)(x^2 + y^2) = (1 + m^2)(a^2 - b^2), hence x^2 + y^2 = a^2 - b^2!',
      'To see geometrically why a < b has zero real perpendicular tangents: the asymptotes form an angle theta = 2*arctan(b/a) > 90° containing the branches. Every tangent has slope |m| > b/a > 1, so the product of any two tangent slopes satisfies |m1 * m2| > b^2/a^2 > 1 and can never equal -1!',
    ],
    common_pitfalls: [
      'Do NOT assume every hyperbola has a real director circle! Always compare a and b (equivalently compare eccentricity e with sqrt(2): real director circle exists iff 1 < e < sqrt(2), point-circle at e = sqrt(2), empty locus for e > sqrt(2)).',
      'Even when a > b, remember that a tangent only has real contact points when a^2*m^2 >= b^2, so verify whether a given point on x^2 + y^2 = a^2 - b^2 lies outside both branches.',
    ],
    degenerate_limits: [
      'At a = b (rectangular hyperbola, e = sqrt(2)), the director circle collapses to the single point O(0, 0), and the perpendicular "tangents" through O are precisely the two perpendicular asymptotes.',
      'As b -> 0, the hyperbola flattens to the two rays (-infinity, -a] U [a, +infinity), and the director circle becomes the circle of radius a passing through the vertices (+-a, 0).',
    ],
    olympiad_use: [
      'Tests geometric intuition about slope bounds and asymptote angles — a clean reminder that formal analytic equations (x^2 + y^2 = a^2 - b^2) can yield imaginary loci if you skip checking real existence conditions!',
      'Also provides a quick projective proof via Desargues Involution Theorem at the circular points I, J.',
    ],
    problem_archetypes: [
      'Determine for which values of eccentricity e a hyperbola admits perpendicular tangents, and find their locus.',
      'Prove that no two tangents to a hyperbola with obtuse asymptote angle can be perpendicular.',
    ],
  },
  hyperbola_focal_isogonal: {
    key_invariants: [
      'Focal difference definition: every point P on a hyperbola with foci F1, F2 satisfies |PF1 - PF2| = 2a (positive on one branch, negative on the other).',
      'Optical reflection law: at any point P on the hyperbola, the tangent line is the INTERNAL bisector of angle F1PF2, while the normal line is the EXTERNAL bisector. Thus a ray aimed at F2 reflects off the outer face directly toward F1.',
      'Auxiliary circle and product law: the feet of the perpendiculars from F1 and F2 onto any tangent line lie on the auxiliary circle x^2 + y^2 = a^2. Because the two foci lie on OPPOSITE sides of every tangent line, the product of unsigned perpendicular distances equals b^2 (signed product = -b^2).',
      'Focal reflection circle: reflecting F1 across any tangent at P produces a point F1\' on circle(F2, 2a), with P lying on the extended line F2F1\' (outside segment F2F1\') so that |F2P - PF1\'| = F2F1\' = 2a.',
    ],
    proof_techniques: [
      'Synthetic proof of internal bisector: let F1\' be the reflection of F1 across the tangent at P. Because P lies on the branch closer to F1 (PF2 - PF1 = 2a), F1\' lies on segment F2P with F2F1\' = 2a. For any other point Q on that line, triangle inequality gives QF2 - QF1 = QF2 - QF1\' < F2F1\' = 2a, proving the line meets the hyperbola solely at P and is the tangent!',
      'By homothety centered at F1 with factor 1/2, circle(F2, 2a) maps to circle(O, a), so the midpoint H1 of F1F1\' (pedal foot of F1 on the tangent) lies on the auxiliary circle x^2 + y^2 = a^2! Power of F1 relative to circle(O, a) gives d1 * d2 = c^2 - a^2 = b^2.',
    ],
    common_pitfalls: [
      'Never confuse the ellipse and hyperbola bisectors: ellipse tangent = EXTERNAL bisector of angle F1PF2; hyperbola tangent = INTERNAL bisector of angle F1PF2.',
      'Be aware of the sign of d1 * d2: on a hyperbola, the two foci always sit on opposite sides of any tangent, so the directed/signed product equals -b^2, while the unsigned distance product is +b^2.',
    ],
    degenerate_limits: [
      'At the vertices (+-a, 0), the tangents are vertical (x = +-a), the pedal feet coincide with (+-a, 0), and d1 * d2 = (c - a)(c + a) = c^2 - a^2 = b^2.',
      'As P escapes to infinity along a branch, the tangent approaches an asymptote y = +-(b/a)*x. The distance from focus (c, 0) to the asymptote is b, and the pedal foot lies on the auxiliary circle at the exact point where the asymptote meets the directrix x = a^2/c!',
    ],
    olympiad_use: [
      'A classic geometric bonus from that asymptote limit: the distance from a focus of a hyperbola to its asymptote is ALWAYS exactly b, and the projection lands at the directrix-asymptote intersection!',
      'Combined with confocal ellipses, the internal vs. external bisector duality proves confocal orthogonality in a single sentence.',
    ],
    problem_archetypes: [
      'Prove that the distance from a focus of a hyperbola to an asymptote equals the semi-conjugate axis b.',
      'Use reflection of a focus across a hyperbola tangent to prove collinearity with the other focus or find the auxiliary circle.',
    ],
  },
  hyperbola_rectangular_characterizations: {
    key_invariants: [
      'Equivalent characterizations of a rectangular hyperbola: (1) perpendicular asymptotes (a = b); (2) eccentricity e = sqrt(2); (3) trace A + C = 0 in the general conic equation A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0; (4) its two points at infinity are harmonic conjugates with the circular points I, J; (5) passes through an orthocentric quadruple (A, B, C, H).',
      'Four-point concyclicity criterion on xy = k^2: four distinct points with parameters t1, t2, t3, t4 lie on a single circle iff t1 * t2 * t3 * t4 = 1.',
      'Orthocenter formula on xy = k^2: the orthocenter of the triangle with parameters a, b, c has parameter t_H = -1 / (a * b * c).',
      'Perpendicular chord rule on xy = k^2: a chord AB subtends a right angle at P (on the curve) iff AB is parallel to the normal at P (equivalently, t_A * t_B * t_P^2 = -1).',
    ],
    proof_techniques: [
      'Prove the concyclicity criterion t1*t2*t3*t4 = 1 in 2 lines: substitute (k*t, k/t) into the circle equation x^2 + y^2 + 2g*x + 2f*y + c = 0 and clear denominators to get k^2*t^4 + 2g*k*t^3 + c*t^2 + 2f*k*t + k^2 = 0. By Vieta, the product of all four roots is k^2 / k^2 = +1!',
      'Using that same quartic gives an instant proof of the osculating circle criterion: letting t1 = t2 = t3 = t gives t^3 * t4 = 1, so the circle of curvature at t cuts the hyperbola again at t4 = 1 / t^3!',
    ],
    common_pitfalls: [
      'The three critical product identities on xy = k^2 differ only in sign or exponent — keep them straight: concyclic <=> t1*t2*t3*t4 = +1; orthocentric <=> t1*t2*t3*t4 = -1; concurrent normals <=> t1*t2*t3*t4 = -1 AND e2(t1..t4) = 0.',
      'Remember A + C = 0 guarantees a rectangular hyperbola ONLY when the conic is non-degenerate (3x3 determinant != 0). If degenerate, A + C = 0 gives a pair of PERPENDICULAR lines instead!',
    ],
    degenerate_limits: [
      'Degenerate rectangular hyperbola: setting k = 0 in xy = k^2 yields the coordinate axes xy = 0 — a pair of perpendicular lines (still satisfying A + C = 0!).',
      'Sending one vertex of an inscribed triangle to infinity yields a limiting perpendicular-chord configuration with the remaining two vertices.',
    ],
    olympiad_use: [
      'xy = k^2 is the single cleanest coordinate system in all of Olympiad conic geometry — every chord, tangent, normal, circle, and orthocenter simplifies to one-line Vieta algebra!',
      'The Feuerbach, Jerabek, and Kiepert circumhyperbolas can all be analyzed effortlessly via the orthocentric-system characterization.',
    ],
    problem_archetypes: [
      'Prove that if four points on xy = k^2 are concyclic, the product of their distances to either asymptote equals k^4 (immediate from t1*t2*t3*t4 = 1!).',
      'Prove that a conic through A, B, C, H has perpendicular asymptotes and its center lies on the nine-point circle.',
    ],
  },
  ext_pell_vieta_rational_points: {
    key_invariants: [
      'Rational parametrization by pencil projection: if a conic with rational coefficients has even ONE known rational point P0, projecting lines of rational slope m through P0 meets the conic at a second rational point, parameterizing ALL rational points (e.g., stereographic projection of x^2 + y^2 = 1 from (-1, 0) yields Pythagorean triples ((1-m^2)/(1+m^2), 2m/(1+m^2))).',
      'Pell hyperbola group law: integer solutions (x, y) to x^2 - D*y^2 = 1 (D positive non-square) form an infinite abelian group (modulo sign) under multiplication in Z[sqrt(D)]: (x + y*sqrt(D))(u + v*sqrt(D)) = (xu + Dyv) + (xv + yu)*sqrt(D), generated by the minimal positive fundamental solution (x1, y1).',
      'Vieta jumping involution: on a hyperbola of the form x^2 - k*x*y + y^2 = n, fixing y yields a quadratic in x whose two roots x and x\' satisfy x + x\' = k*y. Thus the reflection/involution (x, y) -> (k*y - x, y) preserves the hyperbola and moves strictly down along the branch toward smaller positive integer pairs.',
    ],
    proof_techniques: [
      'To generate all solutions of x^2 - D*y^2 = 1, find the smallest positive integer solution (x1, y1) (e.g., via continued fraction expansion of sqrt(D)) and raise x1 + y1*sqrt(D) to integer powers; every solution arises this way.',
      'To execute Vieta jumping (IMO 1988 P6 archetype), assume for contradiction that a counterexample exists with positive integers (x, y) minimizing x + y. Replace the larger coordinate x with the other quadratic root x\' = k*y - x = (y^2 - n)/x. Check sign (if n < 0, e.g. x^2 + y^2 = k(xy + 1), x\' >= 0 and x\' < x gives a contradiction unless x\' = 0, forcing k = n!).',
    ],
    common_pitfalls: [
      'For Pell equations, do not forget the negative Pell equation x^2 - D*y^2 = -1 does NOT always have integer solutions (e.g., D = 3 has no solution mod 3 or mod 4).',
      'In Vieta jumping, always verify that the new root x\' is genuinely smaller than x AND stays nonnegative (if x\' = 0, evaluate the equation directly to extract the base case k = square or constant!).',
      'A rational conic can have NO rational points at all (e.g., x^2 + y^2 = 3 has no solutions mod 4), so always verify existence of one seed point before parametrizing.',
    ],
    degenerate_limits: [
      'Divisor hyperbola xy = n (n > 0): integer lattice points correspond precisely to positive and negative factor pairs (d, n/d) of n.',
      'When D is a perfect square d^2, x^2 - d^2*y^2 = (x - dy)(x + dy) = 1 factors into two lines and admits only the trivial solutions (+-1, 0).',
    ],
    olympiad_use: [
      'Connects conics directly to Olympiad number theory: Vieta jumping IS simply alternating horizontal and vertical reflections (involution steps) along the integer points of a hyperbola!',
      'Recurrence relations from Pell solutions yield infinitely many solutions to Diophantine problems (e.g., triangular square numbers, almost-isosceles Heronian triangles).',
    ],
    problem_archetypes: [
      'Prove that if (xy + 1) | (x^2 + y^2) for positive integers x, y, then (x^2 + y^2)/(xy + 1) is a perfect square (IMO 1988 P6 — hyperbolic Vieta jumping!).',
      'Show that infinitely many integers satisfy a quadratic Diophantine equation by building a Pell hyperbola recurrence.',
    ],
  },
};
