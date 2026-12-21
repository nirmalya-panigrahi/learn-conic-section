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

export const VISUALIZER_MAP: Record<string, React.ComponentType<VisualizerProps>> = {
  // Circles (9)
  circle_power_radical: PowerRadicalVisualizer,
  circle_inversion_apollonius: InversionApolloniusVisualizer,
  circle_steiner_porism: SteinerPorismVisualizer,
  circle_pole_polar_brocard: BrocardVisualizer,
  circle_pascal_brianchon: PascalVisualizer,
  circle_simson_steiner: SimsonSteinerVisualizer,
  circle_butterfly_miquel: ButterflyCrossRatioVisualizer,
  circle_monge_dalembert: MongeDalembertVisualizer,
  circle_feuerbach_inversion: FeuerbachVisualizer,

  // Parabola (8)
  parabola_focus_directrix_reflection: ParabolaReflectionVisualizer,
  parabola_fregier_focal_chord: ParabolaFregierVisualizer,
  parabola_faure_lambert: ParabolaLambertVisualizer,
  parabola_monge_directrix: ParabolaMongeVisualizer,
  parabola_archimedes_midpoints: ParabolaArchimedesVisualizer,
  parabola_simson_envelope: ParabolaPedalVisualizer,
  parabola_three_tangents_ratio: ParabolaThreeTangentsVisualizer,
  parabola_tangent_pair_focal: ParabolaTangentPairVisualizer,

  // Ellipse (10)
  ellipse_isogonal_focal: EllipseReflectionVisualizer,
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

  // Projective & Unified (14)
  conic_unified_focus_directrix: UnifiedFocusDirectrixVisualizer,
  conic_T_S1_polar_toolkit: PolarToolkitVisualizer,
  conic_joukowski_complex: JoukowskiComplexVisualizer,
  cc_concyclic_criteria_osculating: ConcyclicConicsVisualizer,
  cc_circle_tangency_loci: CircleTangencyLociVisualizer,
  proj_pole_polar_general: GeneralPolePolarVisualizer,
  proj_harmonic_complete_quadrilateral: HarmonicQuadVisualizer,
  proj_cross_ratio_chasles_steiner: ChaslesSteinerVisualizer,
  proj_pascal_brianchon_general: GeneralPascalVisualizer,
  proj_carnot_ceva_menelaus: CarnotInconicVisualizer,
  proj_desargues_involution: DesarguesInvolutionVisualizer,
  proj_conic_pencils_nine_point_newton: ConicPencilsVisualizer,
  tri_inconic_foci_isogonal: InconicIsogonalVisualizer,
  tri_circumconic_isogonal_conjugation: CircumconicLineVisualizer,
};

export function getVisualizerComponent(conceptId: string): React.ComponentType<VisualizerProps> | null {
  return VISUALIZER_MAP[conceptId] ?? null;
}
