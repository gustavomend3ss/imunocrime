import { CASES } from '../../src/data/cases';
import { BLITZ } from '../../src/data/blitz';
import { writeFileSync } from 'node:fs';
writeFileSync('tests/e2e/cases.json', JSON.stringify({ cases: CASES, blitz: BLITZ }, null, 1));
