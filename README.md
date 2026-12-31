# Contrast Ledger

A covariance-aware two-coefficient contrast calculator and a fixed mathematical diagnostic motivated by the released analysis helper in Adler and colleagues' 2024 sensed-behavior reliability study.

[Website](https://harsh23kashyap.github.io/contrast-ledger/) · [Original paper](https://www.nature.com/articles/s44184-024-00057-y) · [Findings](FINDINGS.md)

For a sum of base and interaction coefficients, the usual unconditional variance includes both variances and twice their covariance. The pinned helper instead shifts an interaction interval by the base point estimate. This repository compares the two calculations across 52 prospectively authored covariance settings and 468 coefficient cases. It does not recalculate the paper's intervals: the fitted covariance and original sensor data are unavailable.

For the helper’s independent-group likelihood, the translated interval is wider than the usual subgroup-slope interval; the default calculator case respects that design. `DESIGN_ALIGNMENT.md` explains this post-hoc structural comparison. In the separate generic covariance grid, translated intervals are narrower in 38 settings, equal in 4 and wider in 10. Those counts are not frequencies for the source model. Analytic coverage under a stated joint-normal error model ranges from 30.968% to 99.9988%. These are mathematical diagnostics, not empirical coverage, affected patient counts or evidence of clinical improvement. Full limitations and the source calculation are documented.

## Run and inspect

Python 3.12+ standard library and Node 18+ for the independent browser-math comparison:

```sh
python3 analyze.py results/new-run
python3 check.py results/new-run
python3 check_site.py
node check_web_math.mjs
python3 -m http.server 8000 --directory website
```

Use a new output directory. The independent checker uses exact rational quadratic forms and numerical normal-density integration. All 52 covariance settings and 936 intervals are checked. A fresh run is byte-identical. Seven prospective inputs remain sealed; source/protocol commit `93f474d`, seal `4a7ceec` preceded calculation.

The workbench offers all frozen settings, a separate user calculator, explicit covariance geometry, finite tracing, local notes and a source/assumptions-aware export. It does not upload input or assess a person's health.

## Sources

Adler, Stamatis, Meyerhoff, Mohr, Wang, Aranovich, Sen and Choudhury, *Measuring algorithmic bias to analyze the reliability of AI tools that predict depression risk using smartphone sensed-behavioral data*, npj Mental Health Research 3:17 (2024), DOI 10.1038/s44184-024-00057-y.

[Released helper snapshot](https://github.com/dadler6/reliability_depression_ml/tree/92cb8cd8cfb5e3d19f973fb00b811aa0ca07a6ee). No upstream code, private study data or source-paper assets are redistributed here. `SOURCE_PIN.json` identifies the fully read helper and its file hash. Source code has no declared license; this repository supplies an independent mathematical implementation. This is not an author-confirmed defect or an endorsement/collaboration claim. See `PAPER_READ_LEDGER.md` and `QA.md` for reading/test coverage and explicit gaps.
