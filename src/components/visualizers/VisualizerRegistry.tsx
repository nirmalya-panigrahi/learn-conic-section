import type React from 'react';
import type { VisualizerProps } from '../../types/conics';
import {
  BrocardVisualizer,
  ButterflyCrossRatioVisualizer,
  InversionApolloniusVisualizer,
  PascalVisualizer,
  PowerRadicalVisualizer,
  SimsonSteinerVisualizer,
  SteinerPorismVisualizer,
} from './CircleVisualizers';
import {
  EllipseBilliardsVisualizer,
  EllipseConjugateVisualizer,
  EllipseDirectorVisualizer,
  EllipseJoachimsthalVisualizer,
  EllipsePonceletVisualizer,
  EllipseReflectionVisualizer,
  EllipseSteinerMardenVisualizer,
} from './EllipseVisualizers';
import {
  AffineTransferVisualizer,
  EllipseFregierVisualizer,
  FeuerbachVisualizer,
  MongeDalembertVisualizer,
  ParabolaTangentPairVisualizer,
  ParabolaThreeTangentsVisualizer,
  RectHyperbolaCalcVisualizer,
} from './ExtraCurveVisualizers';
import {
  BarycentricConicsVisualizer,
  CaseyPtolemyVisualizer,
  DandelinSpheresVisualizer,
  DoubleContactPencilVisualizer,
  IsotomicConjugationVisualizer,
  LaguerreCircularPointsVisualizer,
  LimitingPointsVisualizer,
  MixtilinearIncircleVisualizer,
  MovingPointsVisualizer,
  PonceletTangentPairVisualizer,
  SpiralSimilarityMiquelVisualizer,
} from './ExtraOlympiadVisualizers';
import {
  CircleTangencyLociVisualizer,
  ConcyclicConicsVisualizer,
  HarmonicQuadVisualizer,
  JoukowskiComplexVisualizer,
  PolarToolkitVisualizer,
  UnifiedFocusDirectrixVisualizer,
} from './FoundationVisualizers';
import {
  HyperbolaApolloniusVisualizer,
  HyperbolaAsymptoteAreaVisualizer,
  HyperbolaConfocalIvoryVisualizer,
  HyperbolaDirectorVisualizer,
  HyperbolaFocalIsogonalVisualizer,
  HyperbolaFregierVisualizer,
  HyperbolaOrthocenterVisualizer,
} from './HyperbolaVisualizers';
import {
  CarnotInconicVisualizer,
  ChaslesSteinerVisualizer,
  CircumconicLineVisualizer,
  ConicPencilsVisualizer,
  DesarguesInvolutionVisualizer,
  GeneralPascalVisualizer,
  GeneralPolePolarVisualizer,
  InconicIsogonalVisualizer,
  SupportFunctionVisualizer,
  VietaJumpingVisualizer,
} from './OlympiadVisualizers';
import {
  ParabolaArchimedesVisualizer,
  ParabolaFregierVisualizer,
  ParabolaLambertVisualizer,
  ParabolaMongeVisualizer,
  ParabolaPedalVisualizer,
  ParabolaReflectionVisualizer,
} from './ParabolaVisualizers';
import {
  FocalReflectionUnifiedVisualizer,
  GeneralConicClassificationVisualizer,
  NamedCircumconicsVisualizer,
  NamedInconicsVisualizer,
  NewtonPowerConicVisualizer,
  ParametrizationToolkitVisualizer,
  PolarReciprocationFocusVisualizer,
  ProjectiveNormalizationVisualizer,
} from './V22OmittedVisualizers';

export const VISUALIZER_MAP: Record<string, React.ComponentType<VisualizerProps>> = {
  // Circles (13)
  circle_power_radical: PowerRadicalVisualizer,
  circle_limiting_points: LimitingPointsVisualizer,
  circle_inversion_apollonius: InversionApolloniusVisualizer,
  circle_steiner_porism: SteinerPorismVisualizer,
  circle_pole_polar_brocard: BrocardVisualizer,
  circle_pascal_brianchon: PascalVisualizer,
  circle_simson_steiner: SimsonSteinerVisualizer,
  circle_butterfly_miquel: ButterflyCrossRatioVisualizer,
  circle_spiral_similarity_miquel: SpiralSimilarityMiquelVisualizer,
  circle_monge_dalembert: MongeDalembertVisualizer,
  circle_casey_ptolemy: CaseyPtolemyVisualizer,
  circle_feuerbach_inversion: FeuerbachVisualizer,
  circle_mixtilinear_incircle: MixtilinearIncircleVisualizer,

  // Parabola (8)
  parabola_focus_directrix_reflection: ParabolaReflectionVisualizer,
  parabola_fregier_focal_chord: ParabolaFregierVisualizer,
  parabola_faure_lambert: ParabolaLambertVisualizer,
  parabola_monge_directrix: ParabolaMongeVisualizer,
  parabola_archimedes_midpoints: ParabolaArchimedesVisualizer,
  parabola_simson_envelope: ParabolaPedalVisualizer,
  parabola_three_tangents_ratio: ParabolaThreeTangentsVisualizer,
  parabola_tangent_pair_focal: ParabolaTangentPairVisualizer,

  // Ellipse (11)
  ellipse_isogonal_focal: EllipseReflectionVisualizer,
  ellipse_poncelet_tangent_pair: PonceletTangentPairVisualizer,
  ellipse_billiards_caustics: EllipseBilliardsVisualizer,
  ellipse_joachimsthal_normals: EllipseJoachimsthalVisualizer,
  ellipse_poncelet_graves: EllipsePonceletVisualizer,
  ellipse_director_circle: EllipseDirectorVisualizer,
  ellipse_conjugate_diameters: EllipseConjugateVisualizer,
  ellipse_steiner_marden: EllipseSteinerMardenVisualizer,
  ellipse_fregier_point: EllipseFregierVisualizer,
  ellipse_affine_transfer: AffineTransferVisualizer,
  ext_support_function_extrema: SupportFunctionVisualizer,

  // Hyperbola (9)
  hyperbola_rectangular_orthocenter: HyperbolaOrthocenterVisualizer,
  hyperbola_apollonius_normals: HyperbolaApolloniusVisualizer,
  hyperbola_asymptote_intercepts: HyperbolaAsymptoteAreaVisualizer,
  hyperbola_fregier_chord: HyperbolaFregierVisualizer,
  hyperbola_confocal_ivory: HyperbolaConfocalIvoryVisualizer,
  hyperbola_director_circle: HyperbolaDirectorVisualizer,
  hyperbola_focal_isogonal: HyperbolaFocalIsogonalVisualizer,
  hyperbola_rectangular_characterizations: RectHyperbolaCalcVisualizer,
  ext_pell_vieta_rational_points: VietaJumpingVisualizer,

  // Projective & Unified (28)
  conic_unified_focus_directrix: UnifiedFocusDirectrixVisualizer,
  proj_dandelin_spheres: DandelinSpheresVisualizer,
  conic_parametrization_toolkit: ParametrizationToolkitVisualizer,
  conic_general_equation_classification: GeneralConicClassificationVisualizer,
  conic_T_S1_polar_toolkit: PolarToolkitVisualizer,
  conic_joukowski_complex: JoukowskiComplexVisualizer,
  cc_focal_reflection_circle_unified: FocalReflectionUnifiedVisualizer,
  cc_concyclic_criteria_osculating: ConcyclicConicsVisualizer,
  cc_circle_tangency_loci: CircleTangencyLociVisualizer,
  proj_pole_polar_general: GeneralPolePolarVisualizer,
  proj_polar_reciprocation_focus: PolarReciprocationFocusVisualizer,
  proj_harmonic_complete_quadrilateral: HarmonicQuadVisualizer,
  proj_cross_ratio_chasles_steiner: ChaslesSteinerVisualizer,
  proj_projective_normalization: ProjectiveNormalizationVisualizer,
  proj_newton_power_conic: NewtonPowerConicVisualizer,
  proj_pascal_brianchon_general: GeneralPascalVisualizer,
  proj_carnot_ceva_menelaus: CarnotInconicVisualizer,
  proj_desargues_involution: DesarguesInvolutionVisualizer,
  proj_conic_pencils_nine_point_newton: ConicPencilsVisualizer,
  proj_double_contact_pencil: DoubleContactPencilVisualizer,
  proj_laguerre_circular_points: LaguerreCircularPointsVisualizer,
  proj_moving_points: MovingPointsVisualizer,
  tri_inconic_foci_isogonal: InconicIsogonalVisualizer,
  tri_circumconic_isogonal_conjugation: CircumconicLineVisualizer,
  tri_isotomic_conjugation: IsotomicConjugationVisualizer,
  proj_barycentric_conics: BarycentricConicsVisualizer,
  tri_named_circumconics: NamedCircumconicsVisualizer,
  tri_named_inconics: NamedInconicsVisualizer,
};

export function getVisualizerComponent(conceptId: string): React.ComponentType<VisualizerProps> | null {
  return VISUALIZER_MAP[conceptId] ?? null;
}
