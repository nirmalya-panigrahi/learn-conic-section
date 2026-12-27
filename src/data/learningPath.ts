export interface LearningStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  goal: string;
  conceptIds: string[];
  readyCriteria: string[];
}

/**
 * Guided 5-stage Olympiad study path spanning all 69 concepts, ordered by
 * mathematical prerequisite dependencies rather than raw catalogue order.
 */
export const LEARNING_PATH_STAGES: ReadonlyArray<LearningStage> = [
  {
    id: 'stage-1-foundations',
    stageNumber: 1,
    title: 'Foundations & Unified Conics',
    subtitle: 'Power of a point, focus–directrix, and coordinate toolkits',
    goal: 'Build rock-solid algebraic and metric fluency across circles and the single focus–directrix equation before diving into advanced synthetic theorems.',
    conceptIds: [
      'circle_power_radical',
      'conic_unified_focus_directrix',
      'proj_dandelin_spheres',
      'conic_parametrization_toolkit',
      'conic_general_equation_classification',
      'conic_T_S1_polar_toolkit',
      'cc_circle_tangency_loci',
    ],
    readyCriteria: [
      'Can prove three lines concur using the radical center of three chosen circles.',
      'Can derive 1/r1 + 1/r2 = 2/l from r = l / (1 + e cos theta) and explain why a two-branch hyperbola chord gives |1/FP - 1/FQ| = 2/l.',
      'Can write T = 0, T = S1, and S*S1 = T^2 for any second-degree equation without calculus.',
      'Can classify A*x^2 + B*xy + C*y^2 + D*x + E*y + F = 0 including checking det(M) != 0 first.',
    ],
  },
  {
    id: 'stage-2-focal-metric',
    stageNumber: 2,
    title: 'Focal Geometry & Classical Curves',
    subtitle: 'Reflections, tangents, Frégier points, and asymptotes',
    goal: 'Master optical reflection, pedal/auxiliary circles, and the parameter calculus of parabolas, ellipses, and hyperbolas.',
    conceptIds: [
      'parabola_focus_directrix_reflection',
      'parabola_fregier_focal_chord',
      'parabola_faure_lambert',
      'parabola_monge_directrix',
      'parabola_archimedes_midpoints',
      'parabola_simson_envelope',
      'parabola_three_tangents_ratio',
      'parabola_tangent_pair_focal',
      'ellipse_isogonal_focal',
      'ellipse_poncelet_tangent_pair',
      'cc_focal_reflection_circle_unified',
      'ellipse_director_circle',
      'ellipse_conjugate_diameters',
      'ellipse_affine_transfer',
      'ext_support_function_extrema',
      'ellipse_fregier_point',
      'hyperbola_focal_isogonal',
      'hyperbola_director_circle',
      'hyperbola_asymptote_intercepts',
      'hyperbola_fregier_chord',
      'hyperbola_confocal_ivory',
    ],
    readyCriteria: [
      'Can prove Lambert\'s circumcircle theorem for a parabola using the Simson line converse.',
      'Can prove Poncelet\'s tangent-pair theorem (angle APF1 = angle BPF2) in 4 lines using SSS congruence.',
      'Can explain why an ellipse tangent is the external bisector of angle F1PF2 while a hyperbola tangent is the internal bisector.',
      'Can transfer inscribed/circumscribed area bounds between a circle and an ellipse using affine scaling.',
    ],
  },
  {
    id: 'stage-3-circle-olympiad',
    stageNumber: 3,
    title: 'Olympiad Circle Power Tools',
    subtitle: 'Inversion, homothety, Miquel points, Casey, and mixtilinears',
    goal: 'Develop the full Euclidean–inversive circle arsenal used on modern national and international Olympiads.',
    conceptIds: [
      'circle_inversion_apollonius',
      'circle_limiting_points',
      'circle_steiner_porism',
      'circle_simson_steiner',
      'circle_monge_dalembert',
      'circle_spiral_similarity_miquel',
      'circle_butterfly_miquel',
      'circle_casey_ptolemy',
      'circle_feuerbach_inversion',
      'circle_mixtilinear_incircle',
      'circle_pole_polar_brocard',
      'circle_pascal_brianchon',
    ],
    readyCriteria: [
      'Can choose an inversion center (or limiting point) to straighten tangent circles into parallel lines or concentric rings.',
      'Can spot a spiral similarity center from two intersecting circles and chain directly similar triangles.',
      'Can apply Casey\'s theorem with zero-radius point circles (e.g., proving Feuerbach\'s theorem).',
      'Can prove I = mid(UV) for an A-mixtilinear incircle using homothety or sqrt(bc)-inversion.',
    ],
  },
  {
    id: 'stage-4-hyperbola-analytic',
    stageNumber: 4,
    title: 'Special Curves, Normals & Number Theory',
    subtitle: 'Rectangular hyperbolas, concyclicity, complex models, and Vieta jumping',
    goal: 'Connect conic geometry to orthogonal systems, curvature, complex numbers, billiards, and quadratic Diophantine equations.',
    conceptIds: [
      'hyperbola_rectangular_orthocenter',
      'hyperbola_rectangular_characterizations',
      'hyperbola_apollonius_normals',
      'ellipse_joachimsthal_normals',
      'ellipse_billiards_caustics',
      'ellipse_poncelet_graves',
      'cc_concyclic_criteria_osculating',
      'conic_joukowski_complex',
      'ellipse_steiner_marden',
      'ext_pell_vieta_rational_points',
    ],
    readyCriteria: [
      'Can distinguish concyclicity (t1*t2*t3*t4 = +1), orthocentricity (-1), and concurrent normals (-1 and e2 = 0) on xy = k^2.',
      'Can explain why confocal ellipses and hyperbolas intersect orthogonally both synthetically and via w = z + 1/z.',
      'Can execute a complete hyperbolic Vieta jumping proof (such as IMO 1988 P6).',
    ],
  },
  {
    id: 'stage-5-projective-triangle',
    stageNumber: 5,
    title: 'Projective Theory & Triangle Conics',
    subtitle: 'Cross-ratios, DIT, pencils, circular points, and named circum/inconics',
    goal: 'Unify every prior section under projective duality, Desargues Involution, moving points, and barycentric triangle-conic theory.',
    conceptIds: [
      'proj_pole_polar_general',
      'proj_polar_reciprocation_focus',
      'proj_harmonic_complete_quadrilateral',
      'proj_cross_ratio_chasles_steiner',
      'proj_projective_normalization',
      'proj_newton_power_conic',
      'proj_pascal_brianchon_general',
      'proj_carnot_ceva_menelaus',
      'proj_desargues_involution',
      'proj_conic_pencils_nine_point_newton',
      'proj_double_contact_pencil',
      'proj_laguerre_circular_points',
      'proj_moving_points',
      'tri_inconic_foci_isogonal',
      'tri_circumconic_isogonal_conjugation',
      'tri_isotomic_conjugation',
      'proj_barycentric_conics',
      'tri_named_circumconics',
      'tri_named_inconics',
    ],
    readyCriteria: [
      'Can prove the generalized Butterfly Theorem on any conic in 5 lines using Desargues Involution Theorem.',
      'Can identify the exact center locus of a four-point pencil (nine-point conic) versus a four-tangent range (Newton–Gauss line).',
      'Can derive why Jerabek, Kiepert, and Feuerbach hyperbolas pass through H and have centers on the nine-point circle from OH, OK, OI.',
      'Can count projective degrees correctly before applying the Method of Moving Points.',
    ],
  },
];
