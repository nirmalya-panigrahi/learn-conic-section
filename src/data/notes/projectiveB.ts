import type { ExpandedConceptNotes } from './types';

export const PROJECTIVE_B_NOTES: Record<string, ExpandedConceptNotes> = {
  proj_newton_power_conic: {
    key_invariants: [
      'Direction-ratio invariance (Newton\'s theorem): through a point P draw two lines l1, l2 of fixed directions (unit vectors u, v) meeting a non-degenerate conic C at A, B and C, D respectively. Then the signed ratio (PA * PB) / (PC * PD) depends ONLY on the two directions u and v — completely independent of the position of P!',
      'Central conic semi-diameter formula: for an ellipse or hyperbola centered at O, if r1 and r2 are the semi-diameters parallel to directions u and v (for a hyperbola, use the signed value r^2 along the conjugate hyperbola if the diameter misses the real curve), then (PA * PB) / (PC * PD) = r1^2 / r2^2.',
      'Parabola form: even though a parabola has no finite center, the ratio (PA * PB) / (PC * PD) still stays constant for all points P, depending solely on the inclinations of u and v relative to the axis (specifically, proportional to csc^2(theta1) / csc^2(theta2)).',
    ],
    proof_techniques: [
      'Two-line quadratic proof: parameterize l1 as P + t*u and plug into S(x, y) = A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0. The coefficient of t^2 is Q(u) = A*u_x^2 + B*u_x*u_y + C*u_y^2 (which depends ONLY on u, never on P!), and the constant term is S(P). By Vieta directly, PA * PB = S(P) / Q(u)! Dividing by PC * PD = S(P) / Q(v) cancels S(P) identically to yield Q(v) / Q(u)!',
      'To see why Q(v) / Q(u) = r1^2 / r2^2 on a central conic centered at O: simply plug P = O! Then PA * PB = -r1^2 and PC * PD = -r2^2, whose ratio is r1^2 / r2^2 immediately!',
    ],
    common_pitfalls: [
      'For a circle, Q(u) = 1 is independent of direction, so PA * PB = S(P) = PC * PD (ordinary Power of a Point). For a non-circular conic, PA * PB by itself is NOT equal to PC * PD unless the two lines are equally inclined to the axes (r1^2 = r2^2)!',
      'Remember to use signed lengths PA * PB (negative when P lies between A and B) so the identity holds cleanly for both interior and exterior points P.',
    ],
    degenerate_limits: [
      'If P lies on a tangent line to the conic in direction u, then PA = PB = PT (the tangent length), so (PT1 / PT2)^2 = r1^2 / r2^2 — meaning the ratio of squared tangent lengths from P equals the ratio of squared parallel semi-diameters!',
      'When two secants through P are parallel to the asymptotes of a hyperbola, Q(u) = 0 (one intersection escapes to infinity).',
    ],
    olympiad_use: [
      'Gives an instant generalized Power-of-a-Point proof of Carnot\'s theorem: multiply the three ratios around a triangle ABC, and every direction factor Q(u) cancels identically!',
      'Also provides the cleanest 2-line proof that the ratio of two tangent lengths from P to an ellipse equals the ratio of the parallel semi-diameters (and proves the concyclicity condition r1 = r2 <=> equally inclined to axes!).',
    ],
    problem_archetypes: [
      'Prove that for any point P outside an ellipse, the squared lengths of the two tangents from P are proportional to the squares of the parallel semi-diameters.',
      'Prove a ratio-of-products identity for secants drawn parallel to two fixed directions across a conic (Newton\'s theorem).',
    ],
  },
  proj_pascal_brianchon_general: {
    key_invariants: [
      'General Pascal hexagon theorem: for any six points A, B, C, D, E, F lying on a conic (in any cyclic ordering), the three opposite-side intersections X = AB cap DE, Y = BC cap EF, and Z = CD cap FA are always collinear on the Pascal line.',
      'General Brianchon dual: for any six lines tangent to a conic forming a circumscribed hexagon ABCDEF, the three main diagonals AD, BE, and CF concur at a single Brianchon point. Polar reciprocation with respect to the conic converts Pascal directly into Brianchon.',
      'Pappus degeneration: when the conic degenerates into a pair of straight lines L1 U L2 with A, C, E on L1 and B, D, F on L2, Pascal becomes Pappus\'s Hexagon Theorem (X, Y, Z are still collinear!).',
      'Braikenridge-Maclaurin converse: if six points A, B, C, D, E, F have collinear opposite-side intersections X, Y, Z, then all six points lie on a single (possibly degenerate) conic — allowing pure straightedge construction of a conic point by point from five given points!',
    ],
    proof_techniques: [
      '4-line projective proof via Chasles-Steiner: fix A, B, C, D, E, F on the conic, and let M = AB cap CD, N = EF cap CD (or use L = BC cap DE, etc.). Comparing the equal pencil cross-ratios B(A, C, D, F) = E(A, C, D, F) and intersecting the first with CD and the second with FA produces two perspective ranges sharing a common fixed point — forcing X, Y, Z to be collinear!',
      'To use tangent degenerations seamlessly, repeat a vertex in the hexagon cycle (e.g., AA represents the tangent at A). Note that 6 distinct points in general position admit 6! / (6 * 2) = 60 distinct cyclic hexagon orders, producing 60 distinct Pascal lines (the Hexagrammum Mysticum!).',
    ],
    common_pitfalls: [
      'Always keep track of the exact opposite-side pairing for your hexagon cycle (1-2 with 4-5, 2-3 with 5-6, 3-4 with 6-1). If you reorder the letters incorrectly, the three intersections will NOT align.',
      'When applying Braikenridge-Maclaurin to construct a sixth point F on a conic through A, B, C, D, E, remember that the chosen line through Z = CD cap FA is constrained by keeping X, Y, Z collinear.',
    ],
    degenerate_limits: [
      'Five-point Pascal (one tangent): AABCD gives one tangent at A interacting with four other chords.',
      'Four-point Pascal (two tangents, AABBCD): proves Brocard\'s self-polar diagonal triangle theorem for any inscribed quadrilateral!',
      'Three-point Pascal (AABBCC): for any triangle inscribed in a conic, the tangents at A, B, C meet the opposite sides BC, CA, AB in three collinear points (the Lemoine/perspectivity axis).',
      'Three-tangent Brianchon (degenerate triangle ABC with inconic contact points D, E, F): the contact cevians AD, BE, CF concur (e.g., Gergonne point for incircle, Nagel point for excircles, centroid G for Steiner inellipse!).',
    ],
    olympiad_use: [
      'Because Pascal and Brianchon are purely projective, they apply identically to circles, ellipses, parabolas, hyperbolas, and even pairs of lines — making them the most versatile incidence weapons in Olympiad geometry.',
      'Choosing the right degenerate vertex repetition (3-point, 4-point, or 5-point Pascal/Brianchon) routinely converts tricky tangency problems into 1-line solutions.',
    ],
    problem_archetypes: [
      'Given 3 to 6 points on a conic with chords and tangents, prove three intersections are collinear (Pascal) or three diagonals concur (Brianchon).',
      'Prove six points lie on a single conic by checking opposite-side collinearity (converse of Pascal).',
    ],
  },
  proj_carnot_ceva_menelaus: {
    key_invariants: [
      'Carnot\'s six-point conic theorem: a conic intersects the sidelines BC, CA, AB of triangle ABC at pairs (D, D\'), (E, E\'), (F, F\') (with directed lengths) iff the triple product satisfies ((BD*BD\')/(CD*CD\')) * ((CE*CE\')/(AE*AE\')) * ((AF*AF\')/(BF*BF\')) = +1.',
      'Converse characterization: given six distinct points on the three sidelines (two per side, none at vertices) whose directed Carnot product equals +1, there exists a UNIQUE conic passing through all six points!',
      'Inconic contact cevians: if a conic is tangent to sidelines BC, CA, AB at D, E, F respectively (so D = D\', E = E\', F = F\'), Carnot gives the squared Ceva product ((BD/CD)*(CE/AE)*(AF/BF))^2 = 1; since an inconic has an even number of external tangencies (0 or 2), the signed Ceva product is +1, so AD, BE, CF always concur!',
    ],
    proof_techniques: [
      'Two-line proof via Newton\'s power theorem: apply Newton\'s ratio theorem at each vertex A, B, C! At B, (BD*BD\')/(BF*BF\') = Q(AB)/Q(BC); at C, (CE*CE\')/(CD*CD\') = Q(BC)/Q(CA); at A, (AF*AF\')/(AE*AE\') = Q(CA)/Q(AB). Multiply all three equations: every Q-factor telescopes to exactly +1!',
      'For the tangent specialization (D = D\', etc.), apply Brianchon\'s theorem to the degenerate circumscribed hexagon whose six sides are the doubled triangle sides AB, BC, CA: the three main diagonals joining each vertex to the opposite contact point (AD, BE, CF) concur directly without sign ambiguity.',
    ],
    common_pitfalls: [
      'ALWAYS use signed/directed lengths (BD / CD is negative if D lies strictly between B and C, positive if outside). Unsigned lengths cannot distinguish Ceva (+1, concurrency) from Menelaus (-1, collinearity)!',
      'Watch out for a subtle sign trap when taking square roots in the tangent case: two points of tangency on the sides can be external (e.g., an inellipse has all 3 internal -> +++ = +1; an inhyperbola can touch 2 sides externally and 1 internally -> --+ = +1, so Ceva still gives +1, NEVER -1!).',
    ],
    degenerate_limits: [
      'Conic = pair of straight lines L1 U L2: Carnot\'s +1 product splits cleanly into the product of TWO Menelaus equations: (-1) * (-1) = +1!',
      'Conic = circle: Carnot holds identically as the product of three Power-of-a-Point equalities (BD*BD\' = BF*BF\', etc.!).',
      'Tangent inconic examples: incircle -> Gergonne point; Steiner inellipse -> centroid G; Mandart inellipse -> Nagel point.',
    ],
    olympiad_use: [
      'One of the fastest tools for proving six points on triangle sides lie on a single conic (especially proving the nine-point circle, Taylor circle, or Tucker circle — all are 2-line Carnot checks!).',
      'In reverse, knowing six points lie on a conic immediately gives a free ratio identity connecting all three sides of triangle ABC.',
    ],
    problem_archetypes: [
      'Prove that six constructed points on the sides of triangle ABC (such as feet of altitudes, angle bisectors, reflections, or projections) lie on a single conic or circle.',
      'Prove that the cevians joining A, B, C to the tangency points of an inscribed ellipse, parabola, or hyperbola concur.',
    ],
  },
  proj_desargues_involution: {
    key_invariants: [
      'Desargues Involution Theorem (DIT): fix four points A, B, C, D in general position and draw any transversal line l missing A, B, C, D. Every conic in the pencil through A, B, C, D meets l in a pair of points belonging to a single projective involution tau on l — including the three degenerate opposite-side pairs (AB cap l, CD cap l), (AC cap l, BD cap l), and (AD cap l, BC cap l).',
      'Tangent fixed points: if a conic in the pencil is tangent to line l at a point T, then T is a FIXED point of the involution tau (i.e., tau(T) = T). Since a non-identity involution has at most 2 fixed points (0 or 2 over R), at most 2 conics in the pencil can touch l!',
      'Dual DIT (tangential pencil): for all conics tangent to four fixed lines forming a complete quadrilateral, the two tangents drawn from any fixed point P to each conic (including the three line pairs joining opposite vertices of the quadrilateral!) form a single involution of lines through P.',
    ],
    proof_techniques: [
      'Remember how to identify an involution uniquely: a projective involution on a line (or pencil) is 100% determined by just two distinct pairs (X1, Y1) and (X2, Y2)! Once two pairs are matched, ANY third pair (X3, Y3) from the same pencil is forced to satisfy (X1, Y1; X2, Y2) = (Y1, X1; Y2, X2) and fixes all cross-ratio identities.',
      'Circle + orthogonal miracle (DIT with I, J): because every circle passes through the circular points I and J, ANY pencil of circles cuts l in an involution; and if a pencil of lines has two perpendicular pairs, it is the RIGHT-ANGLE involution (rotation by 90°), forcing every third pair in the involution to be perpendicular too!',
    ],
    common_pitfalls: [
      'The four base points A, B, C, D must be in general position (no three collinear), and transversal l cannot pass through any base point (otherwise every pair contains that fixed base point and the involution collapses).',
      'Be careful when verifying dual DIT vs. primal DIT: primal DIT pairs intersections on a LINE from a pencil of conics THROUGH 4 points; dual DIT pairs tangent lines through a POINT from a family of conics TANGENT TO 4 lines.',
    ],
    degenerate_limits: [
      'Double-contact pencil (A = B and C = D): when the line through A and C is a common chord L, the involution treats the intersection L cap l as a fixed point (double point).',
      'Butterfly Theorem as 1-line DIT: for cyclic quad ABCD, line PQ through midpoint M = AB cap CD has pairs (P, Q) from circle, (X, Y) from (AD, BC), and fixed point (M, M) from (AB, CD). Since M is the midpoint of PQ and a fixed point, the other fixed point lies at infinity — forcing M to be the midpoint of XY!',
    ],
    olympiad_use: [
      'The single most powerful heavyweight theorem in IMO/ISL projective geometry! Almost every ultra-hard G6–G8 synthetic solution in the last 15 years uses DIT or Dual DIT to prove a midpoint, perpendicularity, collinearity, or hidden tangency in half a page.',
      'Dual DIT on a triangle + incircle + point P immediately proves that isogonal rays form an involution centered at P — yielding Poncelet\'s isogonal theorem and the classic fact that if two pairs of opposite vertices of a complete quadrilateral subtend angles with a common bisector at P, then the third pair does as well.',
    ],
    problem_archetypes: [
      'Prove three pairs of points on a line belong to an involution (often ending in a fixed point = tangency, or midpoint via Butterfly!).',
      'Prove two lines through P are perpendicular or isogonal using Dual DIT on a complete quadrilateral with an inscribed circle/conic.',
    ],
  },
  proj_conic_pencils_nine_point_newton: {
    key_invariants: [
      'Four-point pencil structure: all conics passing through four base points A, B, C, D in general position form a linear one-parameter family lambda*S1 + mu*S2 = 0. Every pencil contains EXACTLY three degenerate line-pair members: (AB, CD), (AC, BD), and (AD, BC).',
      'Nine-point conic theorem: the centers of all conics passing through four points A, B, C, D lie on a single conic (the nine-point conic), which passes through the 3 diagonal points (AB cap CD, AC cap BD, AD cap BC) and all 6 midpoints of the segments joining A, B, C, D!',
      'Orthocentric specialization: when A, B, C, H form an orthocentric system, every conic in the pencil is a rectangular hyperbola, and the nine-point conic becomes precisely the nine-point circle of triangle ABC!',
      'Newton-Gauss line (dual pencil): all conics tangent to four fixed lines (a complete quadrilateral) have their centers lying on a single straight line — the Newton-Gauss line passing through the midpoints of the three diagonals (AC, BD, and EF)!',
    ],
    proof_techniques: [
      'Algebraic proof that centers form a conic: for S_lambda = S1 + lambda*S2, the center (x, y) solves two linear equations dS1/dx + lambda * dS2/dx = 0 and dS1/dy + lambda * dS2/dy = 0. Eliminating lambda via a 2x2 determinant (dS1/dx)*(dS2/dy) - (dS1/dy)*(dS2/dx) = 0 produces a degree-2 equation — a conic! Notice the diagonal points satisfy both line-pair equations, and each midpoint is the center of a degenerate parallel-line limit or check via the Jacobian!',
      'Dual check for Newton-Gauss line: the three diagonal segments AC, BD, EF can each be viewed as degenerate flattened ellipses inscribed in the four tangent lines; their centers are literally the three diagonal midpoints, so all inscribed conic centers (including the incenter of any tangential quadrilateral!) sit on that single line!',
    ],
    common_pitfalls: [
      'Never confuse the two center loci: four BASE POINTS (circumscribed pencil) -> nine-point CONIC (degree 2); four TANGENT LINES (inscribed/tangential range) -> Newton-Gauss LINE (degree 1)!',
      'In a tangential quadrilateral, the Newton-Gauss line contains the incenter I, the center of every inscribed ellipse, AND the three diagonal midpoints — NOT necessarily the circumcenter (if it happens to be bicentric).',
    ],
    degenerate_limits: [
      'Cyclic quadrilateral ABCD: the pencil contains a unique circle (its center is the circumcenter O, which therefore lies on the nine-point conic!).',
      'Parallelogram ABCD (two parallel opposite sides): the pencil contains ellipses/hyperbolas whose center locus degenerates nicely through the center of the parallelogram and the diagonal/side midpoints.',
    ],
    olympiad_use: [
      'Whenever a conic problem has 4 fixed points (or 4 fixed tangents) plus one moving condition, immediately phrase it as a pencil S1 + lambda*S2 = 0: every property linear in the equation (like passing through a point, polar of a point, or being rectangular A + C = 0) reduces instantly!',
      'Explains why the incenter of every tangential quadrilateral lies collinear with the midpoints of its diagonals (Newton\'s theorem on tangential quads).',
    ],
    problem_archetypes: [
      'Find the locus of centers of conics passing through four fixed points (nine-point conic; nine-point circle if orthocentric!).',
      'Prove the incenter of a circumscribed quadrilateral is collinear with the midpoints of its two diagonals (and the midpoint of the third diagonal EF).',
    ],
  },
  proj_double_contact_pencil: {
    key_invariants: [
      'Double-contact pencil equation: all conics tangent to a fixed conic S = 0 at the two distinct endpoints A, B of a chord L = 0 form the one-parameter family S + lambda * L^2 = 0.',
      'Shared tangent lines: because the gradient of L^2 is 2*L * grad(L), which vanishes everywhere along L = 0, every conic in S + lambda * L^2 = 0 shares the exact same tangent lines as S at both contact points A and B.',
      'Double-point DIT: applying Desargues Involution Theorem along ANY transversal line t not through A or B pairs the intersections of t with every conic in the pencil AND treats the intersection M = t cap L as a FIXED point (multiplicity-2 intersection from the degenerate double line L^2 = 0)!',
    ],
    proof_techniques: [
      'Quickly identify double contact whenever a circle sits inside an ellipse (or touches a parabola symmetrically) at two points A, B: immediately write C_circle = S_conic + lambda * L^2 = 0 without computing extra coordinates!',
      'On any transversal line t meeting S at X, Y, the circle at U, V, and chord AB at M, DIT gives the involution pairing (X, Y), (U, V), and fixed point (M, M). In particular, if M is a midpoint of one pair, it is automatically the midpoint of the other — proving an instant Butterfly-style midpoint theorem!',
    ],
    common_pitfalls: [
      'Do NOT forget the multiplicity-2 fixed point at M = t cap L when applying DIT to S + lambda * L^2 = 0 — missing it drops one of the defining pairs of the involution.',
      'When two conics share only ONE point of contact (osculating or 4-point contact), the family is NOT S + lambda * L^2 = 0 (that requires two distinct contact points or one 4-point contact where L is the tangent line itself!).',
    ],
    degenerate_limits: [
      'Letting lambda -> infinity collapses the conic onto the degenerate double line L^2 = 0.',
      'When L = 0 is the line at infinity (L = 1 in affine coordinates), S + lambda * 1 = 0 consists of homothetic, concentric conics sharing the same asymptotes (for hyperbolas) or principal axes (for ellipses)!',
    ],
    olympiad_use: [
      'A favorite modern Olympiad secret weapon for problems featuring a circle bitangent to an ellipse or parabola, or an ellipse tangent to two sides of a triangle at known points A and B.',
      'Also constructs a conic tangent to two lines PA, PB at A, B passing through a third point C in one line: S = (line PA)*(line PB) + lambda * (line AB)^2 = 0!',
    ],
    problem_archetypes: [
      'A circle is internally tangent to an ellipse at two symmetric points; prove properties of a transversal chord using DIT with the double contact chord L.',
      'Write the equation of a conic tangent to two given lines at fixed points A and B and passing through a third condition point (using (PA)(PB) + lambda*(AB)^2 = 0!).',
    ],
  },
  proj_laguerre_circular_points: {
    key_invariants: [
      'Circular points at infinity: in the complex projective plane CP^2, EVERY circle (x - h)^2 + (y - k)^2 = r^2 meets the line at infinity z = 0 at the exact same two complex conjugate points I = [1 : i : 0] and J = [1 : -i : 0]. Conversely, every conic passing through I and J is a circle!',
      'Projective perpendicularity criterion: two lines l1 and l2 are perpendicular iff their points at infinity L1_inf, L2_inf are harmonic conjugates with respect to I and J: (L1_inf, L2_inf; I, J) = -1.',
      'Laguerre angle formula: the directed angle between ANY two lines l1 and l2 (modulo pi) is expressed projectively as angle(l1, l2) = (1 / 2i) * ln( (L1_inf, L2_inf; I, J) ).',
      'Plucker definition of foci: the foci of ANY non-degenerate conic C are precisely the finite intersections of the four (complex) tangent lines drawn to C from the circular points I and J! (For a parabola, L_inf is one tangent from both I and J, leaving only 1 finite focus!)',
    ],
    proof_techniques: [
      'Use the circular-points equivalence to prove metric theorems projectively: to prove two lines are perpendicular, show they are paired in an involution that also pairs (I, J) (e.g., via DIT on a circle pencil!).',
      'Verify why a conic is a rectangular hyperbola iff A + C = 0: its two asymptotic slopes m1, m2 satisfy C*m^2 + B*m + A = 0, so by Vieta m1*m2 = A/C. Thus the asymptotes are perpendicular (m1*m2 = -1, i.e., harmonic with I and J) iff A + C = 0.',
    ],
    common_pitfalls: [
      'I and J are complex points in CP^2 (not visible on the real Euclidean plane R^2), and the "isotropic" lines joining a real point to I or J have complex slopes +i and -i.',
      'Notice the factor 1 / (2i) in Laguerre\'s formula: checking perpendicularity gives (L1, L2; I, J) = -1 = e^(i*pi), so (1/(2i)) * (i*pi) = pi/2!',
    ],
    degenerate_limits: [
      'When l1 and l2 are parallel, L1_inf = L2_inf, so the cross-ratio equals 1 and ln(1) = 0 -> angle = 0°.',
      'For a circle, I and J lie ON the circle itself, so the tangents from I and J meet at the exact center O (a circle\'s two foci coincide at its center!).',
    ],
    olympiad_use: [
      'Provides the deep conceptual "why" behind almost every metric conic miracle: why foci come in pairs, why two circles share a radical axis, why every conic through A, B, C, H is a rectangular hyperbola, and why the director circle exists (orthogonal tangents via DIT + I, J!).',
      'Explains why projective geometry extends effortlessly to Euclidean angle geometry once you mark the two special points I and J on the line at infinity.',
    ],
    problem_archetypes: [
      'Prove that the locus of points from which two tangents to a conic are perpendicular is a circle (Dual DIT: tangents from P give an involution, which fixes the harmonic pair (I, J) precisely when P lies on a conic through I, J — a circle!).',
      'Prove that the orthocenter of a triangle inscribed in a rectangular hyperbola lies on the curve using I, J harmonicity.',
    ],
  },
  proj_moving_points: {
    key_invariants: [
      'Projective degree principle: a point moving along a straight line or conic parameterized by t in P^1 has homogeneous coordinate degree d (degree 1 along a line; degree 2 in P^2 coordinates along a conic, though projective maps between conics still correspond to degree-1 maps on P^1!).',
      'Degree arithmetic rules: intersecting two moving lines of degrees d1 and d2 yields a point of degree <= d1 + d2 (subtracting the multiplicity of any fixed base intersection point!). Joining two moving points gives a line of degree <= d1 + d2. Reflecting or projecting through a fixed center preserves degree.',
      'Zero-counting theorem (fundamental theorem of algebra): to prove three moving points A(t), B(t), C(t) are ALWAYS collinear, note that det(A(t), B(t), C(t)) is a polynomial of degree <= deg(A) + deg(B) + deg(C). Verifying collinearity at just deg(A) + deg(B) + deg(C) + 1 distinct positions forces the determinant to vanish identically for ALL t!',
    ],
    proof_techniques: [
      'Before verifying cases, carefully compute the projective degree of each moving object (remembering that whenever a moving point passes through a fixed intersection point of two moving lines, that common factor cancels and drops the degree by 1!).',
      'Choose the easiest possible special positions to verify: set P equal to triangle vertices A, B, C; send P to the line at infinity (making lines parallel!); pick tangency coincidences; or use reflection symmetry axes.',
    ],
    common_pitfalls: [
      'Forgetting to count the REAL projective degree of a conic-constrained point: in homogeneous coordinates of P^2, a point on a conic parameterized by t has quadratic coordinates (1 : t : t^2), so its degree as a P^2-vector is 2 (NOT 1!). Under-counting degrees causes you to test too few special positions and produce an incomplete proof!',
      'Always verify that the tested positions are genuinely DISTINCT (or rigorously justify multiplicity >= 2 when claiming a double root) and that no denominator simultaneously makes a moving point collapse to the zero vector (0 : 0 : 0) — because a removable singularity lowers the degree rather than counting as a true root!',
    ],
    degenerate_limits: [
      'When A(t), B(t), C(t) are fixed points except C(t) moving on a line (deg 0 + 0 + 1 = 1), checking just 2 positions proves C always lies on line AB.',
      'When showing a moving line of degree 2 passes through a fixed point (or envelops a conic), testing 3 distinct positions locks the degree-2 condition identically.',
    ],
    olympiad_use: [
      'The single most celebrated modern Olympiad geometry technique (popularized over the last decade on IMO Shortlist, EGMO, ELMO, and USAMO): solves notoriously messy conic/circle collinearity and concurrency problems in half a page with ZERO coordinate bash!',
      'Even better: if you want to prove a moving point X(t) lies on a fixed line or conic, verify that the map t -> X(t) is projective of degree 1 (or 2) and test 2+1 = 3 (or 5) easy positions!',
    ],
    problem_archetypes: [
      'Fix a triangle and circle/conic; let point P vary on the curve and prove three constructed points (intersections, reflections, feet) are always collinear.',
      'Prove that a moving line determined by a point sliding along a conic always passes through a fixed point.',
    ],
  },
  tri_inconic_foci_isogonal: {
    key_invariants: [
      'Isogonal focal-pair theorem: if a non-degenerate ellipse or hyperbola is tangent to all three sidelines of triangle ABC, then its two foci F1 and F2 are exact isogonal conjugates with respect to triangle ABC (angle BAF1 = angle F2AC and cyclically).',
      'Unique existence converse: conversely, ANY pair of isogonal conjugates (F1, F2) inside ABC (or outside, away from the circumcircle) is the focal pair of a UNIQUE inconic tangent to all three sides of ABC (ellipse if F1, F2 lie inside ABC; hyperbola if outside ABC; parabola if F1 lies on the circumcircle so F2 lies at infinity!).',
      'Constant focal-distance product: for every sideline l of triangle ABC, the signed product of perpendicular distances from the foci equals d(F1, l) * d(F2, l) = b^2 (where b is the semi-minor axis of the inellipse; negative for an inhyperbola).',
      'Pedal-circle auxiliary circle: the pedal circle of F1 (which is ALWAYS identical to the pedal circle of its isogonal conjugate F2!) is precisely the auxiliary circle of the inconic (centered at mid(F1, F2) with radius a).',
    ],
    proof_techniques: [
      'Instant proof via Poncelet\'s tangent-pair theorem: apply Poncelet at each vertex A, B, C! Since sides AB and AC are two tangents from A to the inconic, AF1 and AF2 are isogonal in angle BAC! Doing this at A, B, C immediately proves F1 and F2 are isogonal conjugates!',
      'To prove the converse (and locate the center and major axis): reflect F1 across sides BC, CA, AB to get R_a, R_b, R_c. Their circumcenter is precisely F2 (and the radius is 2a)! Homothety (F1, 1/2) sends circle(F2, 2a) directly to the common pedal circle of F1 and F2 — proving all 6 pedal feet of F1 and F2 on the three sidelines are concyclic on the auxiliary circle!',
    ],
    common_pitfalls: [
      'Isogonal conjugation here is strictly with respect to the TRIANGLE ABC (reflecting lines across the internal angle bisectors of A, B, C), NOT with respect to the conic.',
      'The 6 pedal feet of two points are concyclic ONLY when the two points are isogonal conjugates with respect to ABC (for two arbitrary points, the two pedal circles are distinct).',
    ],
    degenerate_limits: [
      'Self-conjugate point F1 = F2 = I (incenter): the inconic is the incircle of ABC, and its pedal circle is the incircle itself! (Similarly, the three excenters are self-conjugate and give the three excircles.)',
      'F1 on circumcircle (ABC): its isogonal conjugate F2 lies at infinity, the common pedal circle degenerates to the Simson line of F1 (the vertex tangent!), and the inconic is the unique inparabola with focus F1.',
    ],
    olympiad_use: [
      'This theorem is pure gold: bridges triangle centers (isogonal conjugates like O and H, G and K, Brocard points Omega and Omega\') directly to inscribed ellipses and hyperbolas!',
      'For example, since O and H are isogonal conjugates, there is a unique inellipse with foci O and H whose auxiliary circle is the NINE-POINT CIRCLE (pedal circle of H)! And the Brocard points are foci of the Brocard inellipse!',
    ],
    problem_archetypes: [
      'Given an ellipse tangent to the sides of ABC with one focus at a known triangle center (e.g., O, H, G, K), immediately find the second focus as its isogonal conjugate.',
      'Prove that the six feet of perpendiculars from a point P and its isogonal conjugate P* onto the sidelines of ABC are concyclic.',
    ],
  },
  tri_circumconic_isogonal_conjugation: {
    key_invariants: [
      'Isogonal duality (circumconics <-> lines): isogonal conjugation P -> P* with respect to triangle ABC maps every straight line L (not passing through A, B, C) bijectively onto a circumconic passing through A, B, C — and conversely maps every circumconic onto a straight line!',
      'Canonical classification via circumcircle (ABC): the isogonal conjugate of a line L is a circum-ELLIPSE iff L misses (ABC) completely; a circum-PARABOLA iff L is tangent to (ABC); and a circum-HYPERBOLA iff L intersects (ABC) in two real points.',
      'Fundamental correspondences: the line at infinity L_inf maps to the circumcircle (ABC); a line L passes through the circumcenter O iff its isogonal circumconic passes through the orthocenter H (since O* = H!) — i.e., iff the circumconic is a RECTANGULAR HYPERBOLA (whose center lies on the nine-point circle!).',
    ],
    proof_techniques: [
      'Prove the line-to-conic correspondence in 2 lines using barycentric coordinates: isogonal conjugation is (x : y : z) -> (a^2/x : b^2/y : c^2/z). Plugging into a line p*x + q*y + r*z = 0 immediately yields the circumconic (p*a^2)*yz + (q*b^2)*zx + (r*c^2)*xy = 0!',
      'To prove five points A, B, C, P, Q lie on a circumconic (or four points A, B, C, P lie on a rectangular hyperbola through H), simply take their isogonal conjugates and prove P*, Q* are collinear with the right target point (e.g., O* = H gives collinearity of O, P*, Q*!).',
    ],
    common_pitfalls: [
      'Isogonal conjugation is undefined on the open sidelines BC, CA, AB (each point on side BC collapses to vertex A, while the vertices themselves blow up to the entire opposite sidelines).',
      'Do not forget the fundamental pair: circumcircle (ABC) <-> line at infinity L_inf! That immediately explains why a circumconic meets (ABC) at a 4th point P iff its conjugate line meets L_inf in the direction of P*!',
    ],
    degenerate_limits: [
      'If line L passes through a vertex (say A), its isogonal conjugate degenerates into a pair of lines: the opposite side BC union the isogonal ray of L through A.',
      'In real R^2, the line at infinity L_inf misses the circumcircle (ABC) completely, so its isogonal conjugate is indeed an ellipse — namely the circumcircle (ABC) itself.',
    ],
    olympiad_use: [
      'Transforms hard 5-point conic incidences into trivial 3-point collinearities! Showing that a rectangular circumhyperbola through A, B, C, H passes through two other named points X, Y is equivalent to proving O, X*, Y* are collinear!',
      'Classifies all three famous named rectangular circumhyperbolas instantaneously: Jerabek = (Euler line OH)*, Kiepert = (Brocard axis OK)*, Feuerbach = (line OI)*.',
    ],
    problem_archetypes: [
      'Prove that a circumconic of triangle ABC is a rectangular hyperbola by showing its isogonal conjugate line passes through the circumcenter O.',
      'Prove a point X lies on a named circumhyperbola (Jerabek, Kiepert, Feuerbach) by checking whether X* lies on OH, OK, or OI.',
    ],
  },
  tri_isotomic_conjugation: {
    key_invariants: [
      'Geometric definition: given a point P not on the sidelines of triangle ABC, let cevians AP, BP, CP meet the opposite sides at D, E, F. Reflect D, E, F across the midpoints of BC, CA, AB respectively to obtain D\', E\', F\'. By Ceva\'s theorem, AD\', BE\', CF\' concur at a unique point P^tau, the isotomic conjugate of P.',
      'Barycentric formula: in standard barycentric coordinates (x : y : z), isotomic conjugation is the pure coordinate reciprocal map (x : y : z) <-> (1/x : 1/y : 1/z). Because barycentrics are affine-invariant, isotomic conjugation commutes with ALL affine transformations!',
      'Fixed points and classic pairs: the four fixed points are the centroid G = (1 : 1 : 1) and the three ex-centroids (-1 : 1 : 1), (1 : -1 : 1), (1 : 1 : -1). The isotomic conjugate of the Gergonne point is the Nagel point (and vice versa!).',
      'Line-to-circumconic duality: isotomic conjugation swaps lines u*x + v*y + w*z = 0 (not through a vertex) with circumconics u*yz + v*zx + w*xy = 0. In particular, the line at infinity x + y + z = 0 maps directly to the Steiner circumellipse yz + zx + xy = 0!',
    ],
    proof_techniques: [
      'Verify concurrency in one line with Ceva: reflecting D across mid(BC) simply swaps BD <-> CD, turning (BD/CD) into (CD/BD). Multiplying all three reflected ratios gives the reciprocal of the original Ceva product: 1 / (+1) = +1!',
      'Use affine normalization to an equilateral triangle whenever proving a theorem involving isotomic conjugation — unlike isogonal conjugation (which only preserves similarities!), isotomic conjugation is 100% preserved under EVERY affine map!',
    ],
    common_pitfalls: [
      'Never confuse isotomic conjugation (reflect cevian feet across side MIDPOINTS; affine-invariant; sends L_inf -> Steiner circumellipse; swaps Gergonne <-> Nagel) with isogonal conjugation (reflect cevian lines across ANGLE BISECTORS; similarity-invariant; sends L_inf -> circumcircle; swaps O <-> H and G <-> K)!',
      'Isotomic conjugation is undefined on the sidelines of ABC (a point on BC maps to the opposite vertex A).',
    ],
    degenerate_limits: [
      'When P lies on the Steiner circumellipse (yz + zx + xy = 0), its isotomic conjugate lies on the line at infinity (so the reflected cevians AD\', BE\', CF\' are mutually PARALLEL!).',
      'In an equilateral triangle, the centroid G is also the incenter I, so Gergonne = Nagel = G and the Steiner circumellipse equals the circumcircle.',
    ],
    olympiad_use: [
      'Completes the duality picture for barycentric coordinates and makes problems featuring the Nagel point, Gergonne point, Steiner circumellipse, or anticomplementary triangle completely transparent.',
      'Whenever three lines are proved parallel after reflecting cevian feet across side midpoints, immediately recognize that the original point lies on the Steiner circumellipse!',
    ],
    problem_archetypes: [
      'Prove that the isotomic conjugate of the Gergonne point is the Nagel point (since incircle and excircle touchpoints on each side are reflections across the side midpoint!).',
      'Prove that a point lies on the Steiner circumellipse by checking that its isotomic conjugate lies at infinity (parallel reflected cevians).',
    ],
  },
  proj_barycentric_conics: {
    key_invariants: [
      'Circumconic canonical form: in barycentric coordinates (x : y : z) relative to triangle ABC, every circumconic has the form u*yz + v*zx + w*xy = 0 (equivalently u/x + v/y + w/z = 0). It is the isotomic conjugate of line u*x + v*y + w*z = 0 and the isogonal conjugate of (u/a^2)*x + (v/b^2)*y + (w/c^2)*z = 0.',
      'Inconic canonical form: every conic tangent to all three sidelines of ABC has the form u^2*x^2 + v^2*y^2 + w^2*z^2 - 2uv*xy - 2vw*yz - 2wu*zx = 0, touching BC, CA, AB at (0 : w : v), (w : 0 : u), and (v : u : 0) — the cevian triangle of its perspector (1/u : 1/v : 1/w).',
      'Circumconic center & type formulas: the center of u*yz + v*zx + w*xy = 0 is (u(-u + v + w) : v(u - v + w) : w(u + v - w)). Its type is determined by Delta = u^2 + v^2 + w^2 - 2uv - 2vw - 2wu: ellipse if Delta < 0, parabola if Delta = 0, hyperbola if Delta > 0.',
      'Canonical examples: circumcircle has (u : v : w) = (a^2 : b^2 : c^2); Steiner circumellipse has (1 : 1 : 1) (giving yz + zx + xy = 0, center G = (1 : 1 : 1)); Steiner inellipse has perspector G = (1 : 1 : 1) (contact at midpoints (0 : 1 : 1), etc.).',
    ],
    proof_techniques: [
      'Read off tangents to circumconic u*yz + v*zx + w*xy = 0 instantly by taking partial derivatives at A(1 : 0 : 0): tangent at A is w*y + v*z = 0 (and cyclically at B, C)!',
      'To test whether a circumconic is a rectangular hyperbola, simply plug in the orthocenter H = (tan A : tan B : tan C) (equivalently check u*cot A + v*cot B + w*cot C = 0)!',
      'To set up an inconic quickly, start with its perspector (the concurrency point of contact cevians) P = (p : q : r) and set (u, v, w) = (1/p, 1/q, 1/r).',
    ],
    common_pitfalls: [
      'Do NOT confuse barycentric coordinates (x : y : z, where area weights give G = (1 : 1 : 1) and L_inf is x + y + z = 0) with trilinear coordinates (alpha : beta : gamma, where G = (1/a : 1/b : 1/c) and L_inf is a*alpha + b*beta + c*gamma = 0)!',
      'Remember the circumconic discriminant Delta = u^2 + v^2 + w^2 - 2uv - 2vw - 2wu gives ellipse for Delta < 0 (NOT > 0!) — quickly verify with the Steiner circumellipse (1, 1, 1): Delta = 1 + 1 + 1 - 2 - 2 - 2 = -3 < 0!',
    ],
    degenerate_limits: [
      'Setting one coefficient to zero (say u = 0) degenerates the circumconic v*zx + w*xy = x*(v*z + w*y) = 0 into the pair of lines BC union the cevian through A.',
      'For the inconic, setting u = v + w (or permutations) yields a parabola (since its perspector lies on the Steiner circumellipse, making the line at infinity tangent to the inconic!).',
    ],
    olympiad_use: [
      'The ultimate computational hammer for hard IMO/USAMO/ELMO triangle-conic problems: encodes incidence, tangency, centers, foci, and rectangularity in 3-line symmetric expressions.',
      'Also effortlessly derives the barycentric equation of the circumcircle (a^2*yz + b^2*zx + c^2*xy = 0) and checks concurrency of contact cevians automatically.',
    ],
    problem_archetypes: [
      'Compute the center, tangents, or fourth intersection point of a triangle circumconic or inconic.',
      'Verify that a circumconic is a parabola (Delta = 0) or a rectangular hyperbola (passes through H).',
    ],
  },
  tri_named_circumconics: {
    key_invariants: [
      'Classification of rectangular circumhyperbolas: every rectangular hyperbola passing through A, B, C automatically passes through H, has its center on the nine-point circle, and is the isogonal conjugate of a unique line passing through the circumcenter O.',
      'The three classic named rectangular hyperbolas: (1) Jerabek hyperbola = isogonal conjugate of Euler line OH (passes through A, B, C, H, O, K); (2) Kiepert hyperbola = isogonal conjugate of Brocard axis OK (passes through A, B, C, G, H, Fermat points F+, F-, Napoleon points); (3) Feuerbach hyperbola = isogonal conjugate of line OI (passes through A, B, C, H, I, Gergonne point Ge, Nagel point Na, and its center is the Feuerbach point Fe!).',
      'Steiner circumellipse: the unique minimum-area ellipse passing through A, B, C, centered at the centroid G (equation yz + zx + xy = 0), homothetic by factor -2 about G to the Steiner inellipse.',
    ],
    proof_techniques: [
      'Never memorize lists of dozens of points — derive every incidence in one second from the conjugate line through O! For example, because O, G, H, N (etc.) lie on the Euler line OH, their isogonal conjugates H, K, O (etc.) MUST lie on the Jerabek hyperbola!',
      'To confirm Feuerbach\'s center is the Feuerbach point Fe: check the nine-point circle intersection of the rectangular hyperbola through A, B, C, H, I (recall the center of the rectangular hyperbola through A, B, C, H, I is indeed the point of tangency Fe between the incircle and nine-point circle!).',
    ],
    common_pitfalls: [
      'Do not mix up which famous points lie on which hyperbola: Fermat and Napoleon points lie on the KIEPERT hyperbola (conjugate of OK, which contains G* = K), whereas the Gergonne and Nagel points lie on the FEUERBACH hyperbola (conjugate of OI), and the symmedian point K and circumcenter O lie on the JERABEK hyperbola (conjugate of OH).',
      'Note that the Steiner circumellipse is NOT rectangular — it is an ellipse centered at G, not a hyperbola through H.',
    ],
    degenerate_limits: [
      'In an equilateral triangle, O = H = I = G = K, so the lines OH, OK, OI become undefined and all three named hyperbolas dissolve into the entire pencil of rectangular hyperbolas through A, B, C.',
      'In a right triangle (say C = 90°), H = C, so the pencil still exists cleanly and all three named hyperbolas remain non-degenerate.',
    ],
    olympiad_use: [
      'Quickly proves remarkable 5-point and 6-point conconic theorems (e.g., A, B, C, H, I, Ge, Na all lie on one rectangular hyperbola!) simply by recalling the three lines OH, OK, OI.',
      'Provides immediate knowledge that the center of each hyperbola lies on the nine-point circle (for Feuerbach, the center IS the Feuerbach point Fe itself!).',
    ],
    problem_archetypes: [
      'Prove that four or five named triangle centers (such as A, B, C, H, F+, G) lie on a single rectangular hyperbola.',
      'Locate the center of a hyperbola through A, B, C, H and a special point on the nine-point circle.',
    ],
  },
  tri_named_inconics: {
    key_invariants: [
      'Fundamental inconic toolkit: every non-degenerate conic tangent to BC, CA, AB has isogonal-conjugate foci (F1, F2) and concurrent contact cevians AD, BE, CF meeting at its perspector (by degenerate Brianchon).',
      'Steiner inellipse: touches the sides at their midpoints (perspector = centroid G, center = G). It is the unique inscribed ellipse of MAXIMAL area (pi / (3*sqrt(3)) * Area(ABC)), is completely affine-invariant, and has foci given by the roots of p\'(z) = 0 (Marden\'s theorem).',
      'Brocard inellipse: defined by having the two Brocard points Omega and Omega\' as its foci (which are isogonal conjugates!). Its perspector is the symmedian point K, meaning the cevians from A, B, C to its three tangency points on the opposite sides concur at K (i.e., those contact points are the feet of the three symmedians!).',
      'Mandart inellipse: touches the three sides BC, CA, AB at the three EXCIRCLE contact points D_a, E_b, F_c (perspector = Nagel point Na). Its center is the Mittenpunkt M (X_9, the symmedian point of the excentral triangle!).',
    ],
    proof_techniques: [
      'For the Steiner inellipse, immediately apply an affine map sending triangle ABC to an equilateral triangle: midpoints map to midpoints, centroid G maps to center, and the inellipse maps to the incircle — proving maximal area pi/(3*sqrt(3)) in one line!',
      'For the Brocard and Mandart inellipses, use the isogonal focal theorem and barycentric perspector formula (u, v, w) = (1/p, 1/q, 1/r): knowing the perspector immediately gives the tangency points, equation, and center!',
    ],
    common_pitfalls: [
      'Do NOT confuse the Brocard points (foci of the Brocard inellipse, satisfying angle Omega BC = angle Omega CA = angle Omega AB = omega) with the Fermat points (which minimize PA + PB + PC and lie on the Kiepert circumhyperbola!).',
      'Remember that the Steiner inellipse is affine-invariant (maps to another Steiner inellipse under every affine transformation), whereas the Brocard and Mandart inellipses depend on angles/lengths and are NOT affine-invariant.',
    ],
    degenerate_limits: [
      'In an equilateral triangle, the Steiner, Brocard, and Mandart inellipses ALL coincide with the incircle of ABC (since G = K = Na = I and Omega = Omega\' = I).',
      'In a degenerate collinear triangle, the inscribed ellipses collapse onto the line segment.',
    ],
    olympiad_use: [
      'Instantly handles triangle-inellipse existence, uniqueness, perspector-center relationships, and extremal area questions (Steiner inellipse = maximum area among all inscribed ellipses!).',
      'Pairs smoothly with Marden\'s theorem and Brianchon\'s theorem for concurrency of contact cevians.',
    ],
    problem_archetypes: [
      'Prove that the lines joining the vertices of triangle ABC to the contact points of an inscribed ellipse concur.',
      'Find the unique ellipse of maximum area inscribed in a triangle, or locate the foci/perspector of the Brocard or Mandart inellipse.',
    ],
  },
};
