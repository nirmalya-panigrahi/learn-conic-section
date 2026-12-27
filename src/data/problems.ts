import type { ConicSectionId } from '../types/conics';

export type ProblemStyle = 'Warm-up' | 'Classic' | 'Olympiad';

export interface PracticeProblem {
  id: string;
  conceptId: string;
  sectionId: ConicSectionId;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  style: ProblemStyle;
  statement: string;
  hints: [string, string, string];
  solution: string;
}

/**
 * Curated, mathematically verified practice problems with 3 graded progressive
 * hints and full step-by-step solutions across all five sections.
 */
export const PRACTICE_PROBLEMS: ReadonlyArray<PracticeProblem> = [
  {
    id: 'prob_radical_orthocenter',
    conceptId: 'circle_power_radical',
    sectionId: 'circles',
    title: 'Orthocenter as a Radical Center',
    difficulty: 2,
    style: 'Warm-up',
    statement:
      'In acute triangle ABC, let omega_a, omega_b, omega_c be the circles with diameters BC, CA, AB respectively. Prove that the three pairwise radical axes of these circles are the three altitudes of triangle ABC, and hence concur at the orthocenter H.',
    hints: [
      'Find two points that lie on BOTH omega_b (diameter CA) and omega_c (diameter AB).',
      'What angle does a diameter subtend at any point on its circle? Check the feet of the altitudes.',
      'Since A and the altitude foot H_a both lie on omega_b and omega_c, their common chord is the altitude AH_a. Now apply the radical center theorem.',
    ],
    solution:
      'Circle omega_b has diameter CA, so it passes through A and the altitude foot H_a (since angle AH_aC = 90°). Circle omega_c has diameter AB, so it also passes through A and H_a (angle AH_aB = 90°). Because two intersecting circles share their common chord as their radical axis, the radical axis of omega_b and omega_c is the altitude AH_a. Cyclically, the other two radical axes are BH_b and CH_c. Since the centers of omega_a, omega_b, omega_c are the non-collinear side midpoints, the radical center theorem forces AH_a, BH_b, CH_c to concur at a single point H (the orthocenter), which has equal power to all three circles: HA * HH_a = HB * HH_b = HC * HH_c.',
  },
  {
    id: 'prob_radical_midpoint_tangent',
    conceptId: 'circle_power_radical',
    sectionId: 'circles',
    title: 'Midpoint of a Common Tangent',
    difficulty: 2,
    style: 'Warm-up',
    statement:
      'Two disjoint circles omega1 and omega2 have a common external tangent touching omega1 at T1 and omega2 at T2. Let M be the midpoint of segment T1T2. Prove that M lies on the radical axis of omega1 and omega2, and deduce that the midpoints of all four common tangents are collinear.',
    hints: [
      'Express Pow(M, omega1) and Pow(M, omega2) in terms of the tangent segment lengths MT1 and MT2.',
      'Since M is the midpoint of T1T2, compare MT1^2 and MT2^2.',
      'The exact same argument applies to the other external tangent and both internal tangents — every midpoint has equal power to both circles.',
    ],
    solution:
      'Because MT1 is tangent to omega1 at T1, Pow(M, omega1) = MT1^2. Similarly, Pow(M, omega2) = MT2^2. Since M is the midpoint of T1T2, MT1 = MT2, so Pow(M, omega1) = Pow(M, omega2). Therefore M lies on the radical axis of omega1 and omega2. The exact same proof applies to the midpoint of every common external or internal tangent segment, so all four midpoints lie on one straight line (the radical axis).',
  },
  {
    id: 'prob_inversion_pappus_height',
    conceptId: 'circle_steiner_porism',
    sectionId: 'circles',
    title: 'Heights in a Pappus Chain',
    difficulty: 4,
    style: 'Olympiad',
    statement:
      'An Arbelos is formed by a semicircle omega0 with diameter AB and two inner semicircles omega1 (diameter AC) and omega2 (diameter CB). A chain of circles C_1, C_2, ..., C_n is inscribed so that C_1 touches omega0, omega1, omega2, and each C_k touches omega0, omega1, and C_{k-1}. Prove that the center of C_n lies at height h_n = n * d_n above line AB, where d_n is the diameter of C_n.',
    hints: [
      'Invert centered at the shared tangency point A of omega0 and omega1.',
      'Under inversion at A, omega0 and omega1 become two parallel lines perpendicular to AB. What do C_1, C_2, ..., C_n become?',
      'Choose the inversion radius k equal to the tangent length from A to C_n, so the inversion circle is orthogonal to C_n and fixes C_n. Then every C_k\' between the two parallel lines is congruent with diameter d_n.',
    ],
    solution:
      'Let k = AT be the tangent length from A to C_n (equivalently, k = √(Pow(A, C_n)), or √(AP · AQ) for any secant APQ cutting C_n). Invert centered at A with radius k. Because the inversion circle centered at A is orthogonal to C_n, it maps C_n onto itself (C_n\' = C_n). Since A lies on both omega0 and omega1, their images omega0\' and omega1\' are two parallel lines perpendicular to AB. Meanwhile, omega2 (diameter CB) does not pass through A and touches both omega0 and omega1, so its image omega2\' is a circle centered on AB and tangent to both parallel lines. Therefore the distance between omega0\' and omega1\' equals the diameter of omega2\', and the chain circles C_1\', C_2\', ..., C_n\' are all sandwiched between the same two parallel lines and touch sequentially. Hence every C_k\' (and omega2\') is congruent with diameter d_n, the diameter of C_n\' = C_n. Since the center of omega2\' lies on AB, the center of C_1\' sits at height d_n above AB, and by induction the center of C_n\' lies at height n · d_n above AB. Because C_n\' = C_n, the center of C_n lies at height n · d_n above AB.',
  },
  {
    id: 'prob_brocard_perp',
    conceptId: 'circle_pole_polar_brocard',
    sectionId: 'circles',
    title: 'Cyclic Quad Perpendicularity via Brocard',
    difficulty: 3,
    style: 'Classic',
    statement:
      'A cyclic quadrilateral ABCD is inscribed in a circle omega centered at O. Let P = AB cap CD, Q = AD cap BC, and R = AC cap BD. Prove that the circumcenter O of ABCD is the orthocenter of triangle PQR.',
    hints: [
      'Apply Brocard\'s theorem to find the polar lines of P, Q, and R with respect to omega.',
      'How is the polar line of a point X oriented relative to the line OX for a circle centered at O?',
      'Polar(P) = QR implies OP perp QR; repeat for Q and R to get all three altitudes of triangle PQR meeting at O.',
    ],
    solution:
      'By Brocard\'s theorem on the cyclic quadrilateral ABCD inscribed in omega, the diagonal triangle PQR is self-polar with respect to omega: the polar of P is QR, the polar of Q is PR, and the polar of R is PQ. For any circle centered at O, the polar of any point X != O is perpendicular to OX. Thus OP perp QR, OQ perp PR, and OR perp PQ. Therefore O lies on all three altitudes of triangle PQR, making O its orthocenter.',
  },
  {
    id: 'prob_pascal_lemoine',
    conceptId: 'circle_pascal_brianchon',
    sectionId: 'circles',
    title: 'Tangents Meet Opposite Sides (Lemoine Axis)',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Let triangle ABC be inscribed in a circle omega. The tangents to omega at A, B, and C meet the opposite sidelines BC, CA, and AB at X, Y, and Z respectively. Prove that X, Y, and Z are collinear.',
    hints: [
      'Apply a degenerate form of Pascal\'s theorem to omega using only the 3 points A, B, C.',
      'Represent each tangent as a repeated vertex pair: AA, BB, CC.',
      'Write the cyclic hexagon as A - A - B - B - C - C and pair opposite sides (1-2 with 4-5, 2-3 with 5-6, 3-4 with 6-1).',
    ],
    solution:
      'Apply degenerate Pascal\'s theorem to the cyclic hexagon AABBCC on omega. The three pairs of opposite sides are: (1-2) tangent at A paired with (4-5) side BC, meeting at X; (2-3) side AB paired with (5-6) tangent at C, meeting at Z; and (3-4) tangent at B paired with (6-1) side CA, meeting at Y. By Pascal\'s theorem, X, Y, and Z are collinear (on the Lemoine axis of triangle ABC).',
  },
  {
    id: 'prob_simson_bisects_ph',
    conceptId: 'circle_simson_steiner',
    sectionId: 'circles',
    title: 'Midpoint of PH on the Nine-Point Circle',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Let P be a point on the circumcircle (ABC) of triangle ABC with orthocenter H. Prove that the midpoint M of segment PH lies on both the Simson line of P and the nine-point circle of triangle ABC.',
    hints: [
      'Recall the homothety connecting the circumcircle (ABC) to the nine-point circle centered at H.',
      'Under the homothety (H, 1/2), where does every point P on (ABC) go?',
      'Combine this with the Steiner line theorem: the homothety (P, 1/2) sends the Steiner line (which contains H) onto the Simson line of P.',
    ],
    solution:
      'First, the nine-point circle is the image of circumcircle (ABC) under the homothety centered at H with scale factor 1/2 (since it passes through the midpoints of AH, BH, CH and has center mid(O, H) and radius R/2). Since P lies on (ABC), the midpoint M of PH lies on the nine-point circle. Second, the Steiner line of P (through the reflections of P across BC, CA, AB) passes through H and is the image of the Simson line of P under the homothety centered at P with scale factor 2. Applying the inverse homothety (P, 1/2) sends H straight to M = mid(PH), proving M also lies on the Simson line of P.',
  },
  {
    id: 'prob_casey_feuerbach',
    conceptId: 'circle_casey_ptolemy',
    sectionId: 'circles',
    title: 'Feuerbach\'s Theorem in Three Lines',
    difficulty: 5,
    style: 'Olympiad',
    statement:
      'Assume without loss of generality that the side lengths of triangle ABC satisfy a <= b <= c. Let M_a, M_b, M_c be the midpoints of BC, CA, AB, and let omega be the incircle. Using Casey\'s theorem, prove that the nine-point circle (M_a M_b M_c) is tangent to the incircle omega.',
    hints: [
      'Treat M_a, M_b, M_c as zero-radius point-circles lying on the nine-point circle, and omega as the fourth circle.',
      'Compute the tangent length from each side midpoint to the incircle using semiperimeter s = (a+b+c)/2.',
      'On side BC, the incircle touches at distance s - b from B and s - c from C, so the distance from midpoint M_a to the touchpoint is |a/2 - (s - b)| = |b - c| / 2. Substitute into Casey\'s identity.',
    ],
    solution:
      'Apply the converse of Casey\'s theorem to the three zero-radius point-circles M_a, M_b, M_c and the incircle omega (in cyclic order M_a, M_b, M_c, omega). The pairwise distances between the midpoints are M_aM_b = c/2, M_bM_c = a/2, and M_cM_a = b/2. On side BC, the incircle touchpoint D lies at distance s - b from B and s - c from C, while midpoint M_a lies at distance a/2 from both B and C. Hence the tangent length from M_a to omega is t(M_a, omega) = |a/2 - (s - b)| = |b - c| / 2 = (c - b) / 2. Similarly, t(M_b, omega) = (c - a) / 2 and t(M_c, omega) = (b - a) / 2. Checking the three Casey products: (c/2) · (b - a)/2 + (a/2) · (c - b)/2 = (bc - ac + ac - ab)/4 = b(c - a)/4 = (b/2) · (c - a)/2. By the converse of Casey\'s theorem, omega is tangent to the circumcircle of M_a M_b M_c, which is the nine-point circle.',
  },
  {
    id: 'prob_mixtilinear_concur',
    conceptId: 'circle_mixtilinear_incircle',
    sectionId: 'circles',
    title: 'Concurrency of Mixtilinear Cevians (X_56)',
    difficulty: 5,
    style: 'Olympiad',
    statement:
      'Let the A-, B-, and C-mixtilinear incircles of triangle ABC touch the circumcircle (ABC) internally at T_A, T_B, and T_C respectively. Prove that lines AT_A, BT_B, and CT_C concur at a single point.',
    hints: [
      'Apply sqrt(bc)-inversion centered at A (inversion at A with radius sqrt(AB · AC) followed by reflection across angle bisector AI).',
      'What circle does the A-mixtilinear incircle map to, and where does T_A go?',
      'Since T_A maps to the A-excircle contact point D_A on BC, line AT_A is isogonal to AD_A. Apply isogonal conjugates to the Nagel point.',
    ],
    solution:
      'Consider sqrt(bc)-inversion centered at A (inversion with radius sqrt(bc) followed by reflection across AI). This map fixes lines AB and AC, swaps B <-> C, sends circumcircle (ABC) to line BC, and maps the A-mixtilinear incircle omega_A (tangent to AB, AC, and (ABC)) to the A-excircle (tangent to AB, AC, and BC). Therefore the tangency point T_A on (ABC) maps to the A-excircle contact point D_A on BC. Because the reflection swaps rays across AI, lines AT_A and AD_A are isogonal conjugates in angle BAC. Cyclically, AT_A, BT_B, CT_C are the isogonal conjugates of the Nagel cevians AD_A, BD_B, CD_C. Since AD_A, BD_B, CD_C concur at the Nagel point X_8, their isogonal conjugates AT_A, BT_B, CT_C concur at the isogonal conjugate of the Nagel point, which is X_56 (the external center of similitude, or exsimilicenter, of the incircle and circumcircle).',
  },
  {
    id: 'prob_parabola_focal_circle_dir',
    conceptId: 'parabola_fregier_focal_chord',
    sectionId: 'parabola',
    title: 'Circle on a Focal Chord Touches the Directrix',
    difficulty: 3,
    style: 'Warm-up',
    statement:
      'Let PQ be any focal chord of a parabola with focus F and directrix d. Prove that the circle with diameter PQ is tangent to the directrix d.',
    hints: [
      'Let M be the midpoint of PQ (the center of the circle), and drop perpendiculars PD, QE, MH to the directrix d.',
      'By the trapezoid midline theorem, express MH in terms of PD and QE.',
      'Replace PD and QE by PF and QF using the defining property of a parabola.',
    ],
    solution:
      'Let M be the midpoint of focal chord PQ (center of the circle with diameter PQ, radius PQ/2). Drop perpendiculars PD, QE, and MH onto the directrix d. Because PD || MH || QE and M is the midpoint of PQ, H is the midpoint of DE and MH = (PD + QE) / 2. By the focus-directrix definition of a parabola, PD = PF and QE = QF. Since F lies on segment PQ, PF + QF = PQ. Hence MH = PQ / 2, which equals the radius. Because MH is perpendicular to d and equals the radius, the circle on diameter PQ is tangent to d at H.',
  },
  {
    id: 'prob_parabola_fp_diameter',
    conceptId: 'parabola_focus_directrix_reflection',
    sectionId: 'parabola',
    title: 'Circle on Focal Radius Touches the Vertex Tangent',
    difficulty: 2,
    style: 'Warm-up',
    statement:
      'For any point P on the parabola y^2 = 4ax with focus F(a, 0), prove that the circle with diameter FP is tangent to the vertex tangent x = 0.',
    hints: [
      'Recall the pedal foot H of F onto the tangent at P lies on x = 0.',
      'Compute the distance from the center M = mid(F, P) to the line x = 0 and compare it to the radius FP / 2.',
      'Using x_P >= 0, we have x_M = (x_P + a) / 2 — compare that directly with FP = x_P + a.',
    ],
    solution:
      'The circle on diameter FP has center M = mid(F, P) = ((x_P + a)/2, y_P/2) and radius r = FP / 2. By the focus-directrix definition with directrix x = -a, the focal radius is FP = x_P + a (since x_P >= 0 for every point on y^2 = 4ax). Therefore the perpendicular distance from M to the vertex tangent x = 0 is |x_M| = (x_P + a)/2 = FP/2 = r. Hence the circle is strictly tangent to x = 0.',
  },
  {
    id: 'prob_parabola_four_tangents_miquel',
    conceptId: 'parabola_faure_lambert',
    sectionId: 'parabola',
    title: 'Four Tangents to a Parabola Share a Focus',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Four lines l1, l2, l3, l4 in general position are all tangent to a parabola with focus F. Prove that F is the Miquel point of the complete quadrilateral formed by these four lines.',
    hints: [
      'What defines the Miquel point of a complete quadrilateral formed by four lines?',
      'Apply Lambert\'s circumcircle theorem to each of the four triangles formed by choosing three lines out of {l1, l2, l3, l4}.',
      'Does the circumcircle of each triangle pass through F?',
    ],
    solution:
      'The Miquel point of four lines in general position is the unique common point of the circumcircles of the four triangles formed by taking three of the four lines at a time. Since all four lines are tangent to the parabola with focus F, Lambert\'s theorem states that the circumcircle of every triangle formed by three of these tangents passes through F. Therefore all four circumcircles pass through F, so F is the Miquel point of the complete quadrilateral.',
  },
  {
    id: 'prob_parabola_archimedes_min_area',
    conceptId: 'parabola_archimedes_midpoints',
    sectionId: 'parabola',
    title: 'Minimum Area of a Focal Tangent Triangle',
    difficulty: 4,
    style: 'Olympiad',
    statement:
      'A focal chord PQ of the parabola y^2 = 4ax has tangents at P and Q meeting at T. Find the minimum possible area of triangle TPQ, and determine the chord PQ that achieves it.',
    hints: [
      'Recall the exact area formula Area(triangle TPQ) = a^2 * |t1 - t2|^3 / 2.',
      'What constraint relates the parameters t1 and t2 of a focal chord?',
      'Use t1*t2 = -1 (so t2 = -1/t1) and apply AM-GM to |t1 - t2| = |t1| + 1/|t1|.',
    ],
    solution:
      'Let P(at1^2, 2at1) and Q(at2^2, 2at2). The tangent intersection is T(a*t1*t2, a(t1 + t2)). Using the Archimedes triangle formula, Area(triangle TPQ) = (1/2) * a^2 * |t1 - t2|^3. For a focal chord, t1*t2 = -1, so t1 and t2 have opposite signs and |t1 - t2| = |t1| + |t2| = |t1| + 1/|t1|. By AM-GM, |t1| + 1/|t1| >= 2, with equality iff |t1| = 1 (i.e., t1 = 1, t2 = -1). Therefore the minimum area is (1/2) * a^2 * 2^3 = 4a^2, attained uniquely when PQ is the latus rectum (x = a, with T at (-a, 0)).',
  },
  {
    id: 'prob_parabola_tangent_pair_sim',
    conceptId: 'parabola_tangent_pair_focal',
    sectionId: 'parabola',
    title: 'Focal Spiral Similarity from Two Tangents',
    difficulty: 4,
    style: 'Classic',
    statement:
      'From an external point P, draw two tangents PA and PB to a parabola with focus F. Prove directly that triangle AFP is similar to triangle PFB (with vertex correspondence A <-> P, F <-> F, P <-> B). Deduce that FP^2 = FA · FB, and find FP when FA = 4 and FB = 9.',
    hints: [
      'Choose coordinates so the parabola is y^2 = 4ax with focus F(a, 0), A = (at1^2, 2at1), and B = (at2^2, 2at2).',
      'Find the tangent intersection P = (a · t1 · t2, a(t1 + t2)) and shift the origin to F by subtracting a from each x-coordinate.',
      'In complex form z = x + iy, factor z_A - a, z_B - a, and z_P - a as products of (t1 + i) and (t2 + i), then compare the ratios (z_P - a)/(z_A - a) and (z_B - a)/(z_P - a).',
    ],
    solution:
      'Choose axes so the parabola is y^2 = 4ax with focus F(a, 0) (a > 0), and write A = (at1^2, 2at1) and B = (at2^2, 2at2) with t1 != t2. The tangents at A and B are t1 · y = x + at1^2 and t2 · y = x + at2^2. Subtracting gives y = a(t1 + t2) and substituting back gives x = a · t1 · t2, so P = (a · t1 · t2, a(t1 + t2)). Identify each point with a complex number z = x + iy and shift the origin to focus F: z_A - a = a(t1^2 - 1 + 2it1) = a(t1 + i)^2, z_B - a = a(t2^2 - 1 + 2it2) = a(t2 + i)^2, and z_P - a = a(t1 · t2 - 1 + i(t1 + t2)) = a(t1 + i)(t2 + i). Therefore (z_P - a) / (z_A - a) = (t2 + i) / (t1 + i) = (z_B - a) / (z_P - a). The spiral similarity centered at F with complex multiplier (t2 + i) / (t1 + i) maps A to P and P to B, proving triangle AFP is directly similar to triangle PFB (with equal angles angle AFP = angle PFB and ratio FP / FA = FB / FP). Hence FP^2 = FA · FB. When FA = 4 and FB = 9, this gives FP = √(4 · 9) = 6.',
  },
  {
    id: 'prob_ellipse_bounding_rect',
    conceptId: 'ellipse_director_circle',
    sectionId: 'ellipse',
    title: 'Constant Diagonal of Circumscribed Rectangles',
    difficulty: 2,
    style: 'Warm-up',
    statement:
      'An ellipse with semi-axes a = 4 and b = 3 rotates freely inside a rectangle so that it stays tangent to all four sides. Find the exact length of the diagonal of the rectangle.',
    hints: [
      'Each corner of the circumscribed rectangle is an intersection of two perpendicular tangents to the ellipse.',
      'What locus do all intersections of perpendicular tangents lie on?',
      'Compute the diameter 2 * sqrt(a^2 + b^2) of Monge\'s director circle.',
    ],
    solution:
      'Every vertex of a rectangle circumscribed about the ellipse is the intersection point of two perpendicular tangents. Hence all four vertices lie on Monge\'s director circle x^2 + y^2 = a^2 + b^2, centered at the center O of the ellipse. The radius is r = sqrt(4^2 + 3^2) = sqrt(25) = 5. Because opposite vertices are symmetric through O, the diagonal of the rectangle is a diameter of the director circle, so its length is always 2 · 5 = 10, independent of rotation.',
  },
  {
    id: 'prob_ellipse_inscribed_max_area',
    conceptId: 'ellipse_affine_transfer',
    sectionId: 'ellipse',
    title: 'Maximum Area of a Triangle Inscribed in an Ellipse',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Prove that the maximum possible area of a triangle inscribed in the ellipse x^2/a^2 + y^2/b^2 = 1 is (3*sqrt(3)/4) * a*b, and characterize all triangles that attain this maximum.',
    hints: [
      'Apply the affine compression T^-1(x, y) = (x/a, y/b) to transform the ellipse into the unit circle.',
      'What happens to all triangle areas under T^-1?',
      'Which triangle inscribed in the unit circle has maximal area? Map it back to the ellipse via T.',
    ],
    solution:
      'The linear map T(x, y) = (a · x, b · y) sends the unit circle x^2 + y^2 = 1 bijectively onto the ellipse and multiplies the area of every polygon by det(T) = ab. Thus maximizing Area(triangle ABC) for A, B, C on the ellipse is equivalent to maximizing Area(triangle A\'B\'C\') for A\', B\', C\' on the unit circle. By Jensen\'s inequality on the concave function sin on [0, pi], Area(A\'B\'C\') = (1/2)(sin(alpha) + sin(beta) + sin(gamma)) <= (3/2) sin(2 · pi/3) = 3 · sqrt(3)/4, with equality iff triangle A\'B\'C\' is equilateral (central angles differ by 2 · pi/3). Scaling back by ab gives the maximum area (3 · sqrt(3)/4) · a · b, achieved by all triangles whose eccentric angles differ by 2 · pi/3.',
  },
  {
    id: 'prob_ellipse_support_bound',
    conceptId: 'ext_support_function_extrema',
    sectionId: 'ellipse',
    title: 'Distance from a Line to an Ellipse',
    difficulty: 3,
    style: 'Warm-up',
    statement:
      'Find the maximum value of 3x + 4y for points (x, y) on the ellipse x^2/16 + y^2/9 = 1, and determine the exact point where it is attained.',
    hints: [
      'Apply the Cauchy-Schwarz inequality with the grouping (3 * 4)*(x/4) + (4 * 3)*(y/3).',
      'Alternatively, plug a = 4, b = 3, p = 3, q = 4 into the support function sqrt(a^2*p^2 + b^2*q^2).',
      'Read off the equality condition (x/a) : (y/b) = (a*p) : (b*q) to find the exact coordinates (x, y).',
    ],
    solution:
      'By Cauchy-Schwarz, (3x + 4y)^2 = (12*(x/4) + 12*(y/3))^2 <= (12^2 + 12^2)(x^2/16 + y^2/9) = 288 * 1 = 288. Hence the maximum value of 3x + 4y is sqrt(288) = 12*sqrt(2). Equality holds when x/4 = y/3 > 0, i.e., x/4 = y/3 = 1/sqrt(2), giving the unique maximizing point (2*sqrt(2), 3/sqrt(2)). Notice the outward normal to the ellipse at this point is proportional to (x/16, y/9) = (1/(4*sqrt(2)), 1/(3*sqrt(2))) || (3, 4).',
  },
  {
    id: 'prob_ellipse_quad_focus_sum',
    conceptId: 'ellipse_poncelet_tangent_pair',
    sectionId: 'ellipse',
    title: 'Opposite Sides of a Tangential Quad at a Focus',
    difficulty: 4,
    style: 'Olympiad',
    statement:
      'A convex quadrilateral ABCD is circumscribed about an ellipse with focus F1 (touching sides AB, BC, CD, DA at P, Q, R, S respectively). Prove that angle AF1B + angle CF1D = 180°.',
    hints: [
      'Apply Poncelet\'s Tangent-Pair Theorem at all four vertices A, B, C, D with focus F1.',
      'At vertex A, line F1A bisects angle SF1P — write down the half-angle labels alpha, beta, gamma, delta around F1.',
      'Sum all eight half-angles around F1 to 360° and divide by 2.',
    ],
    solution:
      'By Poncelet\'s Tangent-Pair Theorem applied at each vertex with focus F1: ray F1A bisects angle SF1P (call each half alpha); ray F1B bisects angle PF1Q (half beta); ray F1C bisects angle QF1R (half gamma); and ray F1D bisects angle RF1S (half delta). Because the eight angles around the interior point F1 cover a full turn, 2(alpha + beta + gamma + delta) = 360°, so alpha + beta + gamma + delta = 180°. Now angle AF1B = alpha + beta and angle CF1D = gamma + delta, so angle AF1B + angle CF1D = alpha + beta + gamma + delta = 180°.',
  },
  {
    id: 'prob_hyperbola_concyclic_product',
    conceptId: 'hyperbola_rectangular_characterizations',
    sectionId: 'hyperbola',
    title: 'Four Concyclic Points on xy = k^2',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Four distinct points P1, P2, P3, P4 on the rectangular hyperbola xy = k^2 lie on a single circle. Prove that (1) the product of their distances to the x-axis equals k^4, and (2) the orthocenter of triangle P1P2P3 is the reflection of P4 across the origin O.',
    hints: [
      'Parametrize P_i = (k*t_i, k/t_i) and substitute into x^2 + y^2 + 2gx + 2fy + c = 0.',
      'Clear denominators to get a quartic in t and apply Vieta\'s formula for the product t1*t2*t3*t4.',
      'Recall the orthocenter of (t1, t2, t3) has parameter t_H = -1/(t1 · t2 · t3) and compare it with t4.',
    ],
    solution:
      'Substituting (kt, k/t) into the circle equation x^2 + y^2 + 2gx + 2fy + c = 0 and multiplying by t^2 gives k^2 t^4 + 2gkt^3 + ct^2 + 2fkt + k^2 = 0. By Vieta, the product of all four roots is t1*t2*t3*t4 = k^2 / k^2 = 1. (1) The unsigned distances to the x-axis are |y_i| = |k / t_i|, whose product is |k^4 / (t1*t2*t3*t4)| = k^4. (2) The orthocenter H of triangle P1P2P3 lies on xy = k^2 with parameter t_H = -1 / (t1*t2*t3) = -t4 (since t1*t2*t3*t4 = 1). The point at parameter -t4 is (-k*t4, -k/t4) = -P4, which is the exact reflection of P4 across the origin O.',
  },
  {
    id: 'prob_hyperbola_min_triangle',
    conceptId: 'hyperbola_asymptote_intercepts',
    sectionId: 'hyperbola',
    title: 'Minimum Triangle Area Through a Fixed Point',
    difficulty: 3,
    style: 'Warm-up',
    statement:
      'A variable line passes through a fixed first-quadrant point P(p, q) and meets the positive x- and y-axes at A and B. Prove that the minimum area of triangle OAB is 2pq, achieved uniquely when P is the midpoint of AB.',
    hints: [
      'Consider the unique rectangular hyperbola xy = pq passing through P(p, q), with the axes as its asymptotes.',
      'Draw the tangent line to xy = pq at P — what is the area of the triangle it forms with the axes?',
      'Verify by AM-GM (or intercept form p/a + q/b = 1) that every other line through P gives a strictly larger area.',
    ],
    solution:
      'Let A = (a, 0) and B = (0, b) with a, b > 0. Since P(p, q) lies on segment AB, intercept form gives p/a + q/b = 1. By AM-GM, 1 = p/a + q/b >= 2 · sqrt(pq / (ab)), so ab >= 4pq, hence Area(triangle OAB) = ab/2 >= 2pq. Equality holds iff p/a = q/b = 1/2, meaning a = 2p and b = 2q, so P(p, q) is the midpoint of AB and line AB is the unique tangent at P to the rectangular hyperbola xy = pq (whose constant tangent-asymptote area is 2 · k^2 = 2pq).',
  },
  {
    id: 'prob_nt_vieta_imo1988',
    conceptId: 'ext_pell_vieta_rational_points',
    sectionId: 'hyperbola',
    title: 'Vieta Jumping on a Hyperbola (IMO 1988 P6)',
    difficulty: 5,
    style: 'Olympiad',
    statement:
      'Let a and b be positive integers such that (ab + 1) divides (a^2 + b^2). Show that k = (a^2 + b^2) / (ab + 1) is a perfect square.',
    hints: [
      'Fix k and view x^2 - k*x*y + y^2 = k as a hyperbola equation for integer pairs (x, y).',
      'Assume k is not a square and pick a positive integer solution (a, b) with a >= b minimizing a + b.',
      'Let a\' = k · b - a = (b^2 - k) / a be the second root in x. Show that a\' is an integer satisfying 0 <= a\' < a, contradicting minimality unless a\' = 0.',
    ],
    solution:
      'Rewrite the condition as x^2 - k · x · y + y^2 = k. If k is not a perfect square, pick a positive integer solution (a, b) with a >= b minimizing a + b. Treat this as a quadratic in x with y = b fixed: x^2 - (kb)x + (b^2 - k) = 0. Its second root is a\' = kb - a = (b^2 - k)/a, which is clearly an integer. If a\' < 0, then a\' <= -1, so a\'^2 - k · a\' · b + b^2 = a\'^2 + (-a\') · kb + b^2 >= 1 + kb + b^2 > k, a contradiction. Thus a\' >= 0. If a\' = 0, then b^2 - k = 0, so k = b^2 is a perfect square, again a contradiction. Finally, if a\' > 0, then a\' = (b^2 - k)/a < b^2/a <= a (since a >= b), so (a\', b) is a strictly smaller positive integer solution, contradicting minimality. Hence k must be a perfect square.',
  },
  {
    id: 'prob_proj_perp_focal_chords',
    conceptId: 'conic_unified_focus_directrix',
    sectionId: 'projective',
    title: 'Perpendicular Focal Chords Invariant',
    difficulty: 3,
    style: 'Classic',
    statement:
      'Let PQ and RS be two perpendicular chords passing through a focus F of a non-degenerate conic with semi-latus rectum l and eccentricity e. Using signed polar radii r_P, r_Q, r_R, r_S from r(alpha) = l / (1 + e · cos(alpha)), prove that 1/(r_P · r_Q) + 1/(r_R · r_S) = (2 - e^2) / l^2 is independent of the rotation angle. (This agrees with unsigned distances 1/(FP · FQ) + 1/(FR · FS) for ellipses, parabolas, and any pair of single-branch hyperbola chords, while for a hyperbola chord crossing both branches the product r_P · r_Q is negative.)',
    hints: [
      'Use the signed polar equation r(alpha) = l / (1 + e · cos(alpha)) with focus F at the pole.',
      'Place P, Q at angles theta and theta + pi, and R, S at angles theta + pi/2 and theta + 3 · pi/2.',
      'Compute 1/(r_P · r_Q) = (1 - e^2 · cos^2(theta)) / l^2 and add the corresponding expression for 1/(r_R · r_S).',
    ],
    solution:
      'Place focus F at the pole so P lies at angle theta, Q at theta + pi, R at theta + pi/2, and S at theta + 3 · pi/2. From the signed polar equation r(alpha) = l / (1 + e · cos(alpha)), we have 1/(r_P · r_Q) = (1 + e · cos(theta))(1 - e · cos(theta)) / l^2 = (1 - e^2 · cos^2(theta)) / l^2. Replacing theta by theta + pi/2 sends cos(theta) to -sin(theta), giving 1/(r_R · r_S) = (1 - e^2 · sin^2(theta)) / l^2. Adding the two equations gives 1/(r_P · r_Q) + 1/(r_R · r_S) = (2 - e^2 · (cos^2(theta) + sin^2(theta))) / l^2 = (2 - e^2) / l^2, independent of theta. For an ellipse (e < 1), a parabola (e = 1, excluding the axis chord), or a hyperbola when both chords stay on the same branch as F (|cos(theta)| < 1/e and |sin(theta)| < 1/e), all signed radii are positive, so this equals the unsigned expression 1/(FP · FQ) + 1/(FR · FS). Note that if a hyperbola chord crosses both branches (for instance when e = 2 and theta = 0, where r_P = l/3 and r_Q = -l), the product r_P · r_Q is negative and the unsigned sum fails to equal (2 - e^2) / l^2.',
  },
  {
    id: 'prob_proj_harmonic_midpoint',
    conceptId: 'proj_harmonic_complete_quadrilateral',
    sectionId: 'projective',
    title: 'Trapezoid Midpoint Theorem via Harmonics',
    difficulty: 2,
    style: 'Warm-up',
    statement:
      'Let ABCD be a trapezoid with parallel bases AB || CD (AB != CD). Let Q = AC cap BD be the intersection of the diagonals, and R = AD cap BC the intersection of the non-parallel legs. Prove that R, Q, and the midpoints M, N of AB, CD are collinear.',
    hints: [
      'Treat ABCD as a complete quadrangle with diagonal points P = AB cap CD, Q = AC cap BD, R = AD cap BC.',
      'Where does point P lie since AB || CD?',
      'Apply the harmonic property of the complete quadrangle: line QR cuts AB at a point harmonic to P_∞ with respect to A and B.',
    ],
    solution:
      'In the complete quadrangle ABCD, the diagonal points are P = AB cap CD, Q = AC cap BD, and R = AD cap BC. Because AB || CD, point P lies at infinity along the direction of AB and CD. By the harmonic property of a complete quadrangle, line QR meets AB at X and CD at Y such that (A, B; P_∞, X) = -1 and (C, D; P_∞, Y) = -1. Since the harmonic conjugate of the point at infinity with respect to two finite points is their midpoint, X = M = mid(AB) and Y = N = mid(CD). Therefore R, Q, M, and N all lie on the single line QR.',
  },
  {
    id: 'prob_proj_butterfly_general',
    conceptId: 'proj_desargues_involution',
    sectionId: 'projective',
    title: 'Generalized Butterfly Theorem on Any Conic',
    difficulty: 5,
    style: 'Olympiad',
    statement:
      'Let PQ be a chord of any non-degenerate conic C, and let M be its midpoint. Through M draw two chords AB and CD of C. Let lines AD and BC meet chord PQ at X and Y respectively. Prove that M is also the midpoint of segment XY (MX = MY).',
    hints: [
      'Apply Desargues Involution Theorem (DIT) to the inscribed quadrangle ABCD along the transversal line PQ.',
      'Identify the three involution pairs on PQ coming from: (1) the conic C itself, (2) opposite sides (AD, BC), and (3) opposite sides (AB, CD).',
      'Notice M is a fixed point of the involution and is the midpoint of (P, Q). Where must the second fixed point of the involution lie?',
    ],
    solution:
      'Apply Desargues Involution Theorem to the pencil of conics through A, B, C, D along transversal PQ. The pencil induces a projective involution on line PQ that swaps: (P, Q) from the conic C itself; (X, Y) from the degenerate line pair (AD, BC); and (M, M) from the line pair (AB, CD), since both AB and CD pass through M. Thus M is a fixed point of the involution. Because a non-identity involution pairs each point with its harmonic conjugate relative to its two fixed points, (P, Q; M, F_2) = -1, where F_2 is the second fixed point. Since M is the midpoint of PQ, its harmonic conjugate F_2 must be the point at infinity on PQ. Therefore (X, Y; M, infinity) = -1 as well, proving M is the midpoint of XY (MX = MY).',
  },
  {
    id: 'prob_proj_carnot_nine_point',
    conceptId: 'proj_carnot_ceva_menelaus',
    sectionId: 'projective',
    title: 'Six-Point Conic via Carnot (Midpoints & Feet)',
    difficulty: 4,
    style: 'Classic',
    statement:
      'Let triangle ABC have side midpoints M_a, M_b, M_c and altitude feet H_a, H_b, H_c. Verify directly using Carnot\'s theorem that all six points lie on a single conic (which is in fact the nine-point circle).',
    hints: [
      'Evaluate the factor (BM_a * BH_a) / (CM_a * CH_a) for side BC.',
      'Since BM_a = CM_a = a/2 (with opposite directed signs, so BM_a / CM_a = -1), the midpoint ratios simplify to -1 on each side.',
      'Express BH_a = c cos B and CH_a = b cos C (directed), multiply all three sides, and cancel every cosine and side length to +1.',
    ],
    solution:
      'Use directed lengths in Carnot\'s theorem. On side BC, M_a is the midpoint so BM_a / CM_a = -1, and the altitude foot satisfies BH_a / CH_a = -(c cos B) / (b cos C) (negative for acute angles, and the same directed sign holds for obtuse angles). Hence (BM_a · BH_a) / (CM_a · CH_a) = (c cos B) / (b cos C). Cyclically, side CA gives (a cos C) / (c cos A) and side AB gives (b cos A) / (a cos B). Multiplying all three ratios telescopes every side length and every cosine to +1. By the converse of Carnot\'s theorem, all six points M_a, M_b, M_c, H_a, H_b, H_c lie on a single conic.',
  },
  {
    id: 'prob_proj_kiepert_isogonal',
    conceptId: 'tri_circumconic_isogonal_conjugation',
    sectionId: 'projective',
    title: 'Fermat Points Lie on a Rectangular Hyperbola',
    difficulty: 4,
    style: 'Olympiad',
    statement:
      'Let F+ and F- be the outer and inner Fermat points of a scalene triangle ABC, G its centroid, and H its orthocenter. Prove that A, B, C, G, H, F+, and F- all lie on a single rectangular hyperbola (the Kiepert hyperbola).',
    hints: [
      'Take the isogonal conjugates of G, H, F+, and F- with respect to triangle ABC.',
      'Recall G* = K (symmedian point), H* = O (circumcenter), and F+*, F-* are the two isodynamic points X_15 and X_16.',
      'Where do all points P whose distances satisfy a · PA : b · PB : c · PC = 1 : 1 : 1 (together with O and K) lie? On the Brocard axis OK.',
    ],
    solution:
      'Under isogonal conjugation with respect to triangle ABC, a circumconic is a rectangular hyperbola iff it is the isogonal conjugate of a line passing through the circumcenter O. Consider the Brocard axis, line OK connecting the circumcenter O and symmedian point K. Since O and K lie on line OK, their isogonal conjugates H = O* and G = K* lie on the rectangular hyperbola g(OK). Moreover, the isogonal conjugates of the Fermat points F+ and F- are the two isodynamic points S+ and S-, which are the intersections of the three Apollonian circles of ABC (satisfying a · S+-A = b · S+-B = c · S+-C). Because both O (with OA = OB = OC) and K lie on the common radical axis of the Apollonian circles, which is the Brocard axis OK, both S+ and S- lie on OK. Therefore F+ and F- also lie on the rectangular hyperbola g(OK), the Kiepert hyperbola.',
  },
];

export function getProblemsForConcept(conceptId: string): PracticeProblem[] {
  return PRACTICE_PROBLEMS.filter((p) => p.conceptId === conceptId);
}
