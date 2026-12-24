import type { ExpandedConceptNotes } from './types';

export const CIRCLES_NOTES: Record<string, ExpandedConceptNotes> = {
  circle_power_radical: {
    key_invariants: [
      'Power of a point: for a circle of center O and radius r, any secant through P meeting the circle at A and B satisfies the signed product PA * PB = PC * PD = d^2 - r^2, where d = OP. This value is positive outside the circle (equal to PT^2 for a tangent PT), zero on the circle, and negative inside it.',
      'Radical axis equality: given two circles omega1 and omega2 with equations S1 = 0 and S2 = 0 (leading coefficients normalized to 1), subtracting gives the linear equation S1 - S2 = 0, which is the locus of points having equal power with respect to both circles.',
      'Radical center theorem: for three circles whose centers are not collinear, the three pairwise radical axes satisfy (S1 - S2) + (S2 - S3) + (S3 - S1) = 0, so they concur at a single point R (the radical center) having identical power to all three circles.',
    ],
    proof_techniques: [
      'Use signed lengths and similar triangles (triangle PAC ~ triangle PDB via inscribed angles) to establish PA * PB = PC * PD, then specialize one line to the diameter through P to obtain (d - r)(d + r) = d^2 - r^2.',
      'To prove the radical axis is perpendicular to the line of centers O1O2, expand Pow(P, omega1) - Pow(P, omega2) = (PO1^2 - r1^2) - (PO2^2 - r2^2) = 0. By the projection theorem, PO1^2 - PO2^2 is constant exactly along a line perpendicular to O1O2.',
      'When three circles share no obvious common point, introduce an auxiliary fourth circle (often a point-circle or a circumcircle) and apply the radical center theorem to deduce that a target line passes through the intersection of two known radical axes.',
    ],
    common_pitfalls: [
      'The radical axis equals the common chord line only when the two circles intersect at two distinct points. For disjoint circles, the radical axis still exists as a real line between them even though no real chord exists.',
      'If the centers of three circles are collinear, the three pairwise radical axes are all perpendicular to that same line, so they are parallel (or coincident) rather than meeting at a finite radical center.',
      'Forgetting the sign of the power when comparing inside versus outside points can falsely equate lengths of chords when one lies inside and another outside.',
    ],
    degenerate_limits: [
      'Zero-radius point-circles: treating a point X as a circle of radius 0 gives Pow(P, X) = PX^2, so the radical axis of a point-circle X and a circle omega still satisfies PX^2 = PO^2 - r^2. Non-intersecting coaxal pencils contain two such zero-radius limiting points (Poncelet points).',
      'Tangent coaxal pencil: when two circles become tangent at T, their radical axis becomes their common tangent line at T, and every circle in the pencil is tangent to that same line at T.',
      'Concentric circles: when O1 = O2 and r1 != r2, S1 - S2 is a nonzero constant, so no finite point has equal power and the radical axis moves to the line at infinity.',
    ],
    olympiad_use: [
      'The radical axis theorem is the single fastest tool for proving three lines concur in circle geometry: simply identify each line as a radical axis of a pair among three chosen circles (remembering that tangents act as radical axes with point-circles).',
      'Midpoints of common tangents always lie on the radical axis because the two tangent segments from such a midpoint to the circles have equal length, hence equal power.',
      'When a circle omega passes through two tangency points or cuts two circles orthogonally, its center lies on the radical axis of the two circles.',
    ],
    problem_archetypes: [
      'Prove three chords, tangents, or perpendicular lines concur by interpreting them as the three radical axes of a carefully selected triple of circles.',
      'Prove four points are concyclic using the converse of Power of a Point: if lines AB and CD meet at P and signed lengths satisfy PA * PB = PC * PD, then A, B, C, D lie on a circle.',
      'Show that the midpoint of a common external or internal tangent segment lies on the radical axis of two circles, or use equal powers to locate the orthocenter (radical center of the three circles with diameters equal to the sides of triangle ABC).',
    ],
  },
  circle_limiting_points: {
    key_invariants: [
      'Mutual inverse property: if a non-intersecting coaxal pencil has limiting points L1 and L2, then L1 and L2 are inverse images of each other in every single circle of the pencil, because every circle centered on the line of centers passing orthogonally through L1 and L2 satisfies O L1 * O L2 = r^2.',
      'Perpendicular bisector symmetry: the radical axis of the pencil is the exact perpendicular bisector of segment L1L2, since L1 and L2 both have power 0 with respect to themselves and equal power L1L2^2/4 relative to the midpoint on the radical axis.',
      'Concentric straightening invariant: inversion centered at L1 maps L2 to a finite point L2\' while sending every circle in the pencil to a circle orthogonal to all lines through L2\' (the images of the orthogonal pencil). The only circles orthogonal to every line through L2\' are circles centered at L2\'.',
    ],
    proof_techniques: [
      'To construct L1 and L2 explicitly, draw any circle centered on the radical axis that is orthogonal to one base circle (its radius equals the tangent length from that center to the base circle). It automatically cuts the entire pencil orthogonally and meets the line of centers at L1 and L2.',
      'Once you locate L1 (or prove a given point is a limiting point), invert centered at L1 with arbitrary radius. Two nested or disjoint circles instantly become concentric circles, turning unequal distances and skewed angles into radial symmetry.',
    ],
    common_pitfalls: [
      'An intersecting coaxal pencil (two real intersection points A, B) has no real limiting points in R^2; attempting to invert to concentric circles fails because intersecting circles can only be mapped to concurrent lines through the image of the second base point.',
      'Do not pick an arbitrary point on the line of centers hoping to make two circles concentric under inversion: only the unique limiting points L1 and L2 preserve orthogonality with the entire pencil of lines.',
      'For two disjoint non-nested circles, inversion centered at L1 maps them into two concentric circles centered at L2\'; never assume they remain disjoint and side-by-side.',
    ],
    degenerate_limits: [
      'Tangent transition: as two disjoint circles approach tangency at T, both limiting points L1 and L2 slide along the line of centers and coalesce at T. Inverting at T turns the tangent pencil into parallel lines.',
      'Concentric limit: when two base circles are already concentric at O, one limiting point sits at O and the other escapes to infinity, while the radical axis lies at infinity.',
    ],
    olympiad_use: [
      'Limiting points unlock Steiner porism proofs, Arbelos problems, and any configuration with two disjoint circles accompanied by a third circle orthogonal to both.',
      'Any circle orthogonal to two given disjoint circles automatically passes through both limiting points L1 and L2 — providing an immediate hidden fixed point for angle chasing or concurrence.',
    ],
    problem_archetypes: [
      'Given two disjoint circles omega1, omega2, prove that all circles orthogonal to both pass through two fixed points (L1 and L2).',
      'Prove an invariant ratio, tangency, or angle condition involving a chain of circles trapped between two nested non-concentric circles by inverting at a limiting point.',
    ],
  },
  circle_inversion_apollonius: {
    key_invariants: [
      'Defining distance rule: inversion centered at O with power k^2 maps each point P != O to P\' on ray OP such that OP * OP\' = k^2. It is an involution: applying it twice returns P to itself.',
      'Generalized circle mapping: lines through O map to themselves; lines not through O map to circles passing through O (with diameter perpendicular to the line); circles through O map to lines not through O; circles not through O map to circles not through O (with center NOT equal to the inverse of the original center).',
      'Conformal angle preservation: if two smooth curves meet at P at angle theta, their inversive images meet at P\' at the same angle magnitude theta with reversed orientation. In particular, tangency and orthogonality are preserved.',
      'Apollonian circle characterization: for distinct points A, B and ratio k > 0 (k != 1), the locus {X : XA / XB = k} is a circle whose diameter joins the internal and external k-division points of AB. A and B are mutually inverse points in this circle.',
    ],
    proof_techniques: [
      'Choose the inversion center at a crowded tangency or intersection point so every circle passing through it straightens into a line, dramatically reducing the number of curved constraints.',
      'Use the exact inverse distance formula P\'Q\' = k^2 * PQ / (OP * OQ) (derived from triangle OPQ ~ triangle OQ\'P\') whenever transforming length equalities, Ptolemy-type sums, or ratios.',
      'Remember that circles orthogonal to the inversion circle omega are fixed setwise (though points inside and outside swap). Inverting across omega preserves every circle orthogonal to it.',
    ],
    common_pitfalls: [
      'The image of the center of a circle C (not through O) is NOT the center of C\'; instead, O, center(C), and center(C\') are collinear, and center(C\') is the inverse (with respect to O) of the inverse of O with respect to C.',
      'Forgetting that inversion reverses signed/directed angles leads to orientation sign errors when chaining angle chases between the original and inverted diagrams.',
      'When k = 1, the Apollonian locus {X : XA / XB = 1} degenerates to the perpendicular bisector of AB rather than a finite circle.',
    ],
    degenerate_limits: [
      'Ratio k -> 1: the Apollonian circle expands to infinite radius and becomes the perpendicular bisector of segment AB.',
      'Ratio k -> 0 or k -> infinity: the Apollonian circle shrinks to the point-circle A or B respectively.',
      'Distance from O to a circle C -> 0: C approaches passing through O, so its inverse image expands in radius and flattens into a straight line.',
    ],
    olympiad_use: [
      'The cornerstone transformation of Olympiad circle geometry: turns tangent-circle problems into parallel lines, cyclic quadrilaterals into collinear points, and radical axes into orthogonal lines.',
      'Composition of inversion centered at A with radius sqrt(AB * AC) and reflection across the angle bisector AI (often called sqrt(bc)-inversion) swaps B with C and sends the circumcircle (ABC) to line BC.',
    ],
    problem_archetypes: [
      'Prove a moving circle passes through a fixed point or stays tangent to a fixed line/circle by inverting at a shared contact point.',
      'Establish length inequalities or Ptolemy-style identities using P\'Q\' = k^2 * PQ / (OP * OQ).',
      'Locate points whose distances to two fixed points maintain a fixed ratio k, and intersect that Apollonian circle with another locus.',
    ],
  },
  circle_steiner_porism: {
    key_invariants: [
      'All-or-nothing porism property: given two nested circles C_in and C_out, whether a closed chain of n mutually tangent circles fits between them depends solely on the inversive invariant separating C_in and C_out (not on where the first circle is placed).',
      'Concentric closure criterion: after inverting at a limiting point so C_in and C_out become concentric with radii r and R, a single-turn closed chain of n circles exists iff (R - r) / (R + r) = sin(pi / n), equivalently R / r = (1 + sin(pi / n)) / (1 - sin(pi / n)).',
      'Tangency circle locus: in the concentric gauge, all contact points between consecutive chain circles lie on a single concentric circle of radius sqrt(R * r). Inverting back shows that all contact points in the original non-concentric chain lie on a single coaxal circle.',
    ],
    proof_techniques: [
      'Compute a limiting point of the non-intersecting pair (C_in, C_out) and invert centered there to transform both circles into concentric circles. Because inversion preserves tangency and circle count, closure in the original figure is equivalent to closure in the symmetric annulus.',
      'In the concentric annulus, each chain circle has radius rho = (R - r) / 2 and its center lies at distance (R + r) / 2 from the shared center. Right-triangle trigonometry on adjacent centers gives sin(pi / n) = rho / ((R + r) / 2) = (R - r) / (R + r).',
    ],
    common_pitfalls: [
      'Assuming a chain of n circles closes after exactly one loop: for a general winding number m (coprime to n), the closure criterion becomes (R - r) / (R + r) = sin(m * pi / n).',
      'Attempting to apply the concentric formula directly to two intersecting circles or two circles tangent to each other (in the tangent case, inversion yields two parallel lines and an infinite chain of congruent circles instead of a closed finite loop).',
    ],
    degenerate_limits: [
      'Inner circle tangent to outer circle: inverting at the tangency point sends C_in and C_out to two parallel lines enclosing an infinite periodic chain of identical circles (the Pappus chain).',
      'Chain count n -> infinity: R / r -> 1, so the annulus narrows to an infinitesimally thin ring filled by tiny circles.',
    ],
    olympiad_use: [
      'Demonstrates the power of changing coordinates/gauge via inversion: a complicated asymmetric tangency recurrence becomes trivial rotational symmetry.',
      'The Pappus chain limit gives clean formulas for heights of the n-th tangent circle above the baseline (h_n = n * d_n, where d_n is the diameter of the n-th circle).',
    ],
    problem_archetypes: [
      'Show that the tangency points between consecutive circles in a Steiner chain are concyclic or collinear with a limiting point.',
      'Compute the radius or position of the n-th circle in a Pappus chain between a semicircle and two smaller tangent semicircles.',
    ],
  },
  circle_pole_polar_brocard: {
    key_invariants: [
      'La Hire reciprocity: if point Q lies on the polar line of point P with respect to circle omega, then P automatically lies on the polar line of Q. Analytically, both conditions express the exact same symmetric dot-product equation (P - O) · (Q - O) = r^2.',
      'Self-polar diagonal triangle (Brocard): for any cyclic quadrilateral ABCD inscribed in omega, let P = AB cap CD, Q = AD cap BC, and R = AC cap BD. Then the polar of P is QR, the polar of Q is PR, and the polar of R is PQ.',
      'Orthocenter consequence: because the polar of any point P with respect to a circle centered at O is perpendicular to OP, Brocard immediately gives OP perp QR, OQ perp PR, and OR perp PQ — meaning O is the orthocenter of triangle PQR.',
    ],
    proof_techniques: [
      'Prove Brocard by verifying harmonic division along two secants through P: by the harmonic property of the complete quadrilateral ABCD, lines PQ and PR are harmonically separated by sides AB and CD (and by AD and BC), so any secant through P meeting omega at X, Y and QR at Z forms a harmonic bundle (P, Z; X, Y) = -1, identifying QR as the polar of P.',
      'Because pole-polar incidence maps concurrent lines to collinear points and vice versa, always translate a desired perpendicularity (like OP perp line) into proving P is the pole of that line.',
    ],
    common_pitfalls: [
      'Brocard requires ABCD to be cyclic in omega so that its four vertices actually lie on the conic. For an arbitrary non-cyclic quadrilateral, the diagonal triangle is NOT self-polar with respect to any single circle (though it is self-polar with respect to any conic through A, B, C, D).',
      'If P happens to lie on the circle omega, its polar is the tangent at P; if P is the center O, its polar is the line at infinity and OP is undefined.',
    ],
    degenerate_limits: [
      'Let two adjacent vertices of ABCD merge (say A -> B and C -> D): chords AB and CD become tangents at B and D meeting at P, while AD and BC both become chord BD. Thus BD is the polar of P, recovering the chord-of-contact definition.',
      'When opposite sides AB and CD are parallel, P lies at infinity, so the polar QR passes through the center O and is perpendicular to AB and CD.',
    ],
    olympiad_use: [
      'Brocard is one of the highest-yield lemmas in INMO/IMO geometry: whenever you have a cyclic quadrilateral and its diagonal intersections P, Q, R, you get three perpendicularities (OP perp QR, OQ perp PR, OR perp PQ) and a free orthocenter O of triangle PQR instantly.',
      'Often combined with tangents at A, B, C, D: the intersection of tangents at A and C lies on QR, giving quick collinearity proofs.',
    ],
    problem_archetypes: [
      'Prove that the line joining the circumcenter O to a diagonal intersection P is perpendicular to the line joining the other two diagonal intersections Q, R.',
      'Show that the tangents at opposite vertices of a cyclic quad intersect on the polar line of an internal intersection point.',
    ],
  },
  circle_pascal_brianchon: {
    key_invariants: [
      'Pascal hexagon collinearity: for any six points A, B, C, D, E, F on a circle (in any cyclic ordering, not necessarily convex), the three intersections X = AB cap DE, Y = BC cap EF, and Z = CD cap FA are always collinear on the Pascal line.',
      'Brianchon dual concurrency: for any six lines tangent to a circle forming a circumscribed hexagon ABCDEF, the three main diagonals AD, BE, and CF always concur at a single Brianchon point.',
      'Projective invariance: both theorems depend only on incidence and remain true for any non-degenerate conic because a projective transformation maps any conic to a circle while preserving lines, intersections, and tangency.',
    ],
    proof_techniques: [
      'Elementary proof of Pascal on a circle: draw the auxiliary circle through three vertices (or apply Menelaus to the triangle formed by extended sides AB, CD, EF using the three pairs of secants and Power of a Point to cancel all segment products identically to -1).',
      'To use degenerate Pascal on 5 or 4 points, replace a repeated vertex pair (like AA) with the tangent line at A. For example, Pascal on AABBCD states that (tangent at A) cap (BC), (AB cap CD), and (tangent at B) cap (DA) are collinear.',
      'Derive Brianchon directly from Pascal by taking the polar dual with respect to the circle: the six vertices become six tangents, opposite side intersections become main diagonals, and collinearity dualizes to concurrency.',
    ],
    common_pitfalls: [
      'Pair the sides strictly in cyclic order 1-2 with 4-5, 2-3 with 5-6, and 3-4 with 6-1. Picking the wrong permutation of vertices produces different intersections that are not paired properly (6 distinct points generate 60 different Pascal lines, one for each distinct hexagon order!).',
      'Remember that parallel opposite sides meet at a point on the line at infinity. If two of the three intersections are at infinity, the Pascal line is the line at infinity (forcing the third pair to be parallel too).',
    ],
    degenerate_limits: [
      'Five-point Pascal (one tangent): letting E -> D gives tangent at D intersecting AB, paired with BC cap DF and CD cap FA.',
      'Four-point Pascal (two tangents, e.g., AABBCD): aligns the intersections of the tangent at A with BC, the tangent at B with DA, and the chords AB and CD — yielding a direct proof of Brocard\'s theorem.',
      'Three-point Pascal (AABBCC): for any triangle ABC inscribed in a circle, the tangent at A meets BC, the tangent at B meets CA, and the tangent at C meets AB at three collinear points (the Lemoine axis!).',
    ],
    olympiad_use: [
      'Pascal is the ultimate collinearity weapon on circles whenever six points (or 3–5 points with tangents) appear on a single circumcircle. Choosing the right vertex ordering is the whole art.',
      'Brianchon instantly handles concurrency of three diagonals in any configuration with an incircle or excircle touching multiple lines.',
    ],
    problem_archetypes: [
      'Prove three intersections of chords and tangents in a cyclic configuration are collinear by naming a 6-letter cycle (possibly repeating vertices for tangents).',
      'Prove three lines through opposite intersections of a tangential quadrilateral/pentagon/hexagon concur using Brianchon (including degenerate cases like the Gergonne point of a triangle!).',
    ],
  },
  circle_simson_steiner: {
    key_invariants: [
      'Collinearity of pedal feet (Simson line): for a point P on circumcircle (ABC), the feet D, E, F of perpendiculars from P to sidelines BC, CA, AB are collinear iff P lies on (ABC).',
      'Steiner line homothety: reflecting P across BC, CA, AB produces points D\', E\', F\' lying on the Steiner line, which is the exact image of the Simson line under the homothety centered at P with scale factor 2.',
      'Orthocenter incidence: the Steiner line always passes through the orthocenter H of triangle ABC. Consequently, the Simson line bisects the segment PH, meaning the midpoint of PH lies simultaneously on the Simson line and on the nine-point circle.',
      'Angle rotation law: if P moves along the circumcircle by central angle 2*theta (inscribed angle theta), its Simson line rotates in the opposite direction by angle theta. In particular, Simson lines of diametrically opposite points P and Q are perpendicular and intersect on the nine-point circle.',
    ],
    proof_techniques: [
      'Prove collinearity via cyclic quadrilaterals: BDPE, CEPF, and AFPD are all cyclic (right angles). Angle chase angle BDF and angle CDE using directed angles modulo pi to show angle BDF = angle CDE iff A, B, C, P are concyclic.',
      'Prove the Steiner line passes through H by reflecting H across side BC (which lands on circumcircle (ABC) at H_A) and showing by cyclic reflection that D\', H, and the other reflections align along the homothety image of the Simson line.',
    ],
    common_pitfalls: [
      'The Simson line exists as a straight line ONLY when P lies on the circumcircle (ABC). For any point P not on (ABC), DEF is a non-degenerate pedal triangle whose area is proportional to |OP^2 - R^2|.',
      'Do not confuse the rotation direction of the Simson line: as P moves counterclockwise along (ABC), its Simson line rotates clockwise at half the angular speed (directed angle between Simson(P) and Simson(Q) equals -1/2 arc PQ).',
    ],
    degenerate_limits: [
      'When P coincides with vertex A, the feet on AB and AC both equal A, and the foot on BC is the altitude foot H_a, so the Simson line of A is simply the altitude AH_a (and the Steiner line through H and the reflection of A across BC is that same altitude line).',
      'When P is diametrically opposite A on (ABC), its Simson line is simply the sideline BC itself.',
    ],
    olympiad_use: [
      'Connects circumcircle points, right angles, orthocenter H, and the nine-point circle in a single lemma. Knowing that Simson(P) bisects PH immediately proves midpoints lie on the nine-point circle.',
      'Used to prove the parabola focus theorem (Lambert): the feet of perpendiculars from the focus of a parabola to three tangents lie on the vertex tangent — so the focus lies on the circumcircle of any tangent triangle!',
    ],
    problem_archetypes: [
      'Prove three feet of perpendiculars from a circumcircle point are collinear, or conversely prove four points are concyclic because three pedal feet align.',
      'Find the locus of midpoints of segments connecting H to a moving point on the circumcircle (the nine-point circle).',
      'Show that two lines derived from opposite points on the circumcircle are perpendicular and meet on the nine-point circle.',
    ],
  },
  circle_butterfly_miquel: {
    key_invariants: [
      'Butterfly symmetry: let M be the midpoint of chord PQ of a circle omega. For any two chords AB and CD passing through M, the connecting chords AD and BC intersect PQ at X and Y satisfying MX = MY.',
      'Miquel concurrence: given four lines in general position forming a complete quadrilateral with vertices A, B, C, D and opposite side intersections E = AB cap CD, F = AD cap BC, the four circumcircles (EAD), (EBC), (FAB), (FCD) all share a unique point M (the Miquel point).',
      'Spiral similarity pairing: the Miquel point M is the unique center of spiral similarity mapping segment AB -> DC (and simultaneously mapping AD -> BC).',
    ],
    proof_techniques: [
      'Cleanest projective proof of the Butterfly Theorem: apply Desargues Involution Theorem (DIT) to the cyclic quadrilateral ABCD along transversal PQ. The pencil of conics through A, B, C, D cuts PQ in pairs of an involution: (X, Y) from AD, BC; (P, Q) from the circle itself; and (M, M) from AB, CD meeting at M. Since M is a fixed point of the involution and P, Q are equidistant from M, the other fixed point must be at infinity, forcing M to be the midpoint of XY!',
      'Synthetic alternative for Butterfly: drop perpendiculars from the circle center O to AD and BC, or reflect A across M to create congruent triangles and cyclic quads via angle chasing.',
      'Haruki\'s lemma alternative: express the product of chord segments symmetrically via the midpoint M (using the relation connecting MX, MY, and the distances from M to A, B, C, D). Better yet, the pure Desargues Involution proof generalizes the Butterfly Theorem immediately to any non-degenerate conic section.',
    ],
    common_pitfalls: [
      'In the Butterfly Theorem, M MUST be the exact midpoint of chord PQ. If M is off-center, X and Y are NOT equidistant from M (though they still belong to the same involution on PQ with M as a fixed point and P, Q as a pair!).',
      'In a complete quadrilateral, make sure to pair the correct triangles for the Miquel point: each circumcircle contains one of E or F together with two vertices lying on adjacent sides.',
    ],
    degenerate_limits: [
      'When chord PQ is a diameter of the circle, M equals the center O, and symmetry across O makes MX = MY immediate by central reflection.',
      'As the two chords AB and CD coalesce, X and Y approach the intersections of tangents at A and B with PQ.',
    ],
    olympiad_use: [
      'The Butterfly Theorem is a classic Olympiad midpoint lemma (and its projective proof generalizes directly to arbitrary conics: any chord PQ bisected at M satisfies MX = MY!).',
      'The Miquel point connects four circles into one pivot center, making it indispensable on IMO Shortlist and national Olympiad geometry problems.',
    ],
    problem_archetypes: [
      'Prove two segments on a bisected chord are equal using Butterfly (or its generalization where a tangent chord or conic replaces the circle).',
      'Prove a point lies on multiple circumcircles by identifying it as the Miquel point of four given lines.',
    ],
  },
  circle_spiral_similarity_miquel: {
    key_invariants: [
      'Unique spiral center: for any two non-parallel directed segments AB and DC in the plane (with A != D, B != C), there exists a unique spiral similarity centered at a point M mapping A -> D and B -> C. Geometrically, M is the second intersection of circles (PAD) and (PBC) where P = AB cap DC.',
      'Dual pairing theorem: if a spiral similarity centered at M sends A -> D and B -> C, then a second spiral similarity centered at the exact same point M sends A -> B and D -> C (because triangles MAB and MDC are directly similar!).',
      'Cyclic specialization: when quadrilateral ABCD is cyclic, the Miquel point M lies on the line EF joining the two opposite side intersections E = AB cap CD and F = AD cap BC, and OM is perpendicular to EF by Brocard\'s theorem.',
    ],
    proof_techniques: [
      'Identify two pairs of directly similar triangles sharing a vertex: triangle MAB ~ triangle MDC implies MA/MD = MB/MC and directed angle AMD = angle BMC, immediately giving a second pair triangle MAD ~ triangle MBC.',
      'To locate the Miquel point M of a cyclic quadrilateral ABCD quickly, let E = AB cap CD, F = AD cap BC, and R = AC cap BD. Drop the perpendicular from the circumcenter O to line EF: its foot is precisely M, and by Brocard\'s theorem line OM passes directly through R (so O, M, R are collinear and angle OME = 90°).',
    ],
    common_pitfalls: [
      'Always verify orientation (clockwise vs. counterclockwise) before claiming a spiral similarity: a similarity that reverses orientation is a glide reflection or reflection-dilation, NOT a spiral similarity.',
      'When AB || DC, the spiral similarity reduces to a pure homothety centered at AD cap BC (or a pure translation if AD || BC as well).',
    ],
    degenerate_limits: [
      'Parallel opposite sides AB || DC: the circle intersection M degenerates to the homothety center AD cap BC (or infinity if ABCD is a parallelogram).',
      'When ABCD is cyclic, M lies precisely on line EF, and angle EMF is NOT necessarily 90°, whereas angle OME = 90° (with O the circumcenter of ABCD).',
    ],
    olympiad_use: [
      'Probably the single most effective technique for proving direct triangle similarities between seemingly unrelated segments in Olympiad geometry.',
      'The cyclic-quad Miquel point lemma (M lies on EF, OM perp EF, M lies on (OAC) etc.) appears repeatedly in IMO P3/P4 and ISL G4–G7.',
    ],
    problem_archetypes: [
      'Two circles intersect at P and Q; lines through P cut the circles at A, B and C, D — prove triangle QAC ~ triangle QBD (spiral similarity centered at Q).',
      'Cyclic quadrilateral ABCD with E = AB cap CD, F = AD cap BC: prove properties of the foot M of O on EF (which is the Miquel point!).',
    ],
  },
  circle_monge_dalembert: {
    key_invariants: [
      'Ratio formula for centers of similitude: for two circles (O1, r1) and (O2, r2) with r1 != r2, the external center of similitude S_ext divides segment O1O2 externally in the ratio r1 : r2 (so S_ext = (r1*O2 - r2*O1)/(r1 - r2)), and the internal center S_int divides O1O2 internally in ratio r1 : r2.',
      'Four axes of similitude: for three circles of pairwise distinct radii, the three external centers S12+, S23+, S31+ are collinear, and each external center is collinear with the two internal centers of the other pairs (e.g., S12+, S23-, S31- are collinear).',
      'Menelaus product rule: signing the ratios k_ij = +/- r_i / r_j, the triple product satisfies k12 * k23 * k31 = +1 for (+, +, +) and (+, -, -), immediately triggering the converse of Menelaus on triangle O1O2O3.',
    ],
    proof_techniques: [
      'Pure Menelaus proof: apply the converse of Menelaus to triangle O1O2O3 with the signed ratios O1S12/S12O2 = -r1/r2 (external) or +r1/r2 (internal). Multiplying the three ratios gives (-r1/r2)(-r2/r3)(-r3/r1) = -1, proving collinearity in two lines.',
      'Beautiful 3D cone proof (Monge): replace each circle in the plane by a sphere of the same radius resting on (or centered in) the plane. The tangent plane to all three spheres meets the base plane in a line containing all three external centers of similitude (vertices of the pairwise tangent cones!).',
    ],
    common_pitfalls: [
      'Checking equal radii: if r1 = r2, the external center S12+ lies at infinity in the direction of O1O2. The theorem still holds projectively: the line joining the other two external centers S23+ and S31+ must be parallel to O1O2.',
      'Be careful which combination of internal and external centers is collinear: three internal centers (S12-, S23-, S31-) are NEVER collinear in general — they satisfy Ceva (+1) instead of Menelaus (-1), so lines O1S23-, O2S31-, O3S12- concur!',
    ],
    degenerate_limits: [
      'All three radii equal: all three external centers lie on the line at infinity (which is indeed a single projective line!).',
      'One circle shrinks to a point-circle (r3 = 0): both S23+ and S31+ equal O3, so the axis simply passes through O3 and S12+.',
    ],
    olympiad_use: [
      'Quickly proves collinearity of tangency/homothety centers whenever three circles interact via common tangents or pairwise tangent circles (e.g., incircle + circumcircle + mixtilinear/excircle triples).',
      'Explains why the exsimilicenter of the incircle and circumcircle of triangle ABC (the Feuerbach-related homothety point) aligns with other canonical centers.',
    ],
    problem_archetypes: [
      'Given three circles and their common external tangents, prove the three intersection points of the tangent pairs are collinear.',
      'Use Monge to show two circles tangent to a third circle have their contact-chord passing through the external center of similitude (via composition of homotheties!).',
    ],
  },
  circle_casey_ptolemy: {
    key_invariants: [
      'Signed tangent-length Ptolemy identity: if four circles gamma1, gamma2, gamma3, gamma4 are all tangent to a common circle Omega (in that cyclic order), then t12 * t34 + t23 * t41 = t13 * t24, where t_ij is the external common tangent length when gamma_i and gamma_j touch Omega on the same side (both internal or both external), and the internal common tangent length when they touch Omega on opposite sides.',
      'Classical Ptolemy reduction: setting all four radii r1 = r2 = r3 = r4 = 0 turns every tangent length t_ij into the Euclidean distance between the points, recovering AB * CD + BC * DA = AC * BD on a cyclic quadrilateral.',
      'Common tangent formula: for two circles of centers O_i, O_j and radii r_i, r_j, the squared external tangent length is d_ij^2 - (r_i - r_j)^2 and the squared internal tangent length is d_ij^2 - (r_i + r_j)^2.',
    ],
    proof_techniques: [
      'Proof via inversion: pick a point on Omega (or at the tangency point of one circle) and invert to turn Omega into a straight line, or compute each t_ij directly using the law of cosines in triangle O O_i O_j combined with the tangency condition OO_i = R +/- r_i: t_ij = 2 * sqrt( (R +/- r_i)(R +/- r_j) ) / (2R) * T_iT_j, reducing the entire equation directly to Ptolemy on the four tangency points T1, T2, T3, T4 on Omega!',
      'Using that exact proportionality t_ij = sqrt((1 +/- r_i/R)(1 +/- r_j/R)) * T_iT_j makes the algebraic cancellation effortless — every square-root factor matches symmetrically in all three terms of Casey.',
    ],
    common_pitfalls: [
      'Using the external tangent length for a mixed pair (one internally tangent and one externally tangent to Omega) breaks the proportionality factor and ruins the identity.',
      'The converse of Casey requires checking that the four circles do not violate orientation or collinearity (a degenerate arrangement of circles tangent to a line can satisfy the equality without sharing a finite circle).',
    ],
    degenerate_limits: [
      'All four radii -> 0 yields classical Ptolemy on a cyclic quadrilateral ABCD.',
      'Sending Omega to a line (R -> infinity) gives Casey for four circles tangent to a common straight line: t_ij simply matches the contact-point distance along the line when radii cancel.',
    ],
    olympiad_use: [
      'Delivers a famous 3-line proof of Feuerbach\'s theorem: treat the three side midpoints M_a, M_b, M_c as zero-radius point-circles on the nine-point circle, and take the incircle I as the fourth circle (tangent to sides BC, CA, AB at distances |s-b - a/2| = |b-c|/2, etc.). Checking Casey yields |b-c|/2 * a + |c-a|/2 * b = |a-b|/2 * c (assuming a <= b <= c), which is identically true!',
      'Crushes Sangaku-style and IMO Shortlist tangency-chain calculations where pure angle chasing stalls.',
    ],
    problem_archetypes: [
      'Prove four circles (some possibly zero-radius points!) are all tangent to a fifth circle by evaluating the three products of common tangent lengths.',
      'Prove a given circle is tangent to the circumcircle or nine-point circle of a triangle using zero-radius vertex/midpoint circles.',
    ],
  },
  circle_feuerbach_inversion: {
    key_invariants: [
      'Nine-point circle definition: passes through all 9 canonical points — the 3 side midpoints (M_a, M_b, M_c), the 3 altitude feet (H_a, H_b, H_c), and the 3 midpoints of segments AH, BH, CH. Its center N is the midpoint of OH and its radius is R / 2.',
      'Feuerbach tangency: the nine-point circle is internally tangent to the incircle (radius r) at the Feuerbach point Fe, and externally tangent to all three excircles (radii r_a, r_b, r_c).',
      'Distance formula: the center distance satisfies NI = |R/2 - r| (internal tangency) and NI_a = R/2 + r_a (external tangency).',
    ],
    proof_techniques: [
      'Classic inversion proof: invert centered at the side midpoint M_a (radius = half the distance from M_a to the tangency points of incircle and A-excircle on BC, i.e., |b - c| / 2). Because M_a lies on the nine-point circle, inversion maps the nine-point circle to a straight line. Meanwhile, both the incircle and A-excircle are orthogonal to the inversion circle, so they are fixed! Checking slopes shows the image line is parallel to the fourth common tangent of the incircle and A-excircle, proving simultaneous tangency!',
      'Alternative one-paragraph proof via Casey\'s theorem applied to point-circles M_a, M_b, M_c and the incircle (using tangent lengths |b-c|/2, |c-a|/2, |a-b|/2).',
    ],
    common_pitfalls: [
      'Remember that the nine-point circle touches the incircle INTERNALLY (NI = R/2 - r, since r <= R/2 by Euler\'s inequality R >= 2r) and touches the three excircles EXTERNALLY (NI_a = R/2 + r_a).',
      'In an equilateral triangle, the incircle and nine-point circle coincide identically (r = R/2, so N = I and Fe is undefined).',
    ],
    degenerate_limits: [
      'Equilateral triangle: R = 2r, so NI = 0 and the nine-point circle equals the incircle itself.',
      'Isosceles triangle (AB = AC): the Feuerbach point Fe coincides with the altitude foot/midpoint M_a = H_a and the incircle touchpoint D.',
    ],
    olympiad_use: [
      'The Feuerbach point Fe sits on the intersection of several high-value lines (e.g., it is the anti-Steiner/isogonal partner of key lines, and lies on the Feuerbach rectangular hyperbola through A, B, C, H, I).',
      'Euler\'s inequality R >= 2r drops out immediately as a one-line corollary of NI = R/2 - r >= 0!',
    ],
    problem_archetypes: [
      'Proving properties of the Feuerbach point Fe via the inversion centered at M_a with radius |b - c| / 2.',
      'Using the nine-point circle radius R/2 and center midpoint(O, H) to locate tangencies involving the incircle or excircles.',
    ],
  },
  circle_mixtilinear_incircle: {
    key_invariants: [
      'Incenter midpoint lemma (Sawayama-Thebault): the A-mixtilinear incircle omega_A touches AB at U, AC at V, and circumcircle (ABC) internally at T. The chord of contact UV ALWAYS passes through the incenter I, and I is the exact midpoint of UV.',
      'Isogonal rays: lines AI and AT are isogonal conjugates with respect to angle BAC (so angle BAT = angle CAI).',
      'Exact radius formula: r_A = r / cos^2(A / 2), where r is the inradius of triangle ABC. Consequently, r_A * cos^2(A/2) = r.',
      'Homothety to arc midpoints: the positive homothety centered at T mapping omega_A onto circumcircle (ABC) sends U and V to the midpoints M_C and M_B of arcs AB and AC (not containing C and B respectively).',
    ],
    proof_techniques: [
      'Proof of I = mid(UV): apply the homothety at T sending omega_A -> (ABC). The tangents to (ABC) at the images of U and V are parallel to AB and AC, so those images are the arc midpoints M_C and M_B! Thus TU passes through M_C and TV passes through M_B. Applying Pascal\'s theorem to the cyclic hexagon B M_B T M_C C A (or the homothety + angle chasing) immediately shows U, I, V are collinear, and symmetry about AI gives IU = IV.',
      'Use sqrt(bc)-inversion (inversion centered at A with radius sqrt(bc) followed by reflection across AI): it swaps B <-> C, sends circumcircle (ABC) to line BC, and maps the A-mixtilinear incircle omega_A directly to the A-excircle (tangent to AB, AC, and BC)! That instantly proves angle BAT = angle CAI.',
    ],
    common_pitfalls: [
      'Do not confuse the tangency point T on (ABC) with the midpoint M_A of arc BC: T lies on arc BC not containing A, and AT is isogonal to AD_A in angle BAC, where D_A is the A-excircle touchpoint on side BC.',
      'The tangency points U, V do NOT coincide with the incircle touchpoints E, F on AB, AC: they satisfy AU = AV = (s - a) / cos^2(A / 2) = r_A * cot(A / 2), which is strictly larger than s - a.',
    ],
    degenerate_limits: [
      'In an isosceles triangle with AB = AC, line AI passes through the midpoint of arc BC, so T = M_A and segment UV is strictly parallel to BC.',
      'As angle A -> pi (flat triangle), cos(A/2) -> 0 and the mixtilinear circle expands infinitely.',
    ],
    olympiad_use: [
      'One of the single most popular IMO / ISL / USAMO configurations of the past two decades. The trio of lemmas — (1) I = mid(UV), (2) AT isogonal to AD_A, (3) sqrt(bc)-inversion maps omega_A to the A-excircle — solves dozens of hard G5–G7 problems.',
      'Under sqrt(bc)-inversion, the A-excircle contact point D_A on BC maps to T_A on (ABC), so AT_A is the reflection of AD_A across AI. Because AD_A, BD_B, CD_C concur at the Nagel point, their isogonal conjugates AT_A, BT_B, CT_C concur at the isogonal conjugate of the Nagel point — namely X_55, the internal center of similitude (insimilicenter) of the incircle and circumcircle.',
    ],
    problem_archetypes: [
      'Show that the chord of contact UV passes through I, or prove angles involving T, I, and the arc midpoints M_B, M_C.',
      'Prove concurrency or radical-axis properties of the three mixtilinear incircles using the sqrt(bc)-inversion mapping omega_A <-> A-excircle.',
    ],
  },
};
