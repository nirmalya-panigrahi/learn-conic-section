import type { ExpandedConceptNotes } from './types';

export const PARABOLA_NOTES: Record<string, ExpandedConceptNotes> = {
  parabola_focus_directrix_reflection: {
    key_invariants: [
      'Optical reflection law: at any point P on a parabola with focus F, the tangent line bisects the angle between the focal segment FP and the ray through P parallel to the axis of symmetry. Incoming rays parallel to the axis bounce straight through F.',
      'Constant subnormal (2a): for y^2 = 4ax, the normal at P(a*t^2, 2a*t) meets the axis at (a*t^2 + 2a, 0), so the signed distance from the x-projection of P to the normal foot (the subnormal) is ALWAYS exactly 2a, completely independent of P.',
      'Subtangent bisection: the tangent at P(a*t^2, 2a*t) meets the axis at (-a*t^2, 0), so the vertex O(0, 0) is always the exact midpoint between the tangent intercept and the projection of P onto the axis (subtangent = 2a*t^2).',
      'Focus reflection onto directrix: reflecting the focus F(a, 0) across any tangent yields the point (-a, 2a*t) lying directly on the directrix x = -a, at the exact same y-coordinate as P.',
    ],
    proof_techniques: [
      'Synthetic proof of reflection: drop the perpendicular PD from P to the directrix. By definition of the parabola, PF = PD, so triangle FPD is isosceles. The perpendicular bisector of FD passes through P and meets no other point of the parabola (for any other point Q on that line, QF = QD > dist(Q, directrix)), proving it IS the tangent and bisects angle FPD!',
      'Using the isosceles triangle FPD immediately gives the reflection property: reflecting F across the tangent lands directly at D on the directrix, and the pedal foot of F on the tangent is the midpoint of FD (which lies on the vertex tangent x = 0).',
    ],
    common_pitfalls: [
      'Do not confuse the subtangent (which varies as 2x = 2a*t^2) with the subnormal (which is strictly constant and equal to 2a, half the latus rectum).',
      'The focal radius equals x_P + a only for the standard parabola y^2 = 4ax opening right with vertex at the origin; for general parabolas, always use PF = dist(P, directrix).',
    ],
    degenerate_limits: [
      'At the vertex P(0, 0), the tangent is vertical (x = 0), the normal coincides with the axis, F reflects to (-a, 0) on the directrix, and the subtangent collapses to 0 while the subnormal stays 2a.',
      'As t -> infinity, the tangent slope 1/t -> 0, meaning far-out tangents become nearly parallel to the axis of symmetry.',
    ],
    olympiad_use: [
      'The single fastest synthetic lemma on parabola problems is replacing PF with PD (perpendicular to directrix): that instantly turns distance problems into right-triangle and isosceles-triangle angle chasing.',
      'Because FD is bisected perpendicularly by the tangent, any point T on the tangent satisfies TF = TD — a constant shortcut for proving equal lengths and circumcircles.',
    ],
    problem_archetypes: [
      'Prove two lines or angles around a parabola tangent are equal using the isosceles reflection triangle FPD.',
      'Show a point on the axis is equidistant from F and P (since the tangent cuts the axis at (-a*t^2, 0), FT = a + a*t^2 = FP — triangle TFP is isosceles!).',
    ],
  },
  parabola_fregier_focal_chord: {
    key_invariants: [
      'Focal chord parameter relation: for y^2 = 4ax, the chord joining P(a*t1^2, 2a*t1) and Q(a*t2^2, 2a*t2) passes through the focus F(a, 0) iff t1 * t2 = -1. This gives the tangent slopes (1/t1) * (1/t2) = -1, proving tangents at P and Q are perpendicular.',
      'Directrix intersection T: the tangents at P and Q intersect at T(a*t1*t2, a*(t1 + t2)). For a focal chord (t1*t2 = -1), T lies on the directrix x = -a, and the vector FT is perpendicular to the focal chord PQ.',
      'Harmonic focal-length invariant: the semi-latus rectum l = 2a is the harmonic mean of the two focal radii FP and FQ, expressed cleanly as 1/FP + 1/FQ = 2/l = 1/a. (Since FP = a(1 + t1^2) and FQ = a(1 + 1/t1^2), their reciprocals sum directly to 1/a.)',
      'Fregier point theorem: fix any point P(x0, y0) on y^2 = 4ax. Every chord AB of the parabola that subtends a right angle at P (angle APB = 90°) passes through the fixed Fregier point R = (x0 + 4a, -y0), which lies on the normal at P.',
    ],
    proof_techniques: [
      'Chord equation via Vieta: the chord joining t1 and t2 has equation (t1 + t2)*y = 2x + 2a*t1*t2. Plugging in (a, 0) gives 2a + 2a*t1*t2 = 0, immediately forcing t1*t2 = -1.',
      'Right-angle-at-P proof: the slope of chord PA is 2 / (t + t1) and of PB is 2 / (t + t2). Perpendicularity means product of slopes = -1, which rearranges directly to (t + t1)(t + t2) = -4, i.e., t1*t2 + t*(t1 + t2) = -(t^2 + 4). Plugging this linear relation into the chord equation (t1 + t2)*y = 2x + 2a*t1*t2 forces every such chord through (a*t^2 + 4a, -2a*t) = (x0 + 4a, -y0)!',
    ],
    common_pitfalls: [
      'Do not mix up the focal-chord condition (t1*t2 = -1) with the right-angle-at-vertex condition (t1*t2 = -4). At the vertex t = 0, Fregier gives (0 + 4a, 0) = (4a, 0), and indeed chords subtending 90° at the vertex satisfy t1*t2 = -4.',
      'The explicit formula (x0 + 4a, -y0) depends on the standard orientation y^2 = 4ax. Geometrically, it says move 4a along the axis direction and negate the perpendicular distance (equivalently, travel along the normal at P).',
    ],
    degenerate_limits: [
      'Latus rectum endpoints (t1 = 1, t2 = -1): the focal chord is vertical (x = a), tangents meet on the axis at T(-a, 0), and FP = FQ = 2a satisfies 1/(2a) + 1/(2a) = 1/a.',
      'At the vertex P(0, 0): the Fregier point is (4a, 0), which is once the latus rectum from the vertex (distance 4a, equal to the full latus rectum length 4a).',
    ],
    olympiad_use: [
      'Any time a parabola problem mentions a focal chord, write t1*t2 = -1 immediately — it unlocks perpendicular tangents on the directrix, FT perp PQ, and the circle on diameter PQ being tangent to the directrix!',
      'Notice the bonus circle lemma: the circle with diameter equal to a focal chord PQ is tangent to the directrix at T (since T is the midpoint\'s projection onto the directrix and FP + FQ = PQ = 2 * dist(mid(PQ), directrix)).',
    ],
    problem_archetypes: [
      'Prove the circle on any focal chord PQ as diameter touches the directrix (while the circle on FP as diameter touches the vertex tangent!).',
      'Prove a family of chords subtending 90° at a fixed point on a parabola is concurrent (Fregier point).',
    ],
  },
  parabola_faure_lambert: {
    key_invariants: [
      'Lambert circumcircle theorem: for ANY three tangents to a parabola forming a triangle T1T2T3, the circumcircle (T1T2T3) ALWAYS passes through the focus F.',
      'Directrix orthocenter theorem: the orthocenter H of any triangle formed by three tangents to a parabola ALWAYS lies on the directrix of the parabola.',
      'Explicit intersection coordinates: tangents at parameters t1, t2, t3 meet pairwise at T_ij = (a*t_i*t_j, a*(t_i + t_j)). The focus F lies on their circumcircle because the Simson line of F with respect to triangle T1T2T3 is the vertex tangent.',
    ],
    proof_techniques: [
      'Cleanest synthetic proof of Lambert: drop perpendiculars from F to all three tangents. Each pedal foot is the midpoint of F and the reflection of F across that tangent (which lies on the directrix!). By mid-segment homothety (F, 1/2), all three feet lie on the vertex tangent (midline between F and directrix). By the converse of Simson\'s line theorem, since the three pedal feet from F are collinear, F lies on circumcircle (T1T2T3)!',
      'Proof that H lies on the directrix: the Steiner line of F (image of the Simson line under homothety (F, 2)) is the DIRECTRIX itself! Because the Steiner line of any circumcircle point always passes through the orthocenter H, H must lie on the directrix.',
    ],
    common_pitfalls: [
      'Lambert applies to a triangle of THREE TANGENTS (circumscribed triangle), NOT to a triangle of three points inscribed in the parabola.',
      'Do not assume the circumcenter of (T1T2T3) lies on the directrix or axis; only the orthocenter H is constrained to the directrix, and F lies on the circumcircle.',
    ],
    degenerate_limits: [
      'If two of the three tangents are perpendicular, the tangent triangle is right-angled; its orthocenter H is the right-angle vertex itself, which immediately recovers the theorem that perpendicular tangents meet on the directrix!',
      'As two tangents approach coincidence at P, the tangent-triangle circumcircle limits to a circle passing through both F and P that is tangent to the tangent line at P (while the circle on FP as diameter is always tangent to the vertex tangent).',
    ],
    olympiad_use: [
      'Lambert + Steiner line is a dream Olympiad combo: whenever three lines are tangent to a hidden parabola with focus F, you instantly get concyclicity of (F, T1, T2, T3) AND that the orthocenter of T1T2T3 determines the directrix!',
      'Conversely, given a triangle ABC and a point F on its circumcircle (ABC), there is a UNIQUE parabola inscribed in triangle ABC (tangent to all three sidelines) with focus F — its vertex tangent is the Simson line of F, and its directrix is the Steiner line of F!',
    ],
    problem_archetypes: [
      'Prove the circumcircles of four triangles formed by four tangents to a parabola concur at a single point (the focus F — hence Miquel point = focus!).',
      'Locate the focus or directrix of a parabola tangent to three given lines using the circumcircle and orthocenter.',
    ],
  },
  parabola_monge_directrix: {
    key_invariants: [
      'Orthoptic (Monge) locus: the locus of points P from which two perpendicular tangents can be drawn to a parabola is precisely its directrix x = -a.',
      'Focal chord of contact: whenever tangents from P meet at 90°, their chord of contact AB passes directly through the focus F, and PF is perpendicular to AB.',
      'Degenerate director circle: as the eccentricity of an ellipse e -> 1 with center going to infinity while keeping the vertex fixed, the Monge director circle x^2 + y^2 = a^2 + b^2 flattens into the straight line x = -a (the directrix of the parabola).',
    ],
    proof_techniques: [
      'Parametric proof: two tangents at t1 and t2 have slopes 1/t1 and 1/t2. Perpendicularity gives t1*t2 = -1. Their intersection point is T(a*t1*t2, a*(t1 + t2)) = (-a, a*(t1 + t2)), whose x-coordinate is always -a (the directrix).',
      'Synthetic proof via focus reflections: if tangents PA and PB meet at 90°, let F_A and F_B be reflections of F across PA and PB. Both lie on the directrix. Because angle APB = 90° and reflection doubles angles, angle F_A P F_B = 180°, forcing P to lie on segment F_A F_B — i.e., on the directrix!',
    ],
    common_pitfalls: [
      'If P lies strictly on the concave side (inside) of the parabola, zero real tangents can be drawn. On the convex side, the angle between the two tangents is obtuse strictly between the directrix and the parabola, exactly 90° on the directrix, and acute beyond the directrix (farther from the focus).',
    ],
    degenerate_limits: [
      'When P is the directrix-axis intersection (-a, 0), the two tangents touch at the endpoints of the latus rectum (a, 2a) and (a, -2a) with slopes +1 and -1.',
      'As P slides out to infinity along the directrix, one tangent approaches parallelism with the axis (far along the parabola) while the other approaches the vertical vertex tangent.',
    ],
    olympiad_use: [
      'Frequently used in reverse: if two perpendicular lines remain tangent to a family of curves or meet on a fixed line, test whether the line is the directrix of an inscribed parabola.',
      'Provides an instant right triangle proof that the segment PF (from directrix point to focus) is perpendicular to the chord of contact AB.',
    ],
    problem_archetypes: [
      'Find the locus of intersections of perpendicular tangents to a parabola (or prove a point lies on the directrix).',
      'Prove the circle with diameter AB (chord of contact from directrix point P) is tangent to the directrix at P.',
    ],
  },
  parabola_archimedes_midpoints: {
    key_invariants: [
      'Parallel chord midpoint line (diameter): all chords of a fixed slope m have their midpoints lying on a straight line parallel to the axis of symmetry: for y^2 = 4ax, the midpoint locus is the horizontal line y = 2a / m.',
      'Parallel tangent condition: the unique point V\' where this midpoint line meets the parabola has tangent slope equal to m — strictly parallel to the entire family of chords.',
      'Archimedes triangle property: draw a chord AB and let T be the intersection of tangents at A and B. The median TM from T to the midpoint M of AB is strictly parallel to the axis, and the parabola bisects TM at V\' (so TV\' = V\'M)!',
      'Quadrature area law (Archimedes): the area of the parabolic segment bounded by chord AB is exactly 4/3 times the area of the inscribed triangle AV\'B, equivalently 2/3 times the area of the tangent triangle ATB.',
    ],
    proof_techniques: [
      'By Vieta on y^2 = 4ax cut by y = mx + c: m*y^2 - 4a*y + 4a*c = 0, so (y1 + y2) / 2 = 2a / m — independent of c! Thus every chord of slope m has midpoint on y = 2a / m.',
      'In parameters t1, t2: midpoint M = (a*(t1^2 + t2^2)/2, a*(t1 + t2)), tangent intersection T = (a*t1*t2, a*(t1 + t2)), and parabola point V\' = (a*((t1 + t2)/2)^2, a*(t1 + t2)). All three share the EXACT same y-coordinate, and x(V\') = (x(T) + x(M)) / 2 by the algebraic identity ((t1+t2)/2)^2 = (t1*t2 + (t1^2+t2^2)/2) / 2!',
    ],
    common_pitfalls: [
      'The midpoint line is NOT perpendicular to the chords (except for vertical chords where m = infinity and the midpoint line is the axis itself). It is always parallel to the axis.',
      'For the area formula, the ratio is 4/3 of the inscribed triangle AV\'B (where V\' is the midpoint-diameter point, NOT the origin/vertex of the parabola!) and 2/3 of the tangent triangle ATB.',
    ],
    degenerate_limits: [
      'Vertical chords (slope m = infinity): the midpoint line is the axis y = 0, and V\' is the vertex of the parabola.',
      'As chord AB shrinks to a point, V\' approaches the tangency point and TV\' = V\'M = 0.',
    ],
    olympiad_use: [
      'The fact that the median TM of a tangent triangle ATB is parallel to the axis and bisected by the parabola immediately cracks dozens of midpoint, collinearity, and area problems without calculus.',
      'Remember that area(triangle ATB) = a^2 * |t1 - t2|^3 / 2, which depends only on |t1 - t2|!',
    ],
    problem_archetypes: [
      'Prove that the line from the tangent intersection T to the midpoint M of chord AB is parallel to the axis (and bisected by the curve).',
      'Compute the area of a parabolic segment or minimize the area of tangent triangle ATB given a fixed constraint.',
    ],
  },
  parabola_simson_envelope: {
    key_invariants: [
      'Focal pedal line theorem: the foot H of the perpendicular dropped from the focus F(a, 0) to ANY tangent line of y^2 = 4ax lies on the vertex tangent x = 0.',
      'Unified Lambert link: because any three tangents form a triangle whose three pedal feet from F all lie on the straight line x = 0, the converse of Simson\'s theorem forces F onto the circumcircle of the tangent triangle, with the vertex tangent as F\'s Simson line.',
      'Envelope converse: given a fixed point F and a fixed line L (the vertex tangent), the envelope of all lines passing through a moving point H on L perpendicular to segment FH is a parabola with focus F and vertex tangent L!',
    ],
    proof_techniques: [
      'Algebraic check: tangent at t is x - t*y + a*t^2 = 0. The perpendicular from F(a, 0) is t*x + y - a*t = 0. Plugging x = 0 into both gives y = a*t in both equations — so they meet at H(0, a*t) on the vertex tangent!',
      'Synthetic check: reflect F across the tangent to F\' on the directrix x = -a. The foot H is the midpoint of segment FF\', so x(H) = (a + (-a)) / 2 = 0.',
    ],
    common_pitfalls: [
      'The pedal curve is the vertex tangent (x = 0), NOT the directrix (x = -a). The directrix is the reflection locus (homothety factor 2 from F), whereas the vertex tangent is the pedal locus (homothety factor 1 from F).',
      'The envelope characterization requires angle FHP = 90° at the moving point H on L; if the angle is not 90°, you do NOT get a parabola with vertex tangent L.',
    ],
    degenerate_limits: [
      'At the vertex tangent itself, the foot H equals the vertex O(0, 0).',
      'As the tangency point goes to infinity, the tangent approaches horizontal, so H escapes to infinity along the vertical vertex tangent.',
    ],
    olympiad_use: [
      'This right-angle envelope (draw line through H on L perpendicular to FH) is the #1 way parabolas hide inside pure Euclidean Olympiad problems! Whenever you see a fixed point F and a moving right angle with its vertex sliding along a fixed line L, immediately recognize the parabola with focus F and vertex tangent L.',
      'Because any three lines constructed this way are tangent to that same parabola, their circumcircle passes through F and their orthocenter lies on the reflection of L across F!',
    ],
    problem_archetypes: [
      'Paper-folding problems: fold focus F onto points of a fixed line D (directrix); the crease lines envelope the parabola with focus F and directrix D.',
      'Prove a moving line constructed via a right angle on a fixed line stays tangent to a fixed parabola (or find its fixed focus).',
    ],
  },
  parabola_three_tangents_ratio: {
    key_invariants: [
      'Equal tangent-segment ratio (three-tangent theorem): fix two tangents l1, l2 touching a parabola at A and B and meeting at T. Every third tangent meets l1 at X and l2 at Y such that AX / XT = TY / YB (directed ratio).',
      'Parameter identification: if A, B, and the third tangency point C have parameters t1, t2, t3, then the directed ratio equals (t3 - t1) / (t2 - t3) on BOTH lines — meaning X divides AT in the exact same ratio as Y divides TB.',
      'Projective/affine envelope generation: because X -> Y is an affine linear map between lines l1 and l2 sending A -> T and T -> B, the parabola is the exact envelope of the lines XY joining equally spaced subdivision points along segments AT and TB.',
    ],
    proof_techniques: [
      'Direct computation using tangent intersections: T = (a*t1*t2, a*(t1+t2)), X = (a*t1*t3, a*(t1+t3)), Y = (a*t2*t3, a*(t2+t3)). Compare the y-coordinates (affine projection preserves all ratios!): (y(X) - y(A)) / (y(T) - y(X)) = (t3 - t1) / (t2 - t3) = (y(Y) - y(T)) / (y(B) - y(Y)). One line of subtraction!',
      'Geometric proof using triangle areas or Menelaus: this is literally the special case of Brianchon/Chasles-Steiner where the line at infinity is one of the tangents of the parabola!',
    ],
    common_pitfalls: [
      'Watch the order of the vertices in the ratio! It is AX / XT = TY / YB (going A -> X -> T on l1, matched with T -> Y -> B on l2 — NOT TX / XA = TY / YB!).',
      'This exact affine ratio identity holds ONLY for parabolas (because a parabola is tangent to the line at infinity). For ellipses and hyperbolas, the map X -> Y is a general projective homography preserving cross-ratios, NOT simple distance ratios.',
    ],
    degenerate_limits: [
      'When C approaches A (t3 -> t1), X -> A and Y -> T, so AX/XT = 0 = TY/YB.',
      'When C is the midpoint parameter t3 = (t1 + t2) / 2, X is the midpoint of AT, Y is the midpoint of TB, and the line XY is parallel to chord AB (the Archimedes midline!).',
    ],
    olympiad_use: [
      'Whenever three tangents form a triangle around a parabola, remember AX/XT = TY/YB — it immediately solves length-ratio problems and proves the tangent-ratio criterion for a line to touch a parabola.',
      'Combines directly with Lambert\'s theorem: because F lies on the circumcircle (TXY) as well as on (T1T2T3), direct angle chasing establishes the spiral similarity triangle FAX ~ triangle FYB centered at F.',
    ],
    problem_archetypes: [
      'Four tangents to a parabola intersect in pairs; prove segment ratios along the tangents are equal.',
      'Given points X on ray AT and Y on ray TB with AX/XT = TY/YB, prove the circumcircle (TXY) always passes through a fixed point (the focus F of the tangent parabola!).',
    ],
  },
  parabola_tangent_pair_focal: {
    key_invariants: [
      'Equal focal angles: if tangents from an external point P touch a parabola with focus F at A and B, then ray FP is the internal bisector of angle AFB (angle AFP = angle BFP). Equivalently, angle FAP = angle FPB!',
      'Geometric mean focal distance: the focal distance FP is the exact geometric mean of FA and FB: FP^2 = FA * FB.',
      'Direct similarity of focal triangles: combining angle FAP = angle FPB (from the reflection property / equal tangent ratios!) and angle AFP = angle BFP gives the jewel similarity triangle AFP ~ triangle PFB!',
      'Directrix equivalence: P lies on the directrix iff the tangents PA and PB are perpendicular iff chord AB passes through the focus F (A, F, B collinear, angle AFB = 180°).',
    ],
    proof_techniques: [
      'Effortless complex-number proof (putting focus F at 0 and axis along real axis): tangents at t1, t2 are symmetric with FA = a(1+t1^2), FB = a(1+t2^2), and FP = a*sqrt((1+t1^2)(1+t2^2))! Directly squaring gives FP^2 = FA * FB! And evaluating args gives arg(T) = (arg(A) + arg(B)) / 2, proving FP bisects angle AFB!',
      'Pure synthetic proof via focus reflections: reflect F across tangent PA to F_A and across tangent PB to F_B; both lie on the directrix. Since PA and PB are the perpendicular bisectors of FF_A and FF_B, we have PF_A = PF = PF_B, so PA bisects angle F_APF and PB bisects angle FPF_B. Moreover, AF_A and BF_B are both perpendicular to the directrix, so angle F_A F F_B gives the chord-angle chase yielding angle AFP = angle BFP, and the cyclic pedal quadrilateral FH_A P H_B (whose diagonal H_A H_B is the vertex tangent) pairs angle FAP = angle FPB, proving triangle AFP ~ triangle PFB.',
    ],
    common_pitfalls: [
      'Remember that FP^2 = FA * FB holds for a parabola, NOT for an ellipse or hyperbola (on a central conic, the product of distances to the two foci replaces the single focal mean, and the angle equality becomes Poncelet\'s isogonal theorem angle APF1 = angle BPF2 and angle PF1A = angle PF1B).',
      'Watch out for directed angles when A and B are opposite points on the parabola: angle AFP = angle BFP means FP bisects the angle subtended by chord AB at F (which is 180° when P is on the directrix, so FP perp AB).',
    ],
    degenerate_limits: [
      'As P approaches a point A on the parabola, B -> A, so both focal angles go to 0 and FP^2 = FA * FA reduces to FA^2 = FA^2.',
      'When P lies on the directrix (e.g., at the axis-directrix point (-a, 0)), A and B are the latus rectum endpoints: FA = FB = 2a, FP = 2a, angle AFP = angle BFP = 90°.',
    ],
    olympiad_use: [
      'Triangle AFP ~ triangle PFB is one of the most astonishing and useful similarities in all of conic Olympiad geometry — it simultaneously hands you FP^2 = FA * FB, angle AFP = angle BFP, AND angle FAP = angle FPB!',
      'It is the parabola limiting case of Poncelet\'s Tangent-Pair Theorem (with the second focus F2 sent to infinity along the axis).',
    ],
    problem_archetypes: [
      'Prove a point P is the tangent intersection of a parabola by showing angle AFP = angle BFP and FP^2 = FA * FB (spiral similarity sends A -> P and P -> B centered at F!).',
      'Use FP = sqrt(FA * FB) to compute unknown tangent lengths or prove that FP is tangent to the circumcircle of a derived triangle.',
    ],
  },
};
