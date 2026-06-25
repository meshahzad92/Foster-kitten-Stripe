// Rules System Reorganization Plan

/*
Current structure:
src/features/analytics/rules/
├── engine.ts
├── types.ts
├── definitions/
│   ├── index.ts
│   ├── weightMonitoring.ts
│   ├── weightRange.ts
│   ├── stoolMonitoring.ts
│   ├── stoolHealth.ts
│   └── uriSeverity.ts
└── index.ts

New structure:
src/features/analytics/rules/
├── engine.ts
├── types.ts
├── definitions/
│   ├── weight/
│   │   ├── index.ts
│   │   ├── weightMonitoring.ts
│   │   └── weightRange.ts
│   ├── stool/
│   │   ├── index.ts
│   │   ├── stoolMonitoring.ts
│   │   └── stoolHealth.ts
│   ├── uri/
│   │   ├── index.ts
│   │   ├── uriSeverity.ts
│   │   └── [future rules here]
│   └── index.ts
└── index.ts
*/