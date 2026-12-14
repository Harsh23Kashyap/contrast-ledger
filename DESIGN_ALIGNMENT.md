# Post-hoc source-design alignment

This analytic follow-up was added after inspecting the frozen generic covariance grid. It is not part of the prospective primary diagnostic and does not change its inputs or outcomes.

The released helper fits an intercept, group indicators, a feature and feature-by-group interactions in an ordinary unpenalized Logit model. Reparameterize this as one intercept and one feature slope per group. Conditional on the design and the model's independent-observation likelihood, the likelihood factorizes over disjoint groups. Thus the model-based covariance between separate group slopes is zero. If A is the reference-group slope and B another group slope, the interaction is D=B−A, giving Cov(A,D)=−Var(A) and Var(D)=Var(A)+Var(B). Consequently Var(A+D)=Var(B)=Var(D)−Var(A).

For this design, shifting D's interval by A's point estimate uses SE(D), which is at least SE(B). It gives a wider (or equal at zero reference variance) interval than the usual model-based interval for B. This is the relevant stronger structural comparison. Generic positive or weak-negative covariance settings in the52-setting grid should not be treated as representative of this helper's group-specific likelihood.

A post-hoc filter of the frozen grid checks the exact constraint Cov(A,D)=−Var(A). Two settings satisfy it; both translated intervals are wider. The two zero-reference-variance controls also satisfy it and are equal. The filter labels controls separately. These are authored parameter choices, not fitted study values.

This derivation conditions on the fitted design and model-based likelihood. The real study has repeated observations and learned preprocessing; this note does not validate independence, supply a cluster-robust covariance or establish repeated-study coverage. Original fitted coefficients and covariance are unavailable, so no revised paper intervals or changed paper conclusions are claimed. Source code inspection is not author confirmation of intent.
