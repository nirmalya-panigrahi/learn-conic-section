export interface ProofStep {
  title: string;
  body: string;
}

export interface FullProof {
  title: string;
  steps: ProofStep[];
  qed: string;
}

/**
 * Complete, step-by-step rigorous proofs for flagship theorems across
 * all five sections of Conic Studio (separate from high-level proof sketches).
 */
export const FULL_PROOFS: Record<string, FullProof> = {
  circle_power_radical: {
    title: 'Power of a Point and Perpendicularity of the Radical Axis',
    steps: [
      {
        title: '1. Invariance of PA * PB',
        body: 'Let two secants through P meet circle omega(O, r) at A, B and C, D respectively. Regardless of whether P lies inside or outside omega, directed angles satisfy angle PAC = angle PDB (inscribed angles intercepting the same arc CB modulo pi) and angle APC = angle DPB (shared/vertical). Hence triangle PAC ~ triangle PDB, giving PA / PD = PC / PB, so the signed product PA * PB = PC * PD.',
      },
      {
        title: '2. Evaluate using the diameter through P',
        body: 'Choose the second secant to be the line PO meeting omega at U and V, where d = OP. Then PU = d - r and PV = d + r (with opposite signs when d < r, since P lies between U and V). Multiplying yields PA * PB = (d - r)(d + r) = d^2 - r^2. When P lies outside and PT is tangent to omega, the right triangle OTP gives PT^2 = d^2 - r^2.',
      },
      {
        title: '3. Radical axis is a line perpendicular to O1O2',
        body: 'For two circles omega1(O1, r1) and omega2(O2, r2) with O1 != O2, place O1 at (-a, 0) and O2 at (a, 0) (with a > 0). The equal-power condition Pow(P, omega1) = Pow(P, omega2) expands to ((x + a)^2 + y^2 - r1^2) = ((x - a)^2 + y^2 - r2^2). Canceling x^2 + y^2 leaves 4ax = r1^2 - r2^2, i.e., x = (r1^2 - r2^2) / (4a) — a single straight line strictly perpendicular to O1O2.',
      },
      {
        title: '4. Radical center concurrency',
        body: 'For three circles with non-collinear centers O1, O2, O3, the radical axes l12 and l23 are perpendicular to non-parallel lines O1O2 and O2O3, so they meet at a unique point R. At R we have Pow(R, omega1) = Pow(R, omega2) and Pow(R, omega2) = Pow(R, omega3), forcing Pow(R, omega1) = Pow(R, omega3). Hence R also lies on l13.',
      },
    ],
    qed: 'All three pairwise radical axes concur at R, with identical power to omega1, omega2, and omega3.',
  },
  circle_inversion_apollonius: {
    title: 'Inverse Distance Formula and Circles Mapping to Circles',
    steps: [
      {
        title: '1. Setup of the inversion map',
        body: 'Fix center O and power k^2 > 0. For any point P != O, its inverse P\' lies on ray OP with OP * OP\' = k^2. Applying the map twice returns P, so inversion is an involution.',
      },
      {
        title: '2. Prove the inverse distance formula',
        body: 'For any two points P, Q not collinear with O, we have OP / OQ\' = (OP * OQ) / k^2 = OQ / OP\' and shared angle POQ = angle Q\'OP\'. By SAS similarity, triangle OPQ ~ triangle OQ\'P\'. Therefore P\'Q\' / PQ = OQ\' / OP = (k^2 / OQ) / OP, giving P\'Q\' = k^2 * PQ / (OP * OQ). (For collinear P, Q, O, direct subtraction |k^2/OP - k^2/OQ| yields the exact same formula.)',
      },
      {
        title: '3. Line-circle duality through O',
        body: 'Let l be a line not through O, and let A be the foot of the perpendicular from O to l. For any point P on l, angle OAP = 90°. Under inversion, triangle OAP ~ triangle OP\'A\', so angle OP\'A\' = angle OAP = 90°. Thus P\' traces the circle with diameter OA\' (passing through O). Because inversion is an involution, the converse holds: every circle through O maps to a line not through O.',
      },
      {
        title: '4. Circles not through O map to circles',
        body: 'Let C be a circle not passing through O, and let UV be its diameter along the line through O and center(C). For any P on C, angle UPV = 90°. Under inversion, triangle OPU ~ triangle OU\'P\' and triangle OPV ~ triangle OV\'P\'. Subtracting the two angles gives angle U\'P\'V\' = angle UPV = 90° (modulo pi). Therefore P\' traces the circle with diameter U\'V\'.',
      },
    ],
    qed: 'Inversion preserves the family of generalized circles and transforms distances by k^2 * PQ / (OP * OQ).',
  },
  circle_pole_polar_brocard: {
    title: 'Brocard\'s Theorem (Self-Polar Diagonal Triangle)',
    steps: [
      {
        title: '1. Complete quadrilateral harmonic property',
        body: 'Let ABCD be a cyclic quadrilateral inscribed in circle omega(O, r), with diagonal points P = AB cap CD, Q = AD cap BC, and R = AC cap BD. Let line QR meet side AB at X and side CD at Y. By the harmonic property of a complete quadrangle, (A, B; P, X) = -1 and (C, D; P, Y) = -1.',
      },
      {
        title: '2. Harmonic conjugate equals polar incidence',
        body: 'For any point P not on omega, its polar line p is the locus of harmonic conjugates of P with respect to the two intersections of any secant through P with omega. Since secant PAB meets omega at A, B and meets line QR at X with (A, B; P, X) = -1, point X must lie on the polar p of P.',
      },
      {
        title: '3. Identify the polar of P as QR',
        body: 'By the exact same argument on secant PCD, point Y lies on the polar p of P. Since X and Y are distinct points (for P not on omega) both lying on line QR and on the polar p, the two lines must coincide: polar(P) = QR.',
      },
      {
        title: '4. Symmetry and orthocenter corollary',
        body: 'By cyclic relabeling of the three diagonal points, polar(Q) = PR and polar(R) = PQ, so triangle PQR is self-polar with respect to omega. Since the polar of any point with respect to a circle centered at O is perpendicular to the radial line through O, we obtain OP perp QR, OQ perp PR, and OR perp PQ — hence O is the orthocenter of triangle PQR.',
      },
    ],
    qed: 'Triangle PQR is self-polar with respect to omega, and O is its orthocenter.',
  },
  circle_simson_steiner: {
    title: 'Simson Line Collinearity and Steiner Line through H',
    steps: [
      {
        title: '1. Three cyclic quadrilaterals from right angles',
        body: 'Let D, E, F be the feet of the perpendiculars from P to lines BC, CA, AB respectively. Because angle PDB = angle PFB = 90°, points P, D, F, B are concyclic; similarly P, D, E, C and P, E, F, A are concyclic.',
      },
      {
        title: '2. Directed-angle chase for collinearity',
        body: 'Using directed angles modulo pi: on circle PDFB we have angle (DF, DB) = angle (PF, PB); on circle PDEC we have angle (BC, DE) = angle (DC, DE) = angle (PC, PE). Adding gives angle (DF, DE) = angle (DF, DB) + angle (BC, DE) = angle (PF, PB) + angle (PC, PE). Rearranging and using circle PEFA (where angle (PF, PE) = angle (AF, AE) = angle (AB, AC)) yields angle (DF, DE) = angle (PC, PB) + angle (PF, PE) = angle (PC, PB) + angle (AB, AC) = angle (AB, AC) - angle (PB, PC).',
      },
      {
        title: '3. Exact iff criterion',
        body: 'Therefore angle (DF, DE) = 0 (mod pi) iff angle (PB, PC) = angle (AB, AC) (mod pi) — which is precisely the condition that P lies on circumcircle (ABC). Thus D, E, F are collinear iff P lies on (ABC).',
      },
      {
        title: '4. Steiner line passes through the orthocenter H',
        body: 'Let D\', E\', F\' be the reflections of P across BC, CA, AB. By homothety centered at P with factor 2, they lie on the Steiner line parallel to Simson line DE. Reflect H across BC to H_a; since angle (B H_a C) = -angle (B H C) = angle (B A C) (mod pi), point H_a lies on (ABC) with A H_a perp BC. Reflection across BC sends line P H_a to D\' H, so angle (D\' H, BC) = -angle (P H_a, BC) = angle (BC, P H_a) = angle (BC, A H_a) + angle (A H_a, P H_a) = 90° + angle (AC, PC) (using concyclicity of A, H_a, P, C on (ABC)). Meanwhile, on circle PDEC and using PE perp AC, angle (DE, BC) = angle (DE, DC) = angle (PE, PC) = angle (PE, AC) + angle (AC, PC) = 90° + angle (AC, PC). Thus angle (D\' H, BC) = angle (DE, BC) = angle (D\' E\', BC) (mod pi), forcing H to lie on D\' E\'. Hence Simson(P) bisects segment PH.',
      },
    ],
    qed: 'D, E, F are collinear iff P lies on (ABC), and the Simson line always bisects segment PH.',
  },
  circle_casey_ptolemy: {
    title: 'Casey\'s Theorem (Generalized Ptolemy)',
    steps: [
      {
        title: '1. Express common tangent length via the Law of Cosines',
        body: 'Let Omega have center O and radius R. Suppose circle gamma_i(O_i, r_i) touches Omega at T_i, with signed radius epsilon_i = -r_i if internally tangent (so OO_i = R - r_i) and epsilon_i = +r_i if externally tangent (so OO_i = R + r_i). Let theta_ij = angle T_i O T_j. By the Law of Cosines in triangle O O_i O_j: d_ij^2 = (R + epsilon_i)^2 + (R + epsilon_j)^2 - 2(R + epsilon_i)(R + epsilon_j) cos(theta_ij).',
      },
      {
        title: '2. Simplify d_ij^2 - (r_i +- r_j)^2',
        body: 'Notice the common tangent formula is t_ij^2 = d_ij^2 - (epsilon_i - epsilon_j)^2 (external when epsilon_i, epsilon_j have the same sign, internal when opposite). Expand: ((R + epsilon_i) - (R + epsilon_j))^2 = (epsilon_i - epsilon_j)^2 cancels identically, leaving t_ij^2 = 2(R + epsilon_i)(R + epsilon_j)(1 - cos(theta_ij)) = 4(R + epsilon_i)(R + epsilon_j) sin^2(theta_ij / 2).',
      },
      {
        title: '3. Link directly to the chord T_i T_j on Omega',
        body: 'On circle Omega of radius R, the chord length between the tangency points is T_i T_j = 2R * sin(theta_ij / 2). Substituting 2 sin(theta_ij / 2) = T_i T_j / R into step 2 yields the exact factorization t_ij = k_i * k_j * T_i T_j, where k_i = sqrt((R + epsilon_i) / R) depends solely on circle gamma_i.',
      },
      {
        title: '4. Cancel the symmetric factors and apply Ptolemy',
        body: 'Multiply out the three terms of Casey: t12 * t34 + t23 * t41 = (k1*k2*k3*k4) * (T1T2 * T3T4 + T2T3 * T4T1) and t13 * t24 = (k1*k2*k3*k4) * (T1T3 * T2T4). Because T1, T2, T3, T4 lie on circle Omega in cyclic order, classical Ptolemy gives T1T2 * T3T4 + T2T3 * T4T1 = T1T3 * T2T4. Multiplying by k1*k2*k3*k4 completes the proof.',
      },
    ],
    qed: 't12 * t34 + t23 * t41 = t13 * t24 holds identically for all four circles tangent to Omega.',
  },
  circle_mixtilinear_incircle: {
    title: 'Sawayama–Thébault Lemma: I Is the Midpoint of UV',
    steps: [
      {
        title: '1. Homothety from T maps U and V to arc midpoints',
        body: 'Let omega_A touch AB at U, AC at V, and circumcircle (ABC) internally at T. Consider the positive homothety h centered at T mapping omega_A onto (ABC). Since tangents at U and V are AB and AC, the tangents to (ABC) at h(U) and h(V) must be parallel to AB and AC. Therefore h(U) = M_C (midpoint of arc AB not containing C) and h(V) = M_B (midpoint of arc AC not containing B). Thus T, U, M_C are collinear and T, V, M_B are collinear.',
      },
      {
        title: '2. Apply Pascal\'s theorem to the cyclic hexagon',
        body: 'Take the cyclic hexagon B M_B T M_C C A on circumcircle (ABC). Its opposite side pairs meet at: B M_B cap M_C C = I (since B M_B bisects angle B and C M_C bisects angle C), M_B T cap C A = V (from step 1), and T M_C cap A B = U (from step 1).',
      },
      {
        title: '3. Read off collinearity directly',
        body: 'By Pascal\'s theorem applied to the cyclic hexagon B M_B T M_C C A, the three intersections U = TM_C cap AB, V = M_BT cap CA, and I = BM_B cap CM_C are collinear. (Cyclic pairs: 1-2 = BM_B paired with 4-5 = M_CC gives I; 2-3 = M_BT paired with 5-6 = CA gives V; 3-4 = TM_C paired with 6-1 = AB gives U.)',
      },
      {
        title: '4. Conclude I is the exact midpoint of UV',
        body: 'Because omega_A is tangent to sides AB and AC at U and V, we have AU = AV, so triangle AUV is isosceles with symmetry axis AI (the angle bisector of angle BAC). Since I lies on both the chord UV and the perpendicular bisector AI of UV, I must be the exact midpoint of segment UV.',
      },
    ],
    qed: 'The chord of contact UV passes through the incenter I, and IU = IV.',
  },
  parabola_focus_directrix_reflection: {
    title: 'Optical Reflection Law and Constant Subnormal of a Parabola',
    steps: [
      {
        title: '1. Construct the directrix foot D',
        body: 'Let P be any point on the parabola with focus F and directrix d. Drop the perpendicular PD to d. By definition of the parabola, PF = PD, so triangle FPD is isosceles with apex P.',
      },
      {
        title: '2. Prove the angle bisector of FPD is the tangent',
        body: 'Let l be the internal bisector of angle FPD (equivalently, the perpendicular bisector of segment FD). Take any other point Q != P on l. Since l is the perpendicular bisector of FD, we have QF = QD. Because PD perp d and l is not parallel to PD, D cannot be the foot of Q on d, so QD is strictly longer than the perpendicular distance from Q to d. Therefore QF = QD > dist(Q, d), so Q lies strictly outside the parabola. Hence l meets the parabola solely at P and is the unique tangent at P.',
      },
      {
        title: '3. Optical reflection property',
        body: 'Because tangent l bisects angle FPD, the angle between FP and l equals the angle between l and the ray from P perpendicular to d (away from d, parallel to the axis of symmetry). By vertical angles, an incoming ray parallel to the axis reflects off l straight through focus F.',
      },
      {
        title: '4. Constant subnormal 2a',
        body: 'For y^2 = 4ax, take P(a*t^2, 2a*t). Differentiating 2y y\' = 4a gives tangent slope 1/t, so the normal has slope -t and equation y - 2at = -t(x - at^2). Setting y = 0 gives the x-intercept x_N = at^2 + 2a. Subtracting the foot x_P = at^2 yields the signed subnormal x_N - x_P = 2a, strictly independent of t.',
      },
    ],
    qed: 'The tangent bisects angle FPD, reflects parallel rays to F, and yields constant subnormal 2a.',
  },
  parabola_faure_lambert: {
    title: 'Lambert\'s Circumcircle and Directrix Orthocenter Theorem',
    steps: [
      {
        title: '1. Pedal feet from F lie on the vertex tangent',
        body: 'Take any point P on the parabola y^2 = 4ax with tangent l. Let F\' be the reflection of F(a, 0) across l. By the reflection law, F\' lies on the directrix x = -a (specifically at (-a, 2at)). The foot H of the perpendicular from F to l is the midpoint of segment FF\', so x(H) = (a + (-a)) / 2 = 0 — meaning H lies on the vertex tangent x = 0.',
      },
      {
        title: '2. Apply the converse of Simson\'s line theorem',
        body: 'Now take any three distinct tangents l1, l2, l3 forming a triangle T1T2T3. By step 1, the feet H1, H2, H3 of the perpendiculars from F to all three sidelines of triangle T1T2T3 are collinear (they all sit on the vertex tangent x = 0). By the converse of Simson\'s line theorem, F must lie on the circumcircle (T1T2T3), and the vertex tangent x = 0 is the Simson line of F.',
      },
      {
        title: '3. Identify the Steiner line as the directrix',
        body: 'Applying the homothety centered at F with scale factor 2 sends each pedal foot H_i to the reflection F\'_i of F across sideline l_i. Hence it sends the Simson line (x = 0) directly to the directrix (x = -a). By Steiner\'s line theorem, this homothety image always passes through the orthocenter H of triangle T1T2T3.',
      },
    ],
    qed: 'F lies on circumcircle (T1T2T3), and the orthocenter H of T1T2T3 lies on the directrix.',
  },
  parabola_archimedes_midpoints: {
    title: 'Archimedes\' Quadrature of the Parabolic Segment (4/3 Area)',
    steps: [
      {
        title: '1. Coordinate setup and Archimedes triangle',
        body: 'For y^2 = 4ax, let chord AB join A(at1^2, 2at1) and B(at2^2, 2at2) with t1 < t2. The midpoint of AB is M = (a(t1^2 + t2^2)/2, a(t1 + t2)), and the tangents at A and B meet at T = (a*t1*t2, a(t1 + t2)). Let V\' be the point on the parabola with parameter t_m = (t1 + t2)/2, giving V\' = (a(t1 + t2)^2/4, a(t1 + t2)).',
      },
      {
        title: '2. Horizontal midline bisected by the parabola',
        body: 'All three points T, V\', M have the exact same y-coordinate a(t1 + t2), so TM is parallel to the axis. Moreover, (x(T) + x(M)) / 2 = a(t1*t2 + (t1^2 + t2^2)/2)/2 = a(t1 + t2)^2/4 = x(V\'), proving V\' is the exact midpoint of segment TM. Consequently, Area(triangle AV\'B) = (1/2) * Area(triangle ATB).',
      },
      {
        title: '3. Exact area ratio by cubic shoelace',
        body: 'Compute Area(triangle AV\'B) using the vertical base V\'M = a(t2 - t1)^2 / 4 and total height y_B - y_A = 2a(t2 - t1): Area(triangle AV\'B) = (1/2) * V\'M * (y_B - y_A) = a^2 (t2 - t1)^3 / 4. Notice this depends only on (t2 - t1)^3.',
      },
      {
        title: '4. Sum the geometric exhaustion series',
        body: 'Subdivide chord AB into sub-chords AV\' and V\'B, whose parameter spans are each exactly (t2 - t1) / 2. By step 3, the two new inscribed triangles each have area (1/2)^3 = 1/8 of Area(triangle AV\'B), so together they add 2 * (1/8) = 1/4 of the previous level. Repeating indefinitely yields Area(segment) = Area(AV\'B) * (1 + 1/4 + 1/16 + ...) = (4/3) * Area(triangle AV\'B) = (2/3) * Area(triangle ATB).',
      },
    ],
    qed: 'Area(parabolic segment AB) = (4/3) * Area(AV\'B) = (2/3) * Area(ATB).',
  },
  ellipse_isogonal_focal: {
    title: 'Ellipse Reflection Law, Auxiliary Circle, and d1 * d2 = b^2',
    steps: [
      {
        title: '1. Reflection of F1 establishes tangency and equal angles',
        body: 'Let P be a point on the ellipse with foci F1, F2 and major axis 2a, so PF1 + PF2 = 2a. Extend ray F2P past P to point F1\' such that PF1\' = PF1; then F2F1\' = 2a. Let l be the perpendicular bisector of segment F1F1\' (which passes through P and bisects the external angle of F1PF2). For any other point Q != P on l, QF1 = QF1\', so by the strict triangle inequality QF1 + QF2 = QF1\' + QF2 > F1\'F2 = 2a. Thus Q lies strictly outside the ellipse, proving l is the unique tangent at P.',
      },
      {
        title: '2. Pedal feet lie on the auxiliary circle',
        body: 'Let H1 be the foot of the perpendicular from F1 onto tangent l. Since l is the perpendicular bisector of F1F1\', H1 is the midpoint of F1F1\'. Under the homothety centered at F1 with factor 1/2, point F2 maps to the ellipse center O = mid(F1, F2), circle(F2, 2a) maps to circle(O, a) (the auxiliary circle), and F1\' maps to H1. Hence H1 lies on circle(O, a), and by symmetry so does the foot H2 of F2.',
      },
      {
        title: '3. Constant focal distance product b^2',
        body: 'Reflect H2 across the center O to point H2\' on the auxiliary circle. Since O is the midpoint of both F1F2 and H2H2\', quadrilateral F1H2F2H2\' is a parallelogram, so F1H2\' is parallel to F2H2, hence perpendicular to tangent l. Thus F1, H1, H2\' are collinear, and by Power of F1 relative to circle(O, a): d(F1, l) * d(F2, l) = F1H1 * F2H2 = F1H1 * F1H2\' = a^2 - OF1^2 = a^2 - c^2 = b^2.',
      },
    ],
    qed: 'Tangent l is the external bisector of angle F1PF2, pedal feet lie on circle(O, a), and d1 * d2 = b^2.',
  },
  ellipse_poncelet_tangent_pair: {
    title: 'Poncelet\'s Tangent-Pair Theorem (Focal Isogonality)',
    steps: [
      {
        title: '1. Reflect F1 across both tangents',
        body: 'From an external point P, draw tangents PA and PB to an ellipse with foci F1, F2 and semi-major axis a. Reflect F1 across line PA to F1a, and across line PB to F1b. By the focal reflection circle lemma, A lies on segment F2F1a with F2F1a = 2a, and B lies on segment F2F1b with F2F1b = 2a.',
      },
      {
        title: '2. Prove SSS congruence',
        body: 'Compare triangles P F1a F2 and P F1b F2: (i) PF1a = PF1 = PF1b by reflection across PA and PB; (ii) F2F1a = 2a = F2F1b; (iii) side PF2 is shared. Hence triangle P F1a F2 ~= triangle P F1b F2 by SSS congruence.',
      },
      {
        title: '3. Extract equal focal angles at F2 (and F1)',
        body: 'Corresponding angles at F2 give angle P F2 F1a = angle P F2 F1b. Since A lies on ray F2F1a and B lies on ray F2F1b, this immediately states angle PF2A = angle PF2B — so PF2 bisects angle AF2B. By symmetry (reflecting F2 instead), PF1 bisects angle AF1B.',
      },
      {
        title: '4. Extract isogonality at P',
        body: 'Corresponding angles at P give angle F1a P F2 = angle F1b P F2. Notice angle F1a P F1 = 2 * angle A P F1 and angle F1 P F1b = 2 * angle F1 P B (since PA, PB reflect F1). Taking half-sums/differences yields angle APF1 = angle BPF2: rays PF1 and PF2 are isogonal conjugates in angle APB.',
      },
    ],
    qed: 'angle APF1 = angle BPF2, angle PF1A = angle PF1B, and angle PF2A = angle PF2B.',
  },
  ellipse_director_circle: {
    title: 'Monge\'s Director Circle x^2 + y^2 = a^2 + b^2',
    steps: [
      {
        title: '1. Tangent line condition in slope form',
        body: 'Substitute y = mx + c into x^2/a^2 + y^2/b^2 = 1: (b^2 + a^2 m^2) x^2 + 2 a^2 m c x + a^2 (c^2 - b^2) = 0. Tangency means zero discriminant, which simplifies directly to c^2 = a^2 m^2 + b^2. Hence any tangent of slope m satisfies y - mx = +-sqrt(a^2 m^2 + b^2).',
      },
      {
        title: '2. Pair with the perpendicular tangent',
        body: 'A perpendicular tangent through the same point (x, y) has slope -1/m, satisfying y + (1/m) x = +-sqrt(a^2 / m^2 + b^2). Multiply through by m to clear denominators: my + x = +-sqrt(a^2 + b^2 m^2).',
      },
      {
        title: '3. Square and add to eliminate m',
        body: 'Square both equations and add: (y^2 - 2mxy + m^2 x^2) + (m^2 y^2 + 2mxy + x^2) = (a^2 m^2 + b^2) + (a^2 + b^2 m^2). The cross-terms -2mxy and +2mxy cancel identically, yielding (1 + m^2)(x^2 + y^2) = (1 + m^2)(a^2 + b^2). Dividing by 1 + m^2 > 0 gives x^2 + y^2 = a^2 + b^2.',
      },
      {
        title: '4. Axis-aligned edge case',
        body: 'When m = 0 (horizontal and vertical tangents y = +-b, x = +-a), the four intersections are (+-a, +-b), which also satisfy x^2 + y^2 = a^2 + b^2. Thus the entire locus is the circle x^2 + y^2 = a^2 + b^2.',
      },
    ],
    qed: 'Perpendicular tangents to the ellipse intersect precisely on x^2 + y^2 = a^2 + b^2.',
  },
  hyperbola_rectangular_orthocenter: {
    title: 'Orthocenter Closure on xy = k^2 and Concyclicity',
    steps: [
      {
        title: '1. Parametrize vertices and chord slopes',
        body: 'By rotating axes 45° and scaling, write any rectangular hyperbola as xy = k^2 (k > 0) and parametrize points by P(t) = (kt, k/t) for t != 0. Let A, B, C have distinct parameters a, b, c. The slope of chord AB is (k/b - k/a) / (kb - ka) = -1 / (ab).',
      },
      {
        title: '2. Construct the altitude from C',
        body: 'Because the altitude from C is perpendicular to AB, its slope is +ab. Its equation is y - k/c = ab(x - kc). Test the candidate point H(-k/(abc), -k*abc), which visibly lies on xy = k^2: LHS = -k*abc - k/c = -k(abc + 1/c); RHS = ab(-k/(abc) - kc) = -k(1/c + abc). They match identically.',
      },
      {
        title: '3. Symmetry locks H as the orthocenter',
        body: 'Because H(-k/(abc), -k*abc) is completely symmetric in a, b, and c, it lies on all three altitudes simultaneously. Hence H is the orthocenter of triangle ABC and lies on xy = k^2 (with parameter product a*b*c*t_H = -1).',
      },
      {
        title: '4. Center lies on the nine-point circle',
        body: 'By the exact same parameter check, substituting (kt, k/t) into x^2 + y^2 + 2gx + 2fy + c = 0 yields k^2 t^4 + 2gkt^3 + ct^2 + 2fkt + k^2 = 0, so four points are concyclic iff t1*t2*t3*t4 = +1. Since the reflection -H through center O has parameter -t_H = +1/(abc), point -H lies on circumcircle (ABC). By homothety centered at H with factor 1/2, the center O = mid(H, -H) maps straight onto the nine-point circle of triangle ABC.',
      },
    ],
    qed: 'H lies on the rectangular hyperbola, and its center O lies on the nine-point circle of ABC.',
  },
  hyperbola_asymptote_intercepts: {
    title: 'Tangent Bisection, Constant Area ab, and Equal Outer Segments',
    steps: [
      {
        title: '1. Switch to asymptote coordinates xy = k^2',
        body: 'For the hyperbola x^2/a^2 - y^2/b^2 = 1, apply the linear map to asymptote coordinates (u, v) = (x/a - y/b, x/a + y/b), where the curve becomes uv = 1 and the asymptotes are u = 0, v = 0. Note that the Jacobian determinant scales every area by |det| = 2 / (ab).',
      },
      {
        title: '2. Tangent bisection and constant area',
        body: 'At any point P(t, 1/t) on uv = 1, the tangent line is v + u/t^2 = 2/t (check: u = t gives v = 1/t and slope -1/t^2 matches d(1/u)/du). It intercepts the axes (asymptotes) at A(2t, 0) and B(0, 2/t). Immediately mid(A, B) = (t, 1/t) = P (affine-invariant bisection). The triangle area in (u, v)-space is (1/2) * |2t| * |2/t| = 2. Dividing by the area scale 2/(ab) gives Area(triangle OAB) = ab in original Euclidean coordinates.',
      },
      {
        title: '3. Equal outer secant segments',
        body: 'For any secant through P(t1, 1/t1) and Q(t2, 1/t2) on uv = 1, the chord equation is u + t1*t2*v = t1 + t2. It meets the asymptotes at R(t1 + t2, 0) and S(0, (t1 + t2)/(t1*t2)). Computing midpoints gives mid(R, S) = ((t1 + t2)/2, (t1 + t2)/(2*t1*t2)) = mid(P, Q). Since affine maps preserve midpoints, segments PQ and RS share the exact same midpoint in Euclidean space, forcing RP = QS.',
      },
    ],
    qed: 'Every tangent is bisected at P with area ab, and every secant satisfies RP = QS.',
  },
  conic_unified_focus_directrix: {
    title: 'Polar Equation r = l / (1 + e cos theta) and Harmonic Focal Chords',
    steps: [
      {
        title: '1. Derive the polar equation from PF = e * d(P, d)',
        body: 'Place the focus F at the origin (pole) and let the directrix d be the vertical line x = k > 0. The semi-latus rectum l is the distance from F to the curve when theta = pi/2, so l = e * k. For a point with signed polar coordinates (r, theta) lying on the same side of d as F (so r > 0), the distance to d is k - r*cos(theta), giving r = e(k - r*cos(theta)) = l - e*r*cos(theta) and hence r = l / (1 + e*cos(theta)). For the opposite branch of a hyperbola (e > 1), the point sits at distance |r| > 0 along angle theta + pi, where the distance to d is r*cos(theta) - k; substituting into |r| = e(r*cos(theta) - k) yields the exact same signed formula r = l / (1 + e*cos(theta)) with r < 0.',
      },
      {
        title: '2. Harmonic sum for any focal chord PQ',
        body: 'A chord PQ passing through F has endpoints at signed polar radii r1 = l / (1 + e*cos(theta)) and r2 = l / (1 + e*cos(theta + pi)) = l / (1 - e*cos(theta)). Taking reciprocals and adding cancels e*cos(theta) identically: 1/r1 + 1/r2 = (1 + e*cos(theta) + 1 - e*cos(theta)) / l = 2/l. When both endpoints lie on the same branch as F (always true for ellipses, parabolas, and hyperbola chords with |cos(theta)| < 1/e), both r1 and r2 are positive, so 1/FP + 1/FQ = 2/l. When a hyperbola chord crosses both branches (|cos(theta)| > 1/e), r1 and r2 have opposite signs and F lies outside segment PQ, so in unsigned distances |1/FP - 1/FQ| = 2/l.',
      },
      {
        title: '3. Identify l = b^2/a for central conics',
        body: 'For an ellipse x^2/a^2 + y^2/b^2 = 1, set x = c (at focus F) to get y^2 = b^2(1 - c^2/a^2) = b^4/a^2, so l = |y| = b^2/a. The exact same substitution in x^2/a^2 - y^2/b^2 = 1 gives l = b^2/a. For y^2 = 4ax, setting x = a gives l = 2a.',
      },
    ],
    qed: '1/r1 + 1/r2 = 2/l holds universally in signed polar radii; in unsigned distances, 1/FP + 1/FQ = 2/l holds when F lies on segment PQ, and |1/FP - 1/FQ| = 2/l holds for a hyperbola chord joining both branches.',
  },
  conic_T_S1_polar_toolkit: {
    title: 'Unified Proof of T = 0, T = S1, and S * S1 = T^2',
    steps: [
      {
        title: '1. Matrix form and Taylor expansion along a line',
        body: 'Write any conic in homogeneous coordinates X = (x, y, 1)^T as S(X) = X^T M X = 0, where M is a symmetric 3x3 matrix. Notice the bilinear form is exactly T(X, P) = X^T M P, and S1 = P^T M P. For any second point Q, parameterize line PQ as X(t) = P + t(Q - P). Expanding X(t)^T M X(t) using symmetry of M gives S(X(t)) = S(P) + 2t (T(P, Q) - S(P)) + t^2 (S(Q) - 2T(P, Q) + S(P)).',
      },
      {
        title: '2. Chord with midpoint P => T = S1',
        body: 'Write a line through P(x1, y1) as P + s*v (direction v = (dx, dy, 0)^T). Then S(P + s*v) = (v^T M v) s^2 + 2(P^T M v) s + S1 = 0. Point P is the midpoint of the chord iff the two roots satisfy s1 + s2 = 0 <=> P^T M v = 0. Writing v = X - P gives X^T M P - P^T M P = 0, i.e., T = S1.',
      },
      {
        title: '3. Pair of tangents => S * S1 = T^2',
        body: 'Line PX is tangent to S = 0 iff the quadratic (v^T M v) s^2 + 2(P^T M v) s + S1 = 0 has a double root (zero discriminant): (P^T M v)^2 = (v^T M v) S1. Substituting v = X - P gives (T - S1)^2 = (S - 2T + S1) S1. Expanding both sides: T^2 - 2T*S1 + S1^2 = S*S1 - 2T*S1 + S1^2. Canceling -2T*S1 + S1^2 yields the exact equation T^2 = S * S1.',
      },
      {
        title: '4. Polar and chord of contact => T = 0',
        body: 'When X lies on the conic (S = 0) and PX is tangent, step 3 immediately forces T^2 = 0, i.e., T = 0. Therefore both tangency points from P satisfy the linear equation T = 0, proving T = 0 is the chord of contact (and more generally the polar of P).',
      },
    ],
    qed: 'All three toolkit formulas — T = 0, T = S1, and S * S1 = T^2 — fall out of one quadratic discriminant.',
  },
  proj_carnot_ceva_menelaus: {
    title: 'Carnot\'s Six-Point Conic Theorem',
    steps: [
      {
        title: '1. Apply Newton\'s Power Ratio at each vertex',
        body: 'Suppose a conic S(x, y) = A x^2 + B xy + C y^2 + D x + E y + F = 0 cuts sides BC, CA, AB at (D, D\'), (E, E\'), (F, F\') respectively. For any unit direction u, substituting P + t*u into S = 0 yields leading coefficient Q(u) = A u_x^2 + B u_x u_y + C u_y^2 (independent of P) and constant term S(P). By Vieta, the directed product satisfies PA * PB = S(P) / Q(u).',
      },
      {
        title: '2. Compute the three vertex ratios',
        body: 'Apply this identity at B, C, and A using the unit directions u_a (along BC), u_b (along CA), and u_c (along AB): (BD * BD\') / (BF * BF\') = Q(u_c) / Q(u_a); (CE * CE\') / (CD * CD\') = Q(u_a) / Q(u_b); and (AF * AF\') / (AE * AE\') = Q(u_b) / Q(u_c).',
      },
      {
        title: '3. Telescope all Q-factors to +1',
        body: 'Multiply all three equations together. Every Q-factor cancels cleanly: (Q(u_c)/Q(u_a)) * (Q(u_a)/Q(u_b)) * (Q(u_b)/Q(u_c)) = +1. Rearranging gives ((BD*BD\')/(CD*CD\')) * ((CE*CE\')/(AE*AE\')) * ((AF*AF\')/(BF*BF\')) = +1.',
      },
      {
        title: '4. Converse via five-point uniqueness',
        body: 'Conversely, suppose six points satisfy the +1 relation. Pass the unique conic through the five points D, D\', E, E\', F. Let it meet line AB again at F\'\'. By the forward theorem, F\'\' satisfies the same ratio relation as F\', forcing AF\' / BF\' = AF\'\' / BF\'\' (directed lengths). Hence F\'\' = F\', so all six points lie on a single conic.',
      },
    ],
    qed: 'Six points on the sidelines of triangle ABC lie on a conic iff the directed Carnot product equals +1.',
  },
  tri_inconic_foci_isogonal: {
    title: 'Foci of Any Inconic Are Isogonal Conjugates',
    steps: [
      {
        title: '1. Apply Poncelet\'s Tangent-Pair Theorem at all three vertices',
        body: 'Let an ellipse or hyperbola with foci F1, F2 be tangent to sidelines BC, CA, AB of triangle ABC. From vertex A, lines AB and AC are two tangents to the conic. By Poncelet\'s Tangent-Pair Theorem, rays AF1 and AF2 are isogonal conjugates in angle BAC: angle BAF1 = angle F2AC (directed modulo pi).',
      },
      {
        title: '2. Repeat at B and C',
        body: 'Applying the exact same argument at vertices B and C gives angle CBF1 = angle F2BA and angle ACF1 = angle F2CB. By definition, F1 and F2 are isogonal conjugates with respect to triangle ABC.',
      },
      {
        title: '3. Prove the converse and locate the auxiliary circle',
        body: 'Conversely, let F1 and F2 be any pair of isogonal conjugates (not on the sidelines or circumcircle). Reflect F1 across BC, CA, AB to obtain R_a, R_b, R_c. By reflection across AB and AC, AR_c = AF1 = AR_b. By isogonality at A, angle (AB, AF1) = angle (AF2, AC) and angle (AF1, AC) = angle (AB, AF2). Hence angle (AR_c, AF2) = angle (AR_c, AB) + angle (AB, AF2) = angle (AB, AF1) + angle (AB, AF2) = angle (AF1, AC) + angle (AF2, AC) = angle (AF2, AC) + angle (AC, AR_b) = angle (AF2, AR_b) = angle (AB, AC) (mod pi). Thus cos(angle R_c A F2) = cos(angle R_b A F2) holds for every position in the plane, and the Law of Cosines gives F2 R_b = F2 R_c. Repeating at B yields F2 R_a = F2 R_b = F2 R_c (denote this common radius by 2a). Under homothety centered at F1 with factor 1/2, circle(F2, 2a) maps to the pedal circle of F1, which passes through all three pedal feet of F1 on BC, CA, AB (and by symmetry, the three feet of F2).',
      },
      {
        title: '4. Build the inconic from its auxiliary circle',
        body: 'Take the unique conic with foci F1, F2 and major semi-axis a (ellipse if F2 R_a > F1 F2, hyperbola if F2 R_a < F1 F2). Since the reflections of F1 across sidelines BC, CA, AB all lie on circle(F2, 2a), the focal reflection circle theorem forces all three sidelines to be strictly tangent to this conic.',
      },
    ],
    qed: 'Every pair of isogonal conjugates (F1, F2) is the focal pair of a unique inconic whose auxiliary circle is their common pedal circle.',
  },
};
