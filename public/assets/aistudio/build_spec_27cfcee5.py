import json, sys

SRC = "/mnt/user-data/uploads/gemini-code-1797872034032.json"
OUT = "/mnt/user-data/outputs/conics_course_spec_v2.2.json"

base = json.load(open(SRC))
spec = base["app_content_spec"]


def I(id, name, statement, inv, deg, vis, use, diff, pre, cross, tech, pit, arch):
    return {
        "id": id, "name": name, "statement": statement,
        "key_invariants": inv, "degenerate_limits": deg,
        "visual_controls": vis, "olympiad_use": use,
        "difficulty": diff, "prerequisites": pre, "cross_links": cross,
        "proof_techniques": tech, "common_pitfalls": pit,
        "problem_archetypes": arch,
    }

# ---------------------------------------------------------------------------
# 1. CORRECTIONS to v2.1 items (field overrides)
# ---------------------------------------------------------------------------
FIX = {
    "circle_power_radical": {
        "statement": "The radical axis of two non-concentric circles is the locus of points of equal power. Two circles span a coaxal pencil; as conics, all circles pass through the circular points I, J. Concentric circles form the degenerate pencil whose radical axis is the line at infinity.",
    },
    "circle_inversion_apollonius": {
        "statement": "Inversion maps generalized circles (circles and lines) to generalized circles and preserves angles (reversing orientation). Inversion at a limiting point of a non-intersecting coaxal pencil sends the pencil to concentric circles. A and B are inverse points in every Apollonian circle {X : XA/XB = k}.",
        "key_invariants": [
            "A'B' = r^2 * AB / (OA * OB)",
            "the complex cross-ratio is conjugated, so the cross-ratio of four concyclic points (and the modulus in general) is preserved",
            "circles orthogonal to the inversion circle are mapped to themselves",
            "conformal angle preservation (with orientation reversal)"
        ],
    },
    "circle_simson_steiner": {
        "statement": "The feet of perpendiculars from a point P on the circumcircle to the sides of a triangle are collinear (Simson line). The reflections of P in the three sides are also collinear (Steiner line); it is the image of the Simson line under the homothety (P, 2) and passes through the orthocenter H.",
        "key_invariants": [
            "angle between the Simson lines of P and Q equals half the arc PQ",
            "Steiner line passes through H; Simson line bisects PH (its midpoint lies on the nine-point circle)",
            "envelope of all Simson lines is the Steiner deltoid, whose inscribed circle is the nine-point circle",
            "Simson lines of antipodal points are perpendicular and meet on the nine-point circle"
        ],
    },
    "circle_butterfly_miquel": {
        "name": "Butterfly Theorem and Miquel Point",
        "statement": "If M is the midpoint of chord PQ and AB, CD are chords through M, then AD and BC cut PQ at X and Y with MX = MY. Separately, the four lines of a complete quadrilateral have a unique Miquel point, which lies on the circumcircles of all four triangles and is the center of the spiral similarities between them.",
        "key_invariants": [
            "involution on line PQ with center M swapping P<->Q and X<->Y; (P,Q;M,infinity) = -1",
            "Miquel point lies on all four triangle circumcircles",
            "spiral similarity centered at the Miquel point"
        ],
    },
    "parabola_fregier_focal_chord": {
        "name": "Focal Chord Polarity and Fregier's Theorem",
        "statement": "Tangents at the ends of a focal chord are perpendicular and meet on the directrix at a point T with FT perpendicular to the chord. Separately (Fregier): chords of y^2 = 4ax subtending a right angle at P(x0, y0) on the curve all pass through the fixed point (x0 + 4a, -y0), which lies on the normal at P.",
        "key_invariants": [
            "focal chord with parameters t1, t2 satisfies t1*t2 = -1",
            "T lies on the directrix and FT is perpendicular to the chord",
            "Fregier point of P(x0, y0) is (x0 + 4a, -y0)",
            "1/FP + 1/FQ = 2/l with l = 2a"
        ],
        "degenerate_limits": [
            "latus rectum endpoints (T is on the axis)",
            "P at the vertex: Fregier point is (4a, 0)"
        ],
    },
    "parabola_faure_lambert": {
        "degenerate_limits": [
            "two tangents perpendicular: the right angle lies on the directrix, the third tangent is a diameter of the circumcircle, and the chord of contact of the perpendicular pair passes through F"
        ],
        "key_invariants": [
            "F lies on circumcircle(ABC) of the triangle formed by three tangents",
            "reflections of F in the three tangents lie on the directrix, so the Steiner line of F is the directrix and H lies on it"
        ],
    },
    "parabola_simson_envelope": {
        "name": "Focal Pedal Line: Simson Line of the Focus",
        "statement": "The feet of perpendiculars from F to the tangents of a parabola lie on the vertex tangent. Consequently, for any triangle formed by three tangents, F lies on its circumcircle (Lambert) and the Simson line of F is the vertex tangent.",
        "key_invariants": [
            "pedal feet of F on tangents lie on the vertex tangent",
            "Simson line of F with respect to any tangent triangle is the vertex tangent",
            "directrix = image of the vertex tangent under the homothety (F, 2) = locus of reflections of F in tangents"
        ],
    },
    "ellipse_isogonal_focal": {
        "statement": "The tangent at P is the external bisector of angle F1 P F2 (equal angles with PF1 and PF2). The reflection of F1 in any tangent lies on the circle centered at F2 with radius 2a; the feet of perpendiculars from the foci to tangents lie on the auxiliary circle; and the product of the focal distances to any tangent is b^2.",
        "key_invariants": [
            "PF1 + PF2 = 2a",
            "pedal feet of foci on tangents lie on x^2 + y^2 = a^2",
            "d(F1, tangent) * d(F2, tangent) = b^2",
            "reflection of F1 in a tangent lies on circle(F2, 2a), collinear with P and F2"
        ],
    },
    "ellipse_billiards_caustics": {
        "statement": "A billiard path in an ellipse stays tangent to one fixed confocal conic (its caustic): a confocal ellipse if the line of the segment misses the focal segment F1F2, a confocal hyperbola if it crosses F1F2. A path through one focus passes through the other focus after one bounce and converges to the major axis.",
        "key_invariants": [
            "caustic is a confocal conic",
            "reflection law preserves tangency to the caustic",
            "Joachimsthal integral: the signed product d(F1, line) * d(F2, line) is the same for every segment of one orbit"
        ],
        "degenerate_limits": [
            "circular billiard (concentric circle caustic)",
            "orbit through a focus (limit: major axis)",
            "2-periodic orbits along the major and minor axes"
        ],
    },
    "ellipse_joachimsthal_normals": {
        "name": "Four Normals from a Point, Apollonius Hyperbola, and the Evolute",
        "statement": "From a generic point P one can draw up to four normals to an ellipse. Their feet lie on Apollonius's rectangular hyperbola through P and the center O, with asymptotes parallel to the axes. The number of real normals changes (4 <-> 2) exactly when P crosses the evolute.",
        "key_invariants": [
            "feet of the 4 normals lie on a rectangular hyperbola through P and O (axes-parallel asymptotes)",
            "eccentric angles of the feet of concurrent normals satisfy sum(theta_i) = pi (mod 2*pi)",
            "evolute: (a*x)^(2/3) + (b*y)^(2/3) = (a^2 - b^2)^(2/3); 4 real normals inside, 2 outside"
        ],
        "degenerate_limits": [
            "P on the evolute (two normals coalesce)",
            "a = b: every normal passes through the center"
        ],
    },
    "hyperbola_fregier_chord": {
        "name": "Fregier's Theorem on the Hyperbola",
        "statement": "Chords of x^2/a^2 - y^2/b^2 = 1 subtending a right angle at P(x0, y0) on the curve pass through the Fregier point ((a^2+b^2)/(a^2-b^2) * x0, -(a^2+b^2)/(a^2-b^2) * y0), which lies on the normal at P. For a rectangular hyperbola (a = b) this point is at infinity: every chord parallel to the normal at P subtends a right angle at P.",
        "key_invariants": [
            "Fregier point lies on the normal at P",
            "a = b: Fregier point at infinity along the normal",
            "obtained from the ellipse formula by b^2 -> -b^2"
        ],
        "degenerate_limits": [
            "a = b (Fregier point at infinity)",
            "P at a vertex (Fregier point on the transverse axis)"
        ],
    },
}

# ---------------------------------------------------------------------------
# 2. ANNOTATIONS for the 26 existing items
#    (difficulty, prerequisites, cross_links, techniques, pitfalls, archetypes)
# ---------------------------------------------------------------------------
A = {
 "circle_power_radical": (2, [],
    ["circle_inversion_apollonius", "proj_desargues_involution", "circle_monge_dalembert", "proj_newton_power_conic"],
    ["power of a point via similar triangles or coordinates", "radical axis is perpendicular to the line of centers"],
    ["radical axis is the common chord only for intersecting circles", "radical center is undefined when the centers are collinear (axes parallel)"],
    ["prove three lines concur as radical axes", "tangent-length equality problems"]),
 "circle_inversion_apollonius": (3, ["circle_power_radical"],
    ["circle_steiner_porism", "circle_feuerbach_inversion", "cc_circle_tangency_loci", "conic_joukowski_complex"],
    ["invert at a tangency or intersection point to flatten the picture", "use A'B' = r^2*AB/(OA*OB) to convert length conditions"],
    ["inversion does not map centers to centers", "a circle through the center of inversion maps to a line not through it"],
    ["tangent-circle chain problems", "prove tangency by inverting to parallel lines"]),
 "circle_steiner_porism": (4, ["circle_inversion_apollonius"],
    ["ellipse_poncelet_graves", "circle_power_radical"],
    ["invert at a limiting point to make the circles concentric"],
    ["closure for one starting circle implies closure for all (porism); it is not automatic for a given n"],
    ["chains of tangent circles in an annulus", "counting nested tangent configurations"]),
 "circle_pole_polar_brocard": (3, ["circle_power_radical"],
    ["proj_pole_polar_general", "proj_harmonic_complete_quadrilateral", "circle_butterfly_miquel"],
    ["La Hire swap", "self-polar triangle argument"],
    ["the diagonal triangle uses AC, BD and the opposite-side intersections AB&CD, AD&BC", "polar is perpendicular to OP only for circles"],
    ["perpendicularity of lines through diagonal points", "show O is the orthocenter of the diagonal triangle"]),
 "circle_pascal_brianchon": (3, ["circle_pole_polar_brocard"],
    ["proj_pascal_brianchon_general", "circle_simson_steiner"],
    ["choose which vertices coincide to create tangents", "apply Pascal twice on re-ordered hexagons"],
    ["hexagon vertex order matters", "parallel opposite sides put the Pascal point at infinity"],
    ["collinearity of intersection points in cyclic configurations", "concurrency of lines through tangency points"]),
 "circle_simson_steiner": (3, [],
    ["circle_feuerbach_inversion", "parabola_simson_envelope", "hyperbola_rectangular_orthocenter"],
    ["cyclic quadrilaterals formed by feet of perpendiculars", "homothety at P with ratio 2 turns Simson line into Steiner line"],
    ["Simson line exists only for P on the circumcircle", "use directed angles when P moves around the circle"],
    ["collinearity of perpendicular feet", "orthocenter lies on a line of reflections"]),
 "circle_butterfly_miquel": (3, ["circle_power_radical"],
    ["proj_harmonic_complete_quadrilateral", "proj_cross_ratio_chasles_steiner", "proj_desargues_involution"],
    ["involution via the harmonic bundle (P,Q;M,infinity)", "spiral similarity around the Miquel point"],
    ["M must be the midpoint of the chord PQ itself", "Miquel point of a quadrilateral vs of a triangle with a transversal"],
    ["equal-segment proof via butterfly", "concyclic circles of a complete quadrilateral"]),
 "parabola_focus_directrix_reflection": (2, ["conic_unified_focus_directrix"],
    ["parabola_tangent_pair_focal", "ellipse_isogonal_focal", "hyperbola_focal_isogonal", "cc_focal_reflection_circle_unified"],
    ["reflect F in the tangent", "tangent at P bisects angle FPM where M is the foot on the directrix"],
    ["subnormal equals the semi-latus rectum (2a for y^2 = 4ax)", "do not confuse focal distance with directrix distance"],
    ["tangent reflection and directrix incidence", "constant-length (subnormal) problems"]),
 "parabola_fregier_focal_chord": (4, ["parabola_focus_directrix_reflection", "conic_parametrization_toolkit"],
    ["ellipse_fregier_point", "hyperbola_fregier_chord", "conic_unified_focus_directrix"],
    ["parameter pairs: focal chord t1*t2 = -1", "right angle at P: (t + t1)(t + t2) = -4"],
    ["focal-chord condition and right-angle-at-P condition are different relations", "Fregier point (x0+4a, -y0) is for y^2 = 4ax only"],
    ["fixed point for right-angle chords", "harmonic division on focal chords"]),
 "parabola_faure_lambert": (4, ["parabola_focus_directrix_reflection"],
    ["parabola_simson_envelope", "parabola_tangent_pair_focal", "parabola_three_tangents_ratio"],
    ["reflections of F in the three tangents are collinear on the directrix", "F as Miquel point of the four lines (three tangents + a fourth)"],
    ["the triangle is formed by three tangent lines, not by the three contact points"],
    ["prove F is the Miquel point of a complete quadrilateral of tangents", "orthocenter of a tangent triangle lies on the directrix"]),
 "parabola_monge_directrix": (3, ["parabola_focus_directrix_reflection"],
    ["ellipse_director_circle", "hyperbola_director_circle", "parabola_tangent_pair_focal"],
    ["tangent parameters t1*t2 = -1 for perpendicular tangents", "pair-of-tangents equation with A + C = 0"],
    ["the chord of contact of perpendicular tangents is a focal chord", "directrix (parabola) vs director circle (central conics)"],
    ["locus of intersection of perpendicular tangents", "right-angle corner pinned to directrix"]),
 "parabola_archimedes_midpoints": (3, ["parabola_focus_directrix_reflection"],
    ["parabola_three_tangents_ratio", "ellipse_affine_transfer", "proj_pole_polar_general"],
    ["diameter via T = S1", "Archimedes' area exhaustion or integration"],
    ["midpoints of parallel chords are collinear on a line parallel to the axis for every chord direction", "the 4/3 triangle has its apex at the point where the tangent is parallel to the chord"],
    ["midpoints of parallel chords", "area ratios in parabolic segments"]),
 "parabola_simson_envelope": (3, ["parabola_faure_lambert"],
    ["circle_simson_steiner", "cc_focal_reflection_circle_unified"],
    ["pedal feet of F are midpoints of F and its reflections in the tangents", "Simson line of F with respect to the tangent triangle"],
    ["do not confuse the Simson line of F with the Steiner deltoid envelope of a fixed triangle"],
    ["feet from focus to tangents are collinear on the vertex tangent", "reconstruct a parabola from three tangents"]),
 "ellipse_isogonal_focal": (2, ["conic_unified_focus_directrix"],
    ["hyperbola_focal_isogonal", "tri_inconic_foci_isogonal", "cc_focal_reflection_circle_unified"],
    ["reflect F1 over the tangent (image is collinear with P and F2)", "pedal feet on the auxiliary circle"],
    ["ellipse: tangent is the EXTERNAL bisector of angle F1PF2 (hyperbola: internal)", "auxiliary circle has radius a, reflection circle has radius 2a"],
    ["equal-angle statements about tangents", "locus of pedal feet of a focus"]),
 "ellipse_billiards_caustics": (4, ["ellipse_isogonal_focal"],
    ["ellipse_poncelet_graves", "hyperbola_confocal_ivory"],
    ["unfold reflections", "reflect a focus across the tangent or chord"],
    ["segment crossing F1F2 gives a hyperbola caustic, not an ellipse", "trajectories through a focus have no ellipse caustic"],
    ["periodic billiard orbits", "extremal path length via reflection"]),
 "ellipse_joachimsthal_normals": (4, ["conic_parametrization_toolkit", "ellipse_isogonal_focal"],
    ["hyperbola_apollonius_normals", "cc_concyclic_criteria_osculating", "proj_newton_power_conic"],
    ["normal equation in z = e^(i*theta) gives a quartic; use Vieta", "intersect with the rectangular hyperbola of Apollonius"],
    ["concurrent normals give sum(theta) = pi, concyclic points give sum(theta) = 0 (mod 2*pi); do not mix them", "the real-normal count changes only across the evolute"],
    ["count real normals through P", "concurrency conditions for four normals"]),
 "ellipse_poncelet_graves": (5, ["circle_steiner_porism", "ellipse_isogonal_focal"],
    ["ellipse_billiards_caustics", "circle_steiner_porism"],
    ["Cayley closure criterion", "string construction for Graves's theorem"],
    ["Poncelet closure is a property of the pair of conics, not of one polygon", "Graves requires confocal ellipses"],
    ["closure invariance of polygons", "constant perimeter excess"]),
 "ellipse_director_circle": (2, ["conic_T_S1_polar_toolkit"],
    ["parabola_monge_directrix", "hyperbola_director_circle"],
    ["pair of tangents SS1 = T^2 with A + C = 0", "support function: h(phi)^2 + h(phi + pi/2)^2 = a^2 + b^2"],
    ["director circle is the orthoptic circle of radius sqrt(a^2 + b^2)", "for hyperbolas the radius^2 is a^2 - b^2 (sign flips)"],
    ["locus of intersection of perpendicular tangents", "bounding rectangle corners lie on the director circle"]),
 "ellipse_conjugate_diameters": (3, ["ellipse_affine_transfer"],
    ["ellipse_steiner_marden", "proj_pole_polar_general"],
    ["affine map from the circle: perpendicular diameters <-> conjugate diameters", "parametrize as (a*cos t, b*sin t) and (-a*sin t, b*cos t)"],
    ["conjugate does not mean perpendicular (except for the axes)", "a'^2 + b'^2 = a^2 + b^2 is for semi-conjugate lengths"],
    ["fixed-area parallelogram", "midpoints of parallel chords"]),
 "ellipse_steiner_marden": (5, ["ellipse_affine_transfer", "ellipse_conjugate_diameters"],
    ["tri_named_inconics", "tri_inconic_foci_isogonal", "conic_joukowski_complex"],
    ["affine map to an equilateral triangle (inellipse becomes incircle)", "complex polynomial p(z) = (z-a)(z-b)(z-c) and p'(z)"],
    ["Marden gives the foci exactly (roots of p'); Gauss-Lucas alone only places them in the convex hull"],
    ["locate foci of the Steiner inellipse", "area ratio Steiner inellipse : triangle"]),
 "hyperbola_rectangular_orthocenter": (4, ["conic_general_equation_classification"],
    ["hyperbola_rectangular_characterizations", "tri_named_circumconics", "circle_simson_steiner"],
    ["parameters on xy = k^2: orthocenter of (a,b,c) is -1/(abc)", "perpendicular chords give slope product -1"],
    ["the theorem is for rectangular hyperbolas only", "if the triangle is right-angled, H is the right-angle vertex"],
    ["orthocenter lies on the circumconic", "center lies on the nine-point circle"]),
 "hyperbola_apollonius_normals": (4, ["ellipse_joachimsthal_normals"],
    ["hyperbola_rectangular_characterizations", "cc_concyclic_criteria_osculating"],
    ["normals through P as a quartic in the parameter", "feet on a rectangular hyperbola through P and the center"],
    ["conjugate hyperbolas share asymptotes, not foci", "number of real normals depends on the position of P relative to the evolute"],
    ["count normals through a point", "conditions for four concurrent normals"]),
 "hyperbola_asymptote_intercepts": (3, ["conic_parametrization_toolkit"],
    ["ext_pell_vieta_rational_points", "hyperbola_rectangular_characterizations"],
    ["on xy = k^2 the tangent x + t^2*y = 2kt has intercepts (2kt, 0) and (0, 2k/t), area 2k^2", "equal outer segments of a secant between curve and asymptotes"],
    ["the constant area is ab for general a, b (2k^2 when xy = k^2)", "equal outer segments need the same secant line"],
    ["tangent segment bisected by the contact point", "constant-area triangles with asymptotes"]),
 "hyperbola_fregier_chord": (4, ["ellipse_fregier_point", "parabola_fregier_focal_chord"],
    ["hyperbola_rectangular_characterizations"],
    ["same homogenization as the ellipse with b^2 -> -b^2"],
    ["Fregier point is at infinity when a = b", "endpoints may lie on different branches"],
    ["concurrency of right-angle chords"]),
 "hyperbola_confocal_ivory": (5, ["ellipse_isogonal_focal", "hyperbola_focal_isogonal"],
    ["conic_joukowski_complex", "ellipse_billiards_caustics"],
    ["tangent to the ellipse is the external bisector, tangent to the hyperbola the internal bisector, hence perpendicular", "elliptic coordinates / Joukowski map"],
    ["confocal means shared foci, not shared eccentricity", "Ivory needs two confocal ellipses and two confocal hyperbolas forming the cell"],
    ["orthogonal trajectories", "equal diagonals in confocal cells"]),
 "hyperbola_director_circle": (2, ["ellipse_director_circle"],
    ["parabola_monge_directrix"],
    ["pair of tangents SS1 = T^2 with A + C = 0 and b^2 -> -b^2"],
    ["a <= b gives no real director circle", "at a = b the only perpendicular tangent pair is the asymptote pair"],
    ["existence of perpendicular tangents"]),
 "hyperbola_focal_isogonal": (2, ["conic_unified_focus_directrix"],
    ["ellipse_isogonal_focal", "cc_focal_reflection_circle_unified", "tri_inconic_foci_isogonal"],
    ["reflect F1 over the tangent; image lies on circle(F2, 2a)"],
    ["hyperbola: tangent is the INTERNAL bisector (ellipse: external)", "feet of focal perpendiculars to the asymptotes also lie on the auxiliary circle"],
    ["angle bisector at P", "pedal feet on the auxiliary circle"]),
}

# invariants to append (not replace)
APPEND_INV = {
    "hyperbola_apollonius_normals": ["on xy = k^2: normals at t1..t4 are concurrent iff e2(t1..t4) = 0 and t1*t2*t3*t4 = -1"],
}

# ---------------------------------------------------------------------------
# 3. NEW ITEMS
# ---------------------------------------------------------------------------
foundations = {
 "id": "foundations", "title": "Foundations: Unified Theory and Toolkits",
 "olympiad_role": "Common language for all conics: one definition, one parametrization kit, one polar-form kit, one classification test",
 "items": [
  I("conic_unified_focus_directrix",
    "Focus-Directrix-Eccentricity Unification, Latus Rectum, and Dandelin Spheres",
    "Every non-degenerate conic is the locus PF = e * d(P, directrix); the directrix is the polar of the focus. For any chord PQ through F, the tangents at P and Q meet on the directrix at a point T with FT perpendicular to PQ, and 1/FP + 1/FQ = 2/l, where l is the semi-latus rectum.",
    ["e = c/a for ellipse and hyperbola, e = 1 for parabola",
     "polar equation r = l/(1 + e*cos(theta)), l = b^2/a for central conics, l = 2a for y^2 = 4ax",
     "1/FP + 1/FQ = 2/l for every focal chord",
     "directrix is the polar of the focus"],
    ["e -> 0 with fixed l: directrix recedes to infinity, circle centered at F", "e = 1: parabola"],
    ["eccentricity_slider_morph", "dandelin_sphere_3d_section_view", "focal_chord_tilt_slider", "directrix_pole_polar_toggle"],
    ["replace distance to focus by (linear) distance to directrix", "focal-chord ratio and bisector-at-focus lemmas"],
    2, [], ["parabola_fregier_focal_chord", "proj_pole_polar_general", "ellipse_isogonal_focal", "hyperbola_focal_isogonal", "proj_polar_reciprocation_focus"],
    ["polar-equation computation", "Dandelin spheres (equal tangent lengths)", "pole-polar (La Hire)"],
    ["using l = b^2/a for the parabola", "forgetting the second focus/directrix of an ellipse or hyperbola"],
    ["focal-chord reciprocal sums", "locus defined by a ratio of distances to a point and a line"]),
  I("conic_parametrization_toolkit",
    "Parametrization Toolkit: Eccentric Angle, t-parameter, and Rational Forms",
    "Standard parametrizations turn incidence into Vieta relations: parabola (a*t^2, 2a*t); ellipse (a*cos(theta), b*sin(theta)); hyperbola (a*sec(theta), b*tan(theta)) or ((a/2)(t + 1/t), (b/2)(t - 1/t)); rectangular hyperbola (k*t, k/t). Chord, tangent and normal equations are symmetric in the parameters of the endpoints.",
    ["parabola y^2 = 4ax: chord(t1,t2): 2x - (t1+t2)*y + 2a*t1*t2 = 0; tangent(t): x - t*y + a*t^2 = 0",
     "ellipse chord(alpha,beta): (x/a)*cos((alpha+beta)/2) + (y/b)*sin((alpha+beta)/2) = cos((alpha-beta)/2)",
     "xy = k^2: chord(t1,t2): x + t1*t2*y = k*(t1+t2); tangent(t): x + t^2*y = 2kt",
     "a line meets the conic at points whose parameters are roots of a quadratic (use t = tan(theta/2) for the ellipse), so incidence reduces to Vieta"],
    ["t1 -> t2 turns a chord into a tangent", "t -> infinity or t -> 0 gives points at infinity (asymptotic directions of xy = k^2)"],
    ["parameter_slider_pair", "chord_tangent_equation_readout", "vieta_sum_product_badges"],
    ["bashing with symmetric structure instead of raw coordinates", "collinearity/concurrency via symmetric functions of parameters"],
    2, [], ["conic_T_S1_polar_toolkit", "cc_concyclic_criteria_osculating", "hyperbola_rectangular_characterizations", "parabola_fregier_focal_chord"],
    ["Vieta on parameter polynomials", "choose the parameter so the condition becomes a sum or product"],
    ["mixing a-based and k-based formulas for hyperbolas", "dropping the tangent case t1 = t2 when specializing chord formulas"],
    ["prove three chords concurrent by exhibiting a common point", "locus of the midpoint of a chord with a prescribed parameter relation"]),
  I("conic_T_S1_polar_toolkit",
    "Polar-Form Toolkit: T = 0, T = S1, SS1 = T^2",
    "For a conic S = 0 and a point P(x1, y1): the polar of P (the tangent if P is on S) is T = 0; the chord with midpoint P is T = S1; the pair of tangents from P is S*S1 = T^2.",
    ["La Hire: P on the polar of Q iff Q on the polar of P (T is symmetric)",
     "chord of contact of the tangents from P is the polar of P",
     "the center is the pole of the line at infinity"],
    ["P on S: T = 0 becomes the tangent", "P at the center: T = S1 has no unique chord", "P at infinity: polar is the conjugate diameter"],
    ["draggable_point_P_with_polar", "chord_of_midpoint_toggle", "tangent_pair_SS1_overlay"],
    ["tangents, chords of contact, midpoint chords without solving quadratics", "concurrency from linearity of T in (x1, y1)"],
    2, [], ["proj_pole_polar_general", "conic_parametrization_toolkit", "ellipse_director_circle"],
    ["linear-in-P structure of T", "pencil sums S + lambda*T"],
    ["T = S1 describes the chord with midpoint P, not an arbitrary chord through P", "S*S1 = T^2 is a degenerate quadratic: factor it to separate the two tangents"],
    ["locus of midpoints of chords through a fixed point", "locus of points with perpendicular tangents via SS1 = T^2"]),
  I("conic_general_equation_classification",
    "General Conic: Five-Point Determination, Discriminant, and Special-Case Tests",
    "The general conic A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0 is determined by five points. Its type is read from B^2 - 4AC; it is a circle iff A = C and B = 0 (through the circular points), a rectangular hyperbola iff A + C = 0, and a parabola iff B^2 = 4AC.",
    ["B^2 - 4AC < 0 ellipse, = 0 parabola, > 0 hyperbola (non-degenerate case)",
     "A + C and B^2 - 4AC are rotation invariants",
     "5 points in general position give a unique conic; 4 points give a one-parameter pencil",
     "3x3 determinant = 0 iff the conic is degenerate (line pair)"],
    ["determinant 0: line pair, double line, or point", "A + C = 0 with determinant 0: pair of perpendicular lines"],
    ["five_point_conic_builder", "discriminant_phase_diagram", "degenerate_boundary_highlight"],
    ["recognize a locus as a conic from its quadratic equation", "prove a conic is rectangular or parabolic by one coefficient identity", "dimension counting for existence/uniqueness"],
    2, [], ["proj_conic_pencils_nine_point_newton", "proj_pascal_brianchon_general", "hyperbola_rectangular_characterizations"],
    ["coefficient comparison", "dimension counting"],
    ["five points with three collinear do not determine a unique non-degenerate conic", "the discriminant test ignores degenerate or imaginary cases"],
    ["show a locus is a (rectangular) hyperbola by expanding", "a sixth point lies on the conic through five iff a determinant vanishes"]),
  I("conic_joukowski_complex",
    "Complex-Number Model: Joukowski Map and Affine Images of Circles",
    "The map w = z + 1/z sends the circle |z| = r (r > 1) onto the ellipse with foci +-2 and semi-axes r + 1/r and r - 1/r, and the ray arg z = phi onto a branch of the confocal hyperbola x^2/(4cos^2 phi) - y^2/(4sin^2 phi) = 1. The map is conformal, so confocal ellipses and hyperbolas meet at right angles automatically.",
    ["w = z + 1/z is conformal away from z = +-1",
     "confocal ellipses <-> concentric circles; confocal hyperbolas <-> rays",
     "every ellipse is z -> alpha*z + beta*conj(z) + gamma applied to the unit circle"],
    ["r -> 1: ellipse collapses to the focal segment [-2, 2]", "phi = 0 or pi/2: hyperbola degenerates to a ray or the imaginary axis"],
    ["joukowski_circle_to_ellipse_morph", "confocal_grid_overlay", "affine_complex_form_slider"],
    ["prove Ivory / confocal orthogonality via conformality", "complex-coordinate verification of foci"],
    4, ["conic_unified_focus_directrix"], ["hyperbola_confocal_ivory", "ellipse_steiner_marden", "ellipse_affine_transfer"],
    ["conformal-map reasoning", "complex parametrization z = A*e^(it) + B*e^(-it)"],
    ["the Joukowski map is 2-to-1 (z and 1/z give the same point)", "r = 1 is not an ellipse"],
    ["complex-number proofs of focal properties", "orthogonal trajectory problems"]),
 ]}

circle_new = [
  I("circle_monge_dalembert", "Monge-d'Alembert Theorem and Centers of Similitude",
    "For three circles, the three external centers of similitude are collinear, and each external center is collinear with the two internal centers not involving that pair (four axes of similitude in all).",
    ["composition of homotheties: k1*k2*k3 = 1 forces collinearity",
     "internal and external centers of two circles are harmonic conjugates with respect to the two centers: (O1,O2;X_ext,X_int) = -1"],
    ["equal radii: external center at infinity", "tangent circles: the tangency point is a center of similitude"],
    ["three_circle_radius_drag", "similitude_axes_toggle"],
    ["collinearity of points defined by common tangents", "Apollonius-type constructions via similitude centers"],
    3, ["circle_power_radical"], ["circle_inversion_apollonius", "proj_harmonic_complete_quadrilateral"],
    ["composition of homotheties", "Menelaus with signed ratios", "3D cone argument"],
    ["sign conventions for internal vs external ratios", "equal-radius case needs a limiting argument"],
    ["prove collinearity of intersections of common tangents", "similitude-center constructions"]),
  I("circle_feuerbach_inversion", "Feuerbach's Theorem via Inversion and the Nine-Point Circle",
    "The nine-point circle of a triangle is tangent internally to the incircle and externally to the three excircles.",
    ["nine-point radius is R/2", "distance from the nine-point center N to the incenter I is R/2 - r", "the Feuerbach point lies on line NI"],
    ["equilateral triangle: the incircle and nine-point circle coincide"],
    ["triangle_vertex_drag", "tangency_point_marker", "inversion_at_midpoint_overlay"],
    ["tangency problems involving the incircle, excircles and nine-point circle", "metric relations on the Euler line"],
    4, ["circle_inversion_apollonius", "circle_simson_steiner"], ["tri_named_circumconics", "circle_simson_steiner"],
    ["inversion at the midpoint of a side (classic proof)", "metric computation of NI^2 via the median formula"],
    ["mixing internal and external tangency for excircles", "inconsistent use of N as the midpoint of OH"],
    ["show a circle through side midpoints touches the incircle", "Feuerbach-point collinearity chases"]),
]

parabola_new = [
  I("parabola_three_tangents_ratio", "Three-Tangent Theorem and Projective Similarity of Tangents",
    "Fix two tangents l1, l2 of a parabola touching at A and B and meeting at T. Every other tangent meets l1 at X and l2 at Y with AX/XT = TY/YB, so X -> Y is a similarity-type (affine) map between l1 and l2, and the parabola is the envelope of the lines XY.",
    ["AX/XT = TY/YB for every third tangent", "the parabola is the envelope of lines joining corresponding points of two proportionally divided lines (dual of Steiner generation)"],
    ["third tangent is l1 or l2 (ratio 0 or infinity)", "third tangent is the line at infinity (X, Y at infinity, ratio -1)"],
    ["third_tangent_slider", "ratio_badges_AX_XT_TY_YB", "envelope_trace_of_XY"],
    ["construct a parabola from two tangents (De Casteljau / Bezier)", "ratio-chasing proofs with three tangents"],
    3, ["parabola_focus_directrix_reflection"], ["parabola_archimedes_midpoints", "proj_cross_ratio_chasles_steiner", "parabola_faure_lambert"],
    ["coordinate check on y = x^2 with tangent parameters", "dual of Steiner's projective generation"],
    ["signed vs unsigned ratios", "assuming the third tangent meets the segments rather than their extensions"],
    ["ratio and concurrency problems with three tangents", "quadratic Bezier curve tangents"]),
  I("parabola_tangent_pair_focal", "Tangent Pair from an External Point: Equal Focal Angles and FP^2 = FA * FB",
    "If tangents from P touch the parabola at A and B, then FP bisects angle AFB and FP^2 = FA * FB. Moreover P lies on the directrix iff the tangents are perpendicular iff A, F, B are collinear.",
    ["angle AFP = angle PFB", "FP^2 = FA * FB (parabola only)", "P on directrix <=> AB passes through F"],
    ["A, F, B collinear: FP perpendicular to AB and P on the directrix", "A = B: tangent line"],
    ["external_point_P_drag", "focal_angle_bisector_overlay", "geometric_mean_ruler"],
    ["bisector and mean-proportional lemma for focus problems", "angle chases around a tangent pair"],
    3, ["parabola_focus_directrix_reflection", "conic_unified_focus_directrix"], ["parabola_faure_lambert", "parabola_monge_directrix", "ellipse_isogonal_focal"],
    ["reflect F in the two tangents (images land on the directrix)", "similar triangles FPA ~ FBP", "parameters: FP^2 = a^2 (t1^2 + 1)(t2^2 + 1)"],
    ["FP^2 = FA*FB is parabola-specific; for central conics only the equal-angle property survives", "FP bisects angle AFB, not angle APB"],
    ["prove an angle/length relation among F, P, A, B", "locus of P with fixed angle AFB"]),
]

ellipse_new = [
  I("ellipse_fregier_point", "Fregier's Theorem on the Ellipse",
    "Chords of x^2/a^2 + y^2/b^2 = 1 subtending a right angle at P(x0, y0) on the ellipse all pass through the Fregier point Q = (e*x0, -e*y0) with e = (a^2 - b^2)/(a^2 + b^2); Q lies on the normal at P.",
    ["Q lies on the normal at P", "as P traverses the ellipse, Q traverses the ellipse scaled by (a^2 - b^2)/(a^2 + b^2) about O"],
    ["a = b: Q = O (right-angle chords are diameters, Thales)", "P at the vertex (a, 0): Q = ((a^2-b^2)/(a^2+b^2) * a, 0)"],
    ["pivot_P_drag", "right_angle_chord_pair_rotate", "fregier_point_trace"],
    ["concurrency of right-angle chords", "ellipse analogue of Thales"],
    4, ["conic_parametrization_toolkit", "conic_T_S1_polar_toolkit"], ["parabola_fregier_focal_chord", "hyperbola_fregier_chord", "ellipse_affine_transfer"],
    ["homogenize the conic at P to get the pair of lines through P", "slope product -1 on a pair of chords"],
    ["Q is a reflection of the scaled P in the x-axis, not just a scaling", "P itself must be excluded (degenerate chord)"],
    ["fixed-point / concurrency for right-angle chords"]),
  I("ellipse_affine_transfer", "Affine Transfer: Circle-to-Ellipse Dictionary",
    "An ellipse is the image of its auxiliary circle under (x, y) -> (x, (b/a)*y). Affine maps preserve incidence, tangency, parallelism, midpoints, centroids and all area ratios, so any circle statement built from those holds verbatim for ellipses.",
    ["all areas scale by b/a", "perpendicular diameters <-> conjugate diameters", "midpoints, centroids, tangents preserved",
     "NOT preserved: angles, lengths, circumcenter, orthocenter, foci"],
    ["a = b: identity", "b -> 0: ellipse flattens onto a segment, area ratio -> 0"],
    ["circle_to_ellipse_affine_morph", "preserved_vs_broken_property_checklist"],
    ["max-area inscribed polygons: triangle (3*sqrt(3)/4)*a*b, rectangle 2ab", "transfer circle theorems (Archimedes, Newton, area ratios) to ellipses"],
    2, [], ["ellipse_conjugate_diameters", "ext_support_function_extrema", "ellipse_steiner_marden"],
    ["pull back to the circle, solve, push forward"],
    ["using perpendicularity, angles, circumcenters or foci after the map", "applying the map to a statement that mentions the foci"],
    ["area ratios inside an ellipse", "affine-invariant ellipse problems (midpoints, tangents, parallel chords)"]),
]

hyperbola_new = [
  I("hyperbola_rectangular_characterizations", "Rectangular Hyperbola xy = k^2: Characterizations and Parameter Calculus",
    "Any conic through the four points of an orthocentric system (A, B, C, H) is a rectangular hyperbola. On xy = k^2, points with parameters t1..t4 are concyclic iff t1*t2*t3*t4 = 1, and the orthocenter of the triangle with parameters a, b, c has parameter -1/(abc).",
    ["orthocentric 4-point system => every conic through it is rectangular",
     "concyclic iff t1*t2*t3*t4 = 1",
     "orthocenter of (a, b, c) is -1/(abc)",
     "chords parallel to the normal at P subtend a right angle at P"],
    ["t -> 0 or infinity: asymptote directions", "right triangle at A: H = A, i.e. a^2*b*c = -1"],
    ["parameter_triple_sliders", "concyclic_quad_product_badge", "normal_parallel_chord_pair"],
    ["algebraic proof of the orthocenter property", "concyclicity on a rectangular hyperbola via a product", "pencil of rectangular hyperbolas through four points"],
    3, ["hyperbola_rectangular_orthocenter", "conic_parametrization_toolkit"], ["cc_concyclic_criteria_osculating", "proj_conic_pencils_nine_point_newton", "tri_named_circumconics"],
    ["parameter calculus", "orthocentric-system symmetry"],
    ["xy = k^2 uses k, not the focal c", "the product-equals-1 criterion is tied to the (kt, k/t) parametrization"],
    ["prove H lies on the hyperbola", "concyclic points on xy = 1"]),
]

projective = {
 "id": "projective_toolkit", "title": "Projective Toolkit for General Conics",
 "olympiad_role": "Metric-free machinery valid for every conic: polarity, harmonic bundles, cross-ratio, involutions, Pascal/Brianchon, pencils",
 "items": [
  I("proj_pole_polar_general", "Pole and Polar for an Arbitrary Conic (La Hire, Conjugate Points, Self-Polar Triangles)",
    "Polarity with respect to a conic is an involutive point-line correspondence: A lies on the polar of B iff B lies on the polar of A. The polar of an outside point is its chord of contact, of a point on the conic its tangent, of the center the line at infinity.",
    ["La Hire reciprocity", "polar of P passes through the tangency points of the tangents from P",
     "for any secant through P meeting the conic at X, Y and the polar at Q: (X,Y;P,Q) = -1", "preserved by all projective maps"],
    ["P on the conic: polar = tangent", "P at infinity: polar = conjugate diameter", "P = center: polar = line at infinity"],
    ["draggable_point_P_with_polar", "la_hire_pair_linker", "conjugate_diameter_link"],
    ["perpendicularity without angles", "concurrency via collinearity of poles", "self-polar triangle lemmas"],
    3, ["conic_T_S1_polar_toolkit", "circle_pole_polar_brocard"], ["circle_pole_polar_brocard", "proj_harmonic_complete_quadrilateral", "conic_unified_focus_directrix", "proj_polar_reciprocation_focus"],
    ["La Hire swap", "pole of a line = intersection of tangents at its endpoints"],
    ["the polar of an interior point exists even though no real tangents do", "polar perpendicular to OP is a circle-only fact"],
    ["show three lines concur by showing their poles are collinear", "perpendicularity from a polar relation"]),
  I("proj_harmonic_complete_quadrilateral", "Harmonic Division and the Complete Quadrilateral",
    "For a quadrangle ABCD with diagonal points P = AB&CD, Q = AC&BD, R = AD&BC, the line QR meets AB at X and CD at Y with (A,B;P,X) = -1 and (C,D;P,Y) = -1. If ABCD is inscribed in a conic, the diagonal triangle PQR is self-polar.",
    ["(A,B;P,X) = -1", "each diagonal point has as polar the line through the other two (for every conic through A,B,C,D)", "harmonic conjugate of a midpoint is the point at infinity"],
    ["a diagonal point at infinity: harmonic conjugate becomes the midpoint (parallelogram, trapezoid)", "A -> B: tangent"],
    ["four_point_quadrangle_drag", "harmonic_conjugate_readout", "diagonal_triangle_overlay"],
    ["midpoint <-> infinity trick", "replace Ceva/Menelaus", "turn an angle-bisector pair into a harmonic bundle (Apollonius circle)"],
    3, ["circle_pole_polar_brocard"], ["circle_pole_polar_brocard", "proj_pole_polar_general", "proj_cross_ratio_chasles_steiner", "circle_inversion_apollonius", "proj_desargues_involution"],
    ["complete-quadrilateral harmonic lemma", "send a point to infinity to get midpoints"],
    ["mislabeling which diagonal point pairs with which side", "harmonic does not mean midpoint unless one point is at infinity"],
    ["prove a point is a midpoint via a harmonic bundle", "concurrency in cyclic quadrilaterals"]),
  I("proj_cross_ratio_chasles_steiner", "Cross-Ratio, Chasles-Steiner Theorem, and Conic Generation",
    "For four fixed points A, B, C, D on a conic, the cross-ratio of the lines (PA, PB; PC, PD) is the same for every fifth point P on the conic. Conversely, two projectively related pencils with distinct centers generate a conic through both centers (Steiner).",
    ["(PA,PB;PC,PD) independent of P on the conic", "dual: four fixed tangents cut a variable fifth tangent in a constant cross-ratio",
     "cross-ratio is preserved by projective maps", "a conic is generated by two projective pencils"],
    ["P -> A: the line PA becomes the tangent at A", "perspective pencils generate a degenerate conic (line pair)"],
    ["fifth_point_P_sweep", "cross_ratio_pin_readout", "pencil_generation_trace"],
    ["transfer statements between a conic and a line or circle", "collinearity via projectivity", "proofs of Pascal and Desargues-type results"],
    3, ["conic_parametrization_toolkit"], ["circle_butterfly_miquel", "proj_pascal_brianchon_general", "parabola_three_tangents_ratio"],
    ["cross-ratio chase through a projection", "sine-ratio formula for the circle case"],
    ["cross-ratio depends on order (six values under permutations)", "unsigned lengths lose the sign needed for -1"],
    ["show two ranges are projective", "prove concurrency via equal cross-ratios"]),
  I("proj_pascal_brianchon_general", "Pascal, Brianchon, Pappus, and the Five-Point Construction on General Conics",
    "For any six points of a conic, opposite sides of the hexagon meet in three collinear points (Pascal); dually, the main diagonals of a circumscribed hexagon concur (Brianchon). If the conic degenerates to two lines, Pascal becomes Pappus. The converse of Pascal (Braikenridge-Maclaurin) builds a conic point by point.",
    ["60 Pascal lines from six points", "Pascal and Brianchon are polar duals", "tangent versions: merge two vertices into a tangent"],
    ["conic = line pair: Pappus", "5-, 4-, 3-point degenerations (tangent sides)", "triangle with tangents at its vertices: the three points where each vertex tangent meets the opposite side are collinear"],
    ["six_point_drag", "hexagon_permutation_switcher", "tangent_collapse_toggles", "five_point_conic_trace"],
    ["collinearity of intersections on any conic", "concurrency of lines through tangency points", "construct extra points of a conic from five"],
    4, ["circle_pascal_brianchon", "proj_cross_ratio_chasles_steiner"], ["circle_pascal_brianchon", "proj_projective_normalization", "conic_general_equation_classification", "proj_desargues_involution"],
    ["choose a useful degeneration (A = A')", "apply Pascal to a re-ordered hexagon"],
    ["the order of vertices in the hexagon matters", "parallel opposite sides put a Pascal point at infinity"],
    ["three intersection points are collinear in a conic configuration", "lines joining contact points to opposite vertices concur"]),
  I("proj_carnot_ceva_menelaus", "Carnot, Ceva, and Menelaus for Conics",
    "If a conic meets BC, CA, AB at (D,D'), (E,E'), (F,F'), then (BD*BD')/(CD*CD') * (CE*CE')/(AE*AE') * (AF*AF')/(BF*BF') = 1 (Carnot), and the converse holds: this condition forces the six points onto a conic. For a conic tangent to the three side-lines, the lines AD, BE, CF to the contact points concur.",
    ["Carnot product = 1 characterizes six points on a conic", "contact cevians of an inconic concur (degenerate Brianchon)", "signed Ceva = +1, signed Menelaus = -1", "the circle case is power of a point"],
    ["conic = line pair: product of two Menelaus relations", "tangent case: D = D' etc. gives squared ratios"],
    ["conic_five_param_drag", "six_intersection_ratio_product", "inconic_contact_cevian_toggle"],
    ["prove six points concyclic or conconic via ratio products", "concurrency at tangency points of inconics (Gergonne, Nagel as special cases)"],
    3, [], ["circle_power_radical", "proj_pascal_brianchon_general", "tri_named_inconics"],
    ["signed ratios", "converse by uniqueness of the conic through five points"],
    ["use signed lengths; unsigned lengths blur Ceva and Menelaus", "the converse needs six distinct points on three side-lines"],
    ["show six points on triangle sides are concyclic", "cevians through inconic contact points concur"]),
  I("proj_newton_power_conic", "Newton's Theorem: Power of a Point for Conics",
    "Through a point P draw two lines of fixed directions meeting a conic at A, B and C, D. The ratio PA*PB / (PC*PD) depends only on the two directions, not on P, and equals the ratio of the squares of the parallel semi-diameters (for a parabola it is likewise a function of the directions only).",
    ["PA*PB / (PC*PD) = (r1/r2)^2 with r_i the semi-diameters parallel to the lines", "circle case: ratio 1 (power of a point)", "for each direction, PA*PB is a quadratic function of P"],
    ["tangent line: PA = PB gives the squared tangent length", "P at the center: PA*PB = r^2 up to sign"],
    ["point_P_drag", "two_direction_sliders", "ratio_constancy_readout"],
    ["conic analogue of radical-axis arguments", "converse: equal ratio for antiparallel directions gives concyclicity", "ratios of tangent lengths to an ellipse"],
    3, ["conic_T_S1_polar_toolkit"], ["circle_power_radical", "ellipse_affine_transfer", "cc_concyclic_criteria_osculating"],
    ["restrict the conic equation to a line and use the product of roots", "affine transfer from the circle"],
    ["the ratio depends on directions, not on where the lines pass", "signed vs unsigned lengths"],
    ["compare tangent lengths from P in different directions", "loci where PA*PB is prescribed"]),
  I("proj_desargues_involution", "Desargues Involution Theorem (DIT) and Its Dual",
    "A line l not through the four base points meets the conics of a pencil through A, B, C, D in pairs of points of an involution on l, including the three degenerate pairs of opposite sides (AB, CD), (AC, BD), (AD, BC). Dually, the tangents from a point to the conics tangent to four fixed lines form an involution.",
    ["three opposite-side pairs lie in one involution", "fixed points of the involution are the touching points of tangent conics", "dual DIT for four tangent lines"],
    ["l through a base point (involution degenerates)", "coincident base points: tangential pencils"],
    ["pencil_member_slider", "involution_pair_linker", "fixed_point_markers"],
    ["prove collinearity/concurrency by exhibiting reciprocal pairs", "circle + circle + line-pair DIT configurations", "tangent reconstructions"],
    5, ["proj_cross_ratio_chasles_steiner", "proj_harmonic_complete_quadrilateral"], ["proj_conic_pencils_nine_point_newton", "circle_power_radical", "proj_pascal_brianchon_general"],
    ["apply DIT to degenerate conics (opposite side pairs)", "identify the pencil, including the circular points I, J for circles"],
    ["the four base points must be in general position", "circles are in pencils through I, J; DIT with I, J yields perpendicularity statements"],
    ["three pairs of points on a line are in involution", "isogonal/antiparallel lines as an involution"]),
  I("proj_conic_pencils_nine_point_newton", "Pencils of Conics: Nine-Point Conic and Newton Line",
    "Conics through four points form a pencil lambda*S1 + mu*S2 = 0 whose centers fill the nine-point conic (through the three diagonal points and the six side midpoints). Conics tangent to four lines have centers on the Newton-Gauss line through the midpoints of the three diagonals.",
    ["the pencil has exactly three line-pair members", "centers of conics through four points lie on the nine-point conic",
     "centers of conics inscribed in four lines lie on the Newton-Gauss line",
     "rectangular hyperbolas through A, B, C, H form a pencil with centers on the nine-point circle"],
    ["cyclic base quadrilateral: the pencil contains circles", "coincident base points: tangent pencil"],
    ["pencil_parameter_slider", "centers_locus_trace", "three_line_pair_members_highlight"],
    ["locus of centers of conics in a family", "incircle center of a tangential quadrilateral lies on its Newton line", "reduce a family to a pencil, then apply DIT"],
    4, ["conic_general_equation_classification", "proj_desargues_involution"], ["hyperbola_rectangular_characterizations", "tri_named_circumconics", "ellipse_steiner_marden"],
    ["linear combination S1 + lambda*S2", "centers as solutions of a system linear in lambda"],
    ["four distinct base points are needed for the nine-point conic", "the Newton-line statement is for inscribed (tangent) conics, not circumscribed"],
    ["locus of centers of conics through four points", "incircle center lies on the Newton line of a tangential quadrilateral"]),
  I("proj_projective_normalization", "Projective Normalization: Sending Lines to Infinity and Conics to Circles",
    "A projective transformation can send any non-degenerate conic to a circle and any chosen line to infinity. It preserves incidence, tangency, cross-ratio, harmonicity, poles and polars, but not angles, lengths, midpoints or parallelism.",
    ["preserved: incidence, tangency, cross-ratio, pole-polar", "not preserved: angles, lengths, midpoints, parallelism",
     "line sent to infinity decides the type: exterior -> ellipse, tangent -> parabola, secant -> hyperbola"],
    ["the line sent to infinity is tangent: image is a parabola", "the line sent to infinity is a secant: image is a hyperbola"],
    ["projective_normalizer_widget", "line_to_infinity_picker", "preserved_properties_checklist"],
    ["rewrite a conic configuration as a circle configuration", "send the harmonic partner of a point to infinity to make it a midpoint", "prove incidence-only statements without computation"],
    4, ["proj_cross_ratio_chasles_steiner", "proj_harmonic_complete_quadrilateral"], ["ellipse_affine_transfer", "proj_pascal_brianchon_general", "circle_pole_polar_brocard"],
    ["send a diagonal point to infinity", "project the conic to a circle"],
    ["using metric facts (perpendicular, equal lengths) after projecting", "forgetting which line became the line at infinity"],
    ["statements about incidence/tangency only: solve on a circle", "equal-segment statements recast as harmonic ones"]),
  I("proj_polar_reciprocation_focus", "Polar Reciprocation: Circles <-> Conics with a Focus at the Center",
    "Polar reciprocation about a circle centered at F maps a circle (center K, radius rho, not through F) to a conic with focus F and eccentricity e = FK/rho: an ellipse if F is inside the circle, a parabola if on it, a hyperbola if outside. Points and tangent lines swap roles.",
    ["e = FK/rho", "tangent lines of the image <-> points of the original circle", "duality swaps Pascal and Brianchon, 'inscribed' and 'circumscribed'"],
    ["F on the circle: parabola", "F = K: circle (e = 0)"],
    ["F_position_drag", "reciprocal_conic_overlay", "dual_statement_toggle"],
    ["derive focal properties from circle facts", "dualize a conic statement into a circle statement", "convert tangent-line statements to point statements"],
    4, ["proj_pole_polar_general"], ["conic_unified_focus_directrix", "ellipse_isogonal_focal", "cc_focal_reflection_circle_unified"],
    ["dualize the configuration", "choose the reciprocation circle centered at a focus"],
    ["the image of a point is a line, not a point", "if F is on the circle, the image has a point at infinity (parabola)"],
    ["convert a focus-based tangent problem to a circle problem", "dualize Brianchon to Pascal"]),
 ]}

triangle = {
 "id": "triangle_conics", "title": "Conics in Triangle Geometry",
 "olympiad_role": "Where conics enter olympiad triangle problems: inconics, circumconics, isogonal conjugation, named conics",
 "items": [
  I("tri_inconic_foci_isogonal", "Foci of Inconics Are Isogonal Conjugates",
    "If an ellipse or hyperbola is tangent to the three side-lines of triangle ABC, its foci F1, F2 are isogonal conjugates with respect to ABC. Conversely, every pair of isogonal conjugates is the focal pair of a unique inconic. The product of the distances from the foci to each side-line equals b^2.",
    ["angle BAF1 = angle F2AC (and cyclically)", "d(F1,BC)*d(F2,BC) = d(F1,CA)*d(F2,CA) = d(F1,AB)*d(F2,AB) = b^2",
     "the pedal circle of F1 (= pedal circle of F2) is the auxiliary circle of the inconic"],
    ["F1 = F2: incircle (incenter is self-conjugate)", "F1 on the circumcircle: F2 at infinity, inparabola"],
    ["draggable_focus_F1_with_isogonal_F2", "inconic_trace", "auxiliary_circle_pedal_overlay"],
    ["lemmas relating tangent ellipses to isogonal conjugates", "locate foci of Steiner/Brocard inellipses", "concyclicity of six pedal feet"],
    4, ["ellipse_isogonal_focal", "hyperbola_focal_isogonal"], ["tri_circumconic_isogonal_conjugation", "ellipse_steiner_marden", "tri_named_inconics", "cc_focal_reflection_circle_unified"],
    ["reflect F1 across the three sides; the images lie on circle(F2, 2a)", "circumcenter of the reflection triangle of P is the isogonal conjugate of P"],
    ["isogonal conjugation is defined with respect to the triangle, not the conic", "the pedal-circle fact needs conjugate points; arbitrary pairs do not work"],
    ["prove two points are isogonal conjugates because they are foci of an inellipse", "given an ellipse tangent to the sides, locate its second focus"]),
  I("tri_circumconic_isogonal_conjugation", "Isogonal Conjugation: Circumconics <-> Lines",
    "Isogonal conjugation swaps circumconics of ABC with lines not through a vertex. The circumcircle corresponds to the line at infinity, circumparabolas to lines tangent to the circumcircle, and rectangular circumhyperbolas to lines through the circumcenter O.",
    ["conic through A, B, C, P <-> line through P*", "rectangular <=> conjugate line passes through O", "type: circumellipse <-> line missing the circumcircle, circumhyperbola <-> line cutting it",
     "center of a rectangular circumhyperbola lies on the nine-point circle"],
    ["line through a vertex: degenerate conic (line pair)", "line at infinity <-> circumcircle"],
    ["line_drag_with_circumconic", "O_pencil_for_rectangular", "type_by_circumcircle_position"],
    ["prove five points are conconic by proving their isogonal conjugates collinear", "identify a circumconic by one extra point", "show a circumconic is rectangular via the line through O"],
    5, ["tri_inconic_foci_isogonal"], ["tri_named_circumconics", "hyperbola_rectangular_orthocenter", "proj_conic_pencils_nine_point_newton", "proj_pascal_brianchon_general"],
    ["isogonal-conjugate transfer: points <-> lines", "trig Ceva for isogonality"],
    ["conjugation is undefined on the side-lines (vertices go to opposite sides' limiting points)", "the line at infinity <-> circumcircle correspondence is easy to forget"],
    ["five-point conic problems reduced to collinearity", "show a circumconic is rectangular via O"]),
  I("tri_named_circumconics", "Named Circumconics: Kiepert, Jerabek, Feuerbach, and Steiner Circumellipse",
    "Rectangular circumhyperbolas through A, B, C, H are classified by the line through O they come from: the Jerabek hyperbola is the isogonal conjugate of the Euler line, the Kiepert hyperbola of the Brocard axis OK, the Feuerbach hyperbola of line OI. The Steiner circumellipse is the minimum-area ellipse through A, B, C and is centered at G.",
    ["Jerabek passes through A, B, C, H, O, K (symmedian point)", "Kiepert passes through A, B, C, G, H and the Fermat and Napoleon points",
     "Feuerbach passes through A, B, C, H, I, Gergonne point, Nagel point", "all three are rectangular, so their centers lie on the nine-point circle"],
    ["equilateral triangle: O = H and the lines OH, OI, OK are undefined; the three names collapse into the whole pencil", "right triangle: H is the right-angle vertex and the conics stay non-degenerate"],
    ["triangle_vertex_drag", "named_hyperbola_toggle", "special_point_markers"],
    ["recognize that special points are conconic", "centers on the nine-point circle", "orthocenter chasing via hyperbola incidence"],
    5, ["tri_circumconic_isogonal_conjugation", "hyperbola_rectangular_orthocenter"], ["circle_feuerbach_inversion", "proj_conic_pencils_nine_point_newton", "hyperbola_rectangular_characterizations"],
    ["isogonal conjugation of a known line", "pencil-membership check on coefficients"],
    ["memorizing incidences instead of deriving them from the conjugate line", "Fermat points lie on the Kiepert hyperbola, not the Jerabek"],
    ["prove four named triangle centers are conconic", "locate the center of a named hyperbola on the nine-point circle"]),
  I("tri_named_inconics", "Named Inconics: Steiner, Brocard, Mandart",
    "Inconics are tangent to the three side-lines. The Steiner inellipse touches the midpoints (center G, area pi/(3*sqrt(3)) of the triangle), the Brocard inellipse has the two Brocard points as foci, and the Mandart inellipse touches the sides at the extouch points (center the mittenpunkt).",
    ["foci of every inconic are isogonal conjugates (the Brocard points are conjugate)", "contact cevians of an inconic concur (Brianchon)", "inconics correspond bijectively to points (perspectors)", "Steiner inellipse has maximal area among inscribed ellipses"],
    ["equilateral triangle: all three coincide with the incircle", "degenerate triangle: the inellipse flattens onto a segment"],
    ["triangle_vertex_drag", "inconic_selector_by_perspector", "foci_and_contact_markers"],
    ["existence and uniqueness of an inconic from a point", "perspector-center relations", "area of inconics"],
    4, ["tri_inconic_foci_isogonal", "ellipse_steiner_marden"], ["proj_carnot_ceva_menelaus", "ellipse_steiner_marden", "tri_circumconic_isogonal_conjugation"],
    ["degenerate Brianchon: contact cevians concur", "affine normalization to an equilateral triangle (Steiner inellipse only)"],
    ["Brocard points are not Fermat points", "the Steiner inellipse is affine-invariant; Brocard and Mandart are not"],
    ["tangency points of an ellipse with the sides are cevian-concurrent", "extremal-area inscribed ellipse"]),
 ]}

circle_conic = {
 "id": "circle_conic_interplay", "title": "Circle-Conic Interplay",
 "olympiad_role": "How circles meet and generate conics: concyclicity criteria, loci of tangent circles, focal reflection circles",
 "items": [
  I("cc_concyclic_criteria_osculating", "Concyclicity on Conics, Antiparallel Chords, and the Osculating Circle",
    "Four points on a non-circular conic are concyclic iff chords AB and CD are equally inclined to an axis (slopes m and -m for an axis-aligned conic). In parameters: parabola y^2 = 4ax iff t1+t2+t3+t4 = 0; ellipse iff theta1+theta2+theta3+theta4 = 0 (mod 2*pi); xy = k^2 iff t1*t2*t3*t4 = 1. Letting three points coalesce gives the osculating circle, which meets the conic again at parameter -3t (parabola), -3*theta (ellipse), 1/t^3 (xy = k^2).",
    ["a circle meets a non-circular conic in at most 4 points", "parameter-sum/product criteria above", "antiparallel chords relative to the axis"],
    ["two points coalesce: circle tangent to the conic", "three coalesce: osculating circle", "four coalesce: hyperosculating circle at a vertex (t = 0)"],
    ["circle_radius_center_drag_with_4_intersections", "parameter_sum_readout", "osculating_circle_trace", "antiparallel_chord_pair_highlight"],
    ["prove four points on a conic are concyclic via parameter sums", "curvature extremal problems", "second intersection of the osculating circle"],
    4, ["conic_parametrization_toolkit"], ["hyperbola_rectangular_characterizations", "proj_newton_power_conic", "ellipse_joachimsthal_normals", "circle_power_radical"],
    ["Vieta on the circle-conic intersection polynomial (in z = e^(i*theta) for the ellipse)", "antiparallel via slopes m and -m"],
    ["the sum-of-angles criterion is for the eccentric-angle parametrization only", "if the conic is itself a circle the criterion is vacuous"],
    ["four points of a parabola are concyclic iff their ordinates sum to 0", "second intersection of an osculating circle"]),
  I("cc_circle_tangency_loci", "Circles Tangent to Circles and Lines: Conic Loci and Paper Folding",
    "The centers P of circles tangent internally to a fixed circle w(O, R) and passing through a fixed point F form an ellipse with foci O, F if F is inside w (PO + PF = R), and a hyperbola if F is outside (|PO - PF| = R). If w is replaced by a line, the centers form a parabola with focus F. Equivalently, the crease obtained by folding F onto a point of w (or the line) is tangent to the same conic.",
    ["PO + PF = R (ellipse), |PO - PF| = R (hyperbola), PF = d(P, line) (parabola)", "the crease is the perpendicular bisector of F and its image, tangent to the conic at P"],
    ["F = O: concentric circle of radius R/2", "F on w: the locus degenerates to line OF"],
    ["F_position_drag", "tangent_circle_family_animation", "crease_envelope_trace"],
    ["Apollonius-problem constructions", "centers of circles tangent to two circles (hyperbola or ellipse with foci at the two centers)", "paper-folding envelope problems"],
    3, ["conic_unified_focus_directrix"], ["circle_inversion_apollonius", "circle_steiner_porism", "proj_polar_reciprocation_focus", "cc_focal_reflection_circle_unified"],
    ["distance sums/differences identify foci", "reflect F in the tangent line"],
    ["internal vs external tangency changes ellipse <-> hyperbola branch", "F on w makes the locus degenerate"],
    ["locus of centers of circles tangent to two given circles", "folding-paper envelope problems"]),
  I("cc_focal_reflection_circle_unified", "Focal Reflection Circle and Pedal Circle: One Statement for All Conics",
    "For an ellipse or hyperbola, the reflection of a focus F1 in any tangent lies on the circle with center F2 and radius 2a; for a parabola it lies on the directrix. The feet of perpendiculars from a focus to the tangents lie on the auxiliary circle (center O, radius a) for central conics and on the vertex tangent for a parabola.",
    ["F1' lies on circle(F2, 2a) and F2, P, F1' are collinear", "pedal feet of a focus lie on circle(O, a) or on the vertex tangent", "pedal circle = image of the reflection circle under the homothety (F1, 1/2)"],
    ["ellipse flattening to the focal segment: radius 2a -> 2c", "parabola: the circle degenerates to the directrix (center at infinity)"],
    ["tangent_sweep_slider", "reflection_and_pedal_traces", "conic_type_morph"],
    ["replace a conic tangent by a circle through a reflection", "pedal collinearity/concyclicity with foci", "reconstruct a conic from foci and tangent data"],
    3, ["ellipse_isogonal_focal"], ["hyperbola_focal_isogonal", "parabola_simson_envelope", "tri_inconic_foci_isogonal", "proj_polar_reciprocation_focus"],
    ["reflect a focus across the tangent", "homothety at the focus with ratio 1/2"],
    ["hyperbola: the reflection circle has radius 2a, not 2b", "pedal feet are on tangents, not on normals"],
    ["show a point lies on the auxiliary circle", "construct a conic from a focus, a tangent and its direction"]),
 ]}

extremal = {
 "id": "extremal_and_number_theory", "title": "Extremal, Inequality, and Number-Theoretic Applications",
 "olympiad_role": "Where conics appear outside pure geometry: optimization, inequalities, Diophantine problems",
 "items": [
  I("ext_support_function_extrema", "Support Function, Cauchy-Schwarz, and Extremal Problems on Ellipses",
    "On the ellipse x^2/a^2 + y^2/b^2 = 1, the maximum of p*x + q*y is sqrt(a^2*p^2 + b^2*q^2), attained at the contact point of the tangent perpendicular to (p, q). Equivalently the distance from the center to the tangent with unit normal (cos(phi), sin(phi)) is sqrt(a^2*cos^2(phi) + b^2*sin^2(phi)).",
    ["h(phi)^2 = a^2*cos^2(phi) + b^2*sin^2(phi)", "max(p*x + q*y) = sqrt(a^2*p^2 + b^2*q^2) (Cauchy-Schwarz equality)",
     "max area of an inscribed triangle is (3*sqrt(3)/4)*a*b; of an inscribed rectangle 2ab", "the Steiner circumellipse is the minimum-area ellipse containing a triangle"],
    ["a = b: h is constant (circle)", "b -> 0: segment"],
    ["direction_slider_with_tangent_line", "support_function_polar_plot", "inscribed_polygon_area_meter"],
    ["inequalities as ellipse tangency", "constrained maximization without Lagrange multipliers", "affine reduction of extremal polygon problems"],
    3, ["ellipse_affine_transfer"], ["ellipse_conjugate_diameters", "ellipse_steiner_marden", "ellipse_director_circle"],
    ["a tangent line is a level set of the linear functional", "affine transfer to the circle"],
    ["check the optimum is attained (the tangency point lies on the curve)", "on a hyperbola the same quantity is unbounded"],
    ["maximize a*x + b*y under a quadratic constraint", "largest/smallest ellipse problems involving triangles"]),
  I("ext_pell_vieta_rational_points", "Conics in Number Theory: Rational Points, Pell Hyperbolas, and Vieta Jumping",
    "Rational points on a conic with one rational point are parametrized by slopes of lines through it (Pythagorean triples from the unit circle). Integer points on x^2 - D*y^2 = 1 form a group generated by a fundamental solution. Vieta jumping on x^2 - k*x*y + y^2 = n is the involution (x, y) -> (k*y - x, y) of the hyperbola.",
    ["rational parametrization by projecting from a rational point", "(x + y*sqrt(D))(u + v*sqrt(D)) preserves the norm: group law on the Pell hyperbola",
     "Vieta involution preserves the conic and flips one coordinate", "lattice points on xy = n correspond to divisors of n"],
    ["D a perfect square: x^2 - D*y^2 = 1 degenerates to a pair of lines", "k = 2: x^2 - 2xy + y^2 = n degenerates to a pair of parallel lines", "n = 0: line pair"],
    ["rational_point_projection_widget", "pell_orbit_plot", "vieta_jump_stepper", "lattice_overlay"],
    ["IMO-style Diophantine problems with quadratic forms", "descent / Vieta jumping", "counting lattice points on hyperbolas"],
    4, ["conic_general_equation_classification"], ["hyperbola_asymptote_intercepts", "conic_parametrization_toolkit"],
    ["projection from a rational point", "Vieta involution plus minimal-solution descent", "unit group of Z[sqrt(D)]"],
    ["Vieta jumping needs a descent/minimality argument, not just the involution", "Pell group generation needs a fundamental solution (D non-square)"],
    ["IMO 1988 Problem 6: (a^2 + b^2)/(ab + 1) is a perfect square when an integer", "parametrize all rational or integer points on a given conic"]),
 ]}

# ---------------------------------------------------------------------------
# 4. ASSEMBLE
# ---------------------------------------------------------------------------
spec["version"] = "2.2-imo-complete"
spec["structure"] = "curve_centric_with_cross_links"

for g in ["affine_transformation_toggle", "projective_normalizer", "conic_pencil_slider",
          "joukowski_overlay", "parameter_chord_calculator"]:
    if g not in spec["global_controls"]:
        spec["global_controls"].append(g)

by_id = {}
sections = {s["id"]: s for s in spec["sections"]}
for s in spec["sections"]:
    for it in s["items"]:
        by_id[it["id"]] = it

# apply fixes
for iid, upd in FIX.items():
    assert iid in by_id, iid
    by_id[iid].update(upd)
for iid, extra in APPEND_INV.items():
    by_id[iid]["key_invariants"].extend(extra)

# apply annotations
for iid, (d, pre, cross, tech, pit, arch) in A.items():
    assert iid in by_id, iid
    by_id[iid].update({
        "difficulty": d, "prerequisites": pre, "cross_links": cross,
        "proof_techniques": tech, "common_pitfalls": pit, "problem_archetypes": arch,
    })
missing_ann = [i for i in by_id if "difficulty" not in by_id[i]]
assert not missing_ann, missing_ann

# append new items to existing sections
sections["circles"]["items"].extend(circle_new)
sections["parabola"]["items"].extend(parabola_new)
sections["ellipse"]["items"].extend(ellipse_new)
sections["hyperbola"]["items"].extend(hyperbola_new)

spec["sections"] = ([foundations] + spec["sections"] +
                    [projective, triangle, circle_conic, extremal])

# ---------------------------------------------------------------------------
# 5. TOP-LEVEL METADATA
# ---------------------------------------------------------------------------
spec["item_schema"] = {
    "id": "stable snake_case identifier",
    "name": "display title",
    "statement": "precise theorem statement",
    "key_invariants": "quantities/relations that stay fixed while the figure moves",
    "degenerate_limits": "boundary cases and limits worth animating",
    "visual_controls": "interactive widgets for the app",
    "olympiad_use": "how the result is used in proofs",
    "difficulty": "1-5, see difficulty_scale",
    "prerequisites": "ids that should be learned first",
    "cross_links": "ids of closely related items (powers the cross-link UI)",
    "proof_techniques": "standard ways to prove or apply the result",
    "common_pitfalls": "typical errors and sign/convention traps",
    "problem_archetypes": "recurring problem shapes where the item is the key lemma",
}
spec["difficulty_scale"] = {
    "1": "single-step fact",
    "2": "standard lemma for national olympiads; short proof",
    "3": "INMO / mid-level national olympiad tool",
    "4": "IMO P1/P4 or ISL G3-G5 level tool",
    "5": "IMO P2/P5 or ISL G6-G8 level; used by experienced contestants",
}
spec["notation_conventions"] = {
    "parabola": "y^2 = 4ax, focus (a, 0), directrix x = -a, points (a*t^2, 2a*t), semi-latus rectum l = 2a",
    "ellipse": "x^2/a^2 + y^2/b^2 = 1, c^2 = a^2 - b^2, e = c/a, foci (+-c, 0), points (a*cos(theta), b*sin(theta))",
    "hyperbola": "x^2/a^2 - y^2/b^2 = 1, c^2 = a^2 + b^2, e = c/a, foci (+-c, 0)",
    "rectangular_hyperbola": "xy = k^2, points (k*t, k/t); k is used (not c) to avoid clashing with the focal distance c",
    "general": "S = 0 is the conic, T = 0 the polar form, (X,Y;Z,W) is the cross-ratio, I and J are the circular points at infinity, O the center, H orthocenter, G centroid, I (triangle) incenter",
}

spec["learning_path"] = [
  {"phase": 0, "title": "Toolkit", "estimated_hours": 8,
   "item_ids": ["conic_unified_focus_directrix", "conic_general_equation_classification", "conic_parametrization_toolkit", "conic_T_S1_polar_toolkit", "ellipse_affine_transfer"],
   "exit_criteria": "Can derive tangent, chord and polar equations and move a circle statement to an ellipse via affine maps"},
  {"phase": 1, "title": "Circle machinery", "estimated_hours": 14,
   "item_ids": ["circle_power_radical", "circle_inversion_apollonius", "circle_simson_steiner", "circle_pole_polar_brocard", "circle_butterfly_miquel", "circle_monge_dalembert", "circle_pascal_brianchon"],
   "exit_criteria": "Can solve ISL G2-G4 level circle problems with radical axes, inversion and polars"},
  {"phase": 2, "title": "Focal properties", "estimated_hours": 12,
   "item_ids": ["parabola_focus_directrix_reflection", "ellipse_isogonal_focal", "hyperbola_focal_isogonal", "cc_focal_reflection_circle_unified", "parabola_tangent_pair_focal", "ellipse_director_circle", "hyperbola_director_circle", "parabola_monge_directrix"],
   "exit_criteria": "Can turn any focus-tangent statement into a reflection or pedal-circle statement"},
  {"phase": 3, "title": "Chord and tangent theorems", "estimated_hours": 20,
   "item_ids": ["parabola_archimedes_midpoints", "parabola_three_tangents_ratio", "parabola_faure_lambert", "parabola_simson_envelope", "parabola_fregier_focal_chord", "ellipse_fregier_point", "hyperbola_fregier_chord", "ellipse_conjugate_diameters", "hyperbola_asymptote_intercepts", "hyperbola_rectangular_orthocenter", "hyperbola_rectangular_characterizations", "proj_newton_power_conic"],
   "exit_criteria": "Can run a parameter-calculus proof for any of these on all three curves"},
  {"phase": 4, "title": "Projective core", "estimated_hours": 24,
   "item_ids": ["proj_pole_polar_general", "proj_harmonic_complete_quadrilateral", "proj_cross_ratio_chasles_steiner", "proj_pascal_brianchon_general", "proj_carnot_ceva_menelaus", "proj_desargues_involution", "proj_conic_pencils_nine_point_newton", "proj_projective_normalization", "proj_polar_reciprocation_focus"],
   "exit_criteria": "Can recognize a projective statement and normalize the configuration to a circle"},
  {"phase": 5, "title": "Triangle conics and circle-conic links", "estimated_hours": 20,
   "item_ids": ["tri_inconic_foci_isogonal", "tri_circumconic_isogonal_conjugation", "tri_named_inconics", "tri_named_circumconics", "ellipse_steiner_marden", "circle_feuerbach_inversion", "cc_concyclic_criteria_osculating", "cc_circle_tangency_loci", "ellipse_joachimsthal_normals", "hyperbola_apollonius_normals"],
   "exit_criteria": "Can attack ISL G5-G8 problems that hide a conic inside a triangle configuration"},
  {"phase": 6, "title": "Advanced and capstone", "estimated_hours": 20,
   "item_ids": ["circle_steiner_porism", "ellipse_poncelet_graves", "ellipse_billiards_caustics", "hyperbola_confocal_ivory", "conic_joukowski_complex", "ext_support_function_extrema", "ext_pell_vieta_rational_points"],
   "exit_criteria": "Can read and extend research-flavored material (porisms, caustics, confocal families) and bridge to algebra and number theory"},
]

spec["seed_problem_bank"] = [
  {"id": "sp01_parabola_tangent_pair", "title": "Tangent pair and the focus", "difficulty": 2,
   "statement": "Tangents from an external point P touch the parabola y^2 = 4ax at A and B; F is the focus. Prove FP^2 = FA * FB.",
   "linked_items": ["parabola_tangent_pair_focal", "conic_parametrization_toolkit"],
   "techniques": ["parameters", "similar triangles"],
   "hints": ["Parametrize A = (a*t1^2, 2a*t1), B = (a*t2^2, 2a*t2); where is P?", "P = (a*t1*t2, a*(t1 + t2)); compute FA and FB (use the focus-directrix definition)", "Expand FP^2 and factor"],
   "solution_outline": "FA = a(t1^2 + 1), FB = a(t2^2 + 1), FP^2 = a^2[(t1*t2 - 1)^2 + (t1 + t2)^2] = a^2 (t1^2 + 1)(t2^2 + 1)."},
  {"id": "sp02_ellipse_concyclic_sum", "title": "Concyclic points on an ellipse", "difficulty": 3,
   "statement": "Four points of x^2/a^2 + y^2/b^2 = 1 with eccentric angles theta1..theta4 lie on a circle. Prove the angles sum to 0 mod 2*pi, and deduce that the osculating circle at theta meets the ellipse again at -3*theta.",
   "linked_items": ["cc_concyclic_criteria_osculating", "conic_parametrization_toolkit"],
   "techniques": ["z = e^(i*theta)", "Vieta"],
   "hints": ["Substitute x = a*cos(theta), y = b*sin(theta) into a general circle equation", "Write cos and sin using z = e^(i*theta) and clear denominators: you get a quartic in z", "Compare leading and constant coefficients"],
   "solution_outline": "The quartic has leading coefficient (a^2-b^2)/4 and constant term (a^2-b^2)/4, so the product of the four roots is 1, i.e. sum(theta_i) = 0 mod 2*pi. Take three angles equal to theta for the osculating circle."},
  {"id": "sp03_fregier_parabola", "title": "Fregier point of a parabola", "difficulty": 3,
   "statement": "Show that chords of y^2 = 4ax subtending a right angle at P(x0, y0) on the curve pass through the fixed point (x0 + 4a, -y0).",
   "linked_items": ["parabola_fregier_focal_chord", "conic_parametrization_toolkit"],
   "techniques": ["parameters", "slope product -1"],
   "hints": ["Let P have parameter t and the chord endpoints t1, t2", "Slope of P to parameter u is 2/(t + u); perpendicularity gives (t + t1)(t + t2) = -4", "Substitute t1*t2 into the chord equation and collect terms in t1 + t2"],
   "solution_outline": "Chord: 2x - s*y + 2a*t1*t2 = 0 with s = t1 + t2; t1*t2 = -4 - t*s - t^2 gives (2x - 8a - 2a*t^2) - s(y + 2a*t) = 0, so the chord passes through (4a + a*t^2, -2a*t) = (x0 + 4a, -y0)."},
  {"id": "sp04_rect_hyperbola_orthocenter", "title": "Orthocenter on the hyperbola", "difficulty": 3,
   "statement": "A triangle is inscribed in xy = 1. Prove its orthocenter lies on the hyperbola.",
   "linked_items": ["hyperbola_rectangular_orthocenter", "hyperbola_rectangular_characterizations"],
   "techniques": ["parameters", "slope product -1"],
   "hints": ["Parametrize the vertices as (a, 1/a), (b, 1/b), (c, 1/c)", "Slope of AB is -1/(ab); the altitude from C has slope ab", "Find d so that the chord from C to (d, 1/d) has slope ab"],
   "solution_outline": "Slope of C to (d, 1/d) is -1/(cd). Setting -1/(cd) = ab gives d = -1/(abc), symmetric in a, b, c, hence the same point lies on all three altitudes."},
  {"id": "sp05_paper_folding_ellipse", "title": "Paper folding gives an ellipse", "difficulty": 3,
   "statement": "A circle w has center O and radius R; F is a point inside w. For each X on w let l_X be the perpendicular bisector of FX. Prove all l_X are tangent to the ellipse with foci O, F and major axis R, and find its semi-minor axis.",
   "linked_items": ["cc_circle_tangency_loci", "ellipse_isogonal_focal"],
   "techniques": ["distance sums", "reflection property"],
   "hints": ["Let P = l_X meet OX; compare PF and PX", "Show PO + PF is constant", "Which angle does l_X bisect at P?"],
   "solution_outline": "PF = PX and P lies on segment OX, so PO + PF = OX = R: P is on the ellipse with 2a = R. l_X is the perpendicular bisector of FX, hence the external bisector of angle OPF, i.e. the tangent at P. b^2 = a^2 - c^2 = (R^2 - OF^2)/4."},
  {"id": "sp06_inconic_foci", "title": "Foci of an inellipse", "difficulty": 4,
   "statement": "An ellipse with foci F1, F2 is tangent to the three sides of triangle ABC. Prove F1 and F2 are isogonal conjugates with respect to ABC.",
   "linked_items": ["tri_inconic_foci_isogonal", "cc_focal_reflection_circle_unified"],
   "techniques": ["reflect a focus in the tangents", "reflection triangle"],
   "hints": ["Reflect F1 in BC, CA, AB to get three points", "Where do these reflections lie relative to F2?", "Use the lemma: the circumcenter of the reflection triangle of P is the isogonal conjugate of P"],
   "solution_outline": "The three reflections of F1 lie on circle(F2, 2a). So F2 is the circumcenter of the reflection triangle of F1, which is the isogonal conjugate of F1."},
  {"id": "sp07_vieta_jumping", "title": "Vieta jumping as an involution of a hyperbola", "difficulty": 4,
   "statement": "Let a and b be positive integers with (a^2 + b^2)/(ab + 1) = k an integer. Prove k is a perfect square (IMO 1988 Problem 6).",
   "linked_items": ["ext_pell_vieta_rational_points", "conic_general_equation_classification"],
   "techniques": ["Vieta involution", "minimal counterexample"],
   "hints": ["View a^2 - k*a*b + b^2 = k as a conic in (a, b)", "Fix b: the quadratic in a has another root a' = k*b - a", "Choose a solution with minimal a + b and a >= b; show a' is a smaller non-negative solution unless a' = 0"],
   "solution_outline": "a' = kb - a = (b^2 - k)/a is an integer; a' > 0 would contradict minimality, so a' = 0 and k = b^2."},
  {"id": "sp08_tangents_harmonic_quad", "title": "Tangents and harmonic quadrilaterals", "difficulty": 4,
   "statement": "A, B, C, D lie on a circle in this order. Prove the tangents at A and C meet on line BD iff AB * CD = BC * DA.",
   "linked_items": ["proj_pole_polar_general", "proj_harmonic_complete_quadrilateral", "proj_cross_ratio_chasles_steiner"],
   "techniques": ["pole-polar", "cross-ratio projection"],
   "hints": ["Let T be the intersection of the tangents at A and C; AC is the polar of T", "If T is on BD, a secant through T meets AC at X with (B,D;T,X) = -1", "Project this range from A onto the circle"],
   "solution_outline": "Projecting from A sends B, D, T, X to B, D, A, C on the circle, so (B,D;A,C) = -1, which in chord lengths is AB*CD = AD*BC. The converse follows by reversing the steps (uniqueness of the harmonic conjugate)."},
]

spec["problem_bank_template"] = {
    "id": "", "title": "", "source": "", "difficulty": 1,
    "statement": "", "linked_items": [], "techniques": [],
    "hints": ["nudge", "key idea", "near-full solution"],
    "solution_outline": "", "common_errors": [],
}

spec["references"] = [
    "Akopyan, Zaslavsky - Geometry of Conics (AMS, 2007)",
    "Evan Chen - Euclidean Geometry in Mathematical Olympiads (MAA, 2016)",
    "H. S. M. Coxeter - Projective Geometry",
    "Yufei Zhao - Lemmas in Euclidean Geometry (MOP notes)",
    "Prasolov - Problems in Plane Geometry",
    "Tabachnikov - Geometry and Billiards (AMS, 2005)",
    "Art of Problem Solving contest archives (use to fill the problem bank with verified citations)",
]

spec["editor_notes"] = [
    "Named triangle-center incidences (Kiepert, Jerabek, Feuerbach hyperbolas; Brocard and Mandart inellipses) should be cross-checked against the Encyclopedia of Triangle Centers before shipping.",
    "Contest citations for problem_archetypes are intentionally descriptive; add verified source references (e.g. from AoPS) in the problem bank.",
    "Items keep their v2.1 ids; ellipse_joachimsthal_normals and parabola_simson_envelope were renamed because the old titles did not match their content."
]

spec["changelog"] = {
  "from": "2.1-imo-expanded",
  "to": "2.2-imo-complete",
  "corrections": [
    "circle_power_radical: statement muddled concentric and coaxal pencils; rewritten",
    "circle_inversion_apollonius: 'first kind' pencil claim and cross-ratio claim corrected (complex cross-ratio is conjugated)",
    "circle_simson_steiner: Steiner line is the reflections of P (homothety (P,2) of the Simson line), not a reflection of the Simson line; added deltoid and PH-midpoint facts",
    "circle_butterfly_miquel: v2.1 dropped the actual Butterfly Theorem; restored and separated from cross-ratio (moved to proj_cross_ratio_chasles_steiner)",
    "parabola_fregier_focal_chord: statement was garbled (two separate theorems); split and Fregier point (x0+4a, -y0) added",
    "parabola_faure_lambert: degenerate case was wrong (a tangent cannot pass through F)",
    "parabola_simson_envelope: envelope of Simson lines is the Steiner deltoid, not a parabola family; replaced by the Simson line of the focus (= vertex tangent)",
    "ellipse_isogonal_focal: 'director circle of F2' corrected to circle centered F2, radius 2a; tangent is the external bisector; added d1*d2 = b^2",
    "ellipse_billiards_caustics: lines crossing F1F2 have a confocal HYPERBOLA caustic; only focus-passing orbits alternate through the foci",
    "ellipse_joachimsthal_normals: retitled and rewritten as Apollonius hyperbola / evolute; Joachimsthal's integral moved to the billiards item",
    "hyperbola_fregier_chord: replaced vague 'involution' claim with the Fregier point formula and the rectangular case (point at infinity)"
  ],
  "additions": {
    "new_sections": ["foundations", "projective_toolkit", "triangle_conics", "circle_conic_interplay", "extremal_and_number_theory"],
    "new_item_fields": ["difficulty", "prerequisites", "cross_links", "proof_techniques", "common_pitfalls", "problem_archetypes"],
    "new_top_level": ["item_schema", "difficulty_scale", "notation_conventions", "learning_path", "seed_problem_bank", "problem_bank_template", "references", "editor_notes", "changelog"],
    "new_global_controls": ["affine_transformation_toggle", "projective_normalizer", "conic_pencil_slider", "joukowski_overlay", "parameter_chord_calculator"]
  }
}

# ---------------------------------------------------------------------------
# 6. VALIDATE
# ---------------------------------------------------------------------------
all_items = {}
for s in spec["sections"]:
    for it in s["items"]:
        assert it["id"] not in all_items, "duplicate id " + it["id"]
        all_items[it["id"]] = it
errs = []
for iid, it in all_items.items():
    for f in ["prerequisites", "cross_links"]:
        for r in it[f]:
            if r not in all_items:
                errs.append((iid, f, r))
path_ids = [i for ph in spec["learning_path"] for i in ph["item_ids"]]
for i in path_ids:
    if i not in all_items:
        errs.append(("learning_path", i))
dups = {i for i in path_ids if path_ids.count(i) > 1}
notin = [i for i in all_items if i not in path_ids]
for sp in spec["seed_problem_bank"]:
    for r in sp["linked_items"]:
        if r not in all_items:
            errs.append((sp["id"], r))
print("items:", len(all_items))
print("reference errors:", errs)
print("duplicates in learning path:", dups)
print("items missing from learning path:", notin)
# prerequisite cycle check
visiting, done = set(), set()
def dfs(n):
    if n in done: return
    if n in visiting: raise Exception("cycle at " + n)
    visiting.add(n)
    for p in all_items[n]["prerequisites"]: dfs(p)
    visiting.discard(n); done.add(n)
for n in all_items: dfs(n)
print("prerequisite graph is acyclic")
assert not errs and not dups and not notin

import os
os.makedirs("/mnt/user-data/outputs", exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(base, f, indent=2, ensure_ascii=False)
print("written", OUT, os.path.getsize(OUT), "bytes")
