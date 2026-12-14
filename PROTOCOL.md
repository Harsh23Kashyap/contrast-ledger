# Slope Check — prospective diagnostic

Scope: an independent contrast-uncertainty diagnostic motivated by the released `feature_lr_with_group` helper, not a rerun of the private clinical cohort. No patient-level data or clinical decisions.

Inspect and pin the source expression before execution. The reported non-majority slope is a sum of a base and interaction coefficient. Compare (a) translated interaction-only Wald halfwidth1.96×SE_interaction with (b) unconditional sum halfwidth1.96×sqrt(V_base+V_interaction+2Cov). Do not label an author's intent or claim revised published confidence limits: the fitted covariance matrix is unavailable.

Prospective cases: interaction SE in{0.1,0.3}, base/interaction SE ratio in{0.25,0.5,1,2,4}, correlation in{−0.9,−0.5,0,0.5,0.9};50 positive-definite covariance settings. Add2 zero-base-variance controls (one per interaction SE, covariance0), total52. Coefficient base values{−0.4,0,0.4} × interaction{−0.3,0,0.3},468 interval cases. Deterministic Cartesian product, no random seed or model calls. No tuning after results.

Primary: all52 covariance settings' variance/halfwidth differences and Gaussian sampling-model coverage of the interaction-only interval for the sum. Coverage is an analytic diagnostic under joint-normal coefficient errors, not observed empirical coverage or clinical validation. Formula erf(1.96×SE_interaction/(sqrt(2)×SE_sum)); covariance-aware interval baseline erf(1.96/sqrt(2)). Report lower/equal/greater width counts and full ranges, with no null-test or significance claim. Secondary: all468 interval endpoints and zero inclusion; clearly these are authored coefficient settings, not patient outcomes.

Independent checker: direct2×2 quadratic-form matrix calculation versus closed-form implementation; deterministic numerical integration of standard normal density versus analytic erf coverage; exhaustive endpoint arithmetic and PSD checks; zero-base-variance controls must match. Record first outputs before unchanged fresh run and compare byte-identical. Freeze source-pin record, cohort, protocol, runner and checker before any diagnostic outcomes. No model retraining or original-cohort AUC gains.

Application: covariance-aware contrast calculator using a user-specified2×2 covariance, show both formulas/intervals, all predefined cases and export a review note. Inputs remain local. Reject asymmetric/non-PSD covariance and ambiguous negative variance; no confidence/clinical prediction language for arbitrary unverified input. Original paper coefficients can be cited as motivation only, never used to infer their missing covariance.

Linked Tables1/2 read fully; source-expression AST and full-source reading validated before freezing. Reporting-summary/fullworkbook are out of diagnostic numerical scope but coverage gaps must remain explicit. Main article/supplement claims retain source attribution.
