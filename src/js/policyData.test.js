import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANNUAL_PREMIUM_USD,
  DISCIPLINES,
  INJURY_SCENARIOS,
  buildBagWhatsAppUrl,
  buildEnrollmentWhatsAppUrl,
  calculateBagSummary,
  calculatePremium,
  calculateScenarioImpact,
  formatUsd,
  normalizeApplicantsCount,
  validateApplicantsCount,
  validateDocumentFile,
  validateEnrollmentForm,
} from './policyData.js';

test('DISCIPLINES includes all 11 requested sports options', () => {
  assert.equal(DISCIPLINES.length, 11);
  assert.deepEqual(
    DISCIPLINES.map((d) => d.label),
    [
      'Fútbol',
      'Tenis',
      'Natación',
      'Voleyball',
      'Basket',
      'Pádel',
      'Pickleball',
      'Beach Tenis',
      'Softball',
      'Golf',
      'Otros',
    ]
  );
});

test('formatUsd formats Venezuelan/Spanish currency notation accurately', () => {
  assert.equal(formatUsd(127), '$127,00');
  assert.equal(formatUsd(5000), '$5.000,00');
  assert.equal(formatUsd(10000), '$10.000,00');
  assert.equal(formatUsd(3850.5), '$3.850,50');
});

test('calculatePremium multiplies applicants count by $127 annual premium', () => {
  assert.equal(calculatePremium(1), ANNUAL_PREMIUM_USD);
  assert.equal(calculatePremium(2), 254);
  assert.equal(calculatePremium(4), 508);
  assert.equal(calculatePremium(0), 0);
});

test('normalizeApplicantsCount and validateApplicantsCount enforce 1..50 bounds', () => {
  assert.equal(normalizeApplicantsCount(0), 1);
  assert.equal(normalizeApplicantsCount(NaN), 1);
  assert.equal(normalizeApplicantsCount(7), 7);
  assert.equal(normalizeApplicantsCount(999), 50);

  assert.ok(validateApplicantsCount(0));
  assert.ok(validateApplicantsCount(51));
  assert.ok(validateApplicantsCount(2.5));
  assert.equal(validateApplicantsCount(1), null);
  assert.equal(validateApplicantsCount(12), null);
});

test('calculateScenarioImpact covers injuries within $5,000 GMA limit', () => {
  const ankle = INJURY_SCENARIOS[0];
  const impact = calculateScenarioImpact(ankle);
  assert.equal(impact.totalInvoiceUsd, 3850);
  assert.equal(impact.coveredByGmaUsd, 3850);
  assert.equal(impact.outOfPocketWithPolicyUsd, 0);
  assert.equal(impact.netSavingsAfterPremiumUsd, 3723);
});

test('calculateBagSummary totals policies and annual premium using variable applicantsCount', () => {
  const summary = calculateBagSummary([
    {
      applicantsCount: 1,
      discipline: 'futbol',
      unitPremiumUsd: 127,
      qty: 2,
    },
    {
      applicantsCount: 4,
      discipline: 'padel',
      unitPremiumUsd: 127,
      qty: 1,
    },
  ]);

  assert.equal(summary.totalPolicies, 6);
  assert.equal(summary.totalUsd, 762);
});

test('validateDocumentFile enforces image MIME type and 10 MB limit', () => {
  assert.ok(validateDocumentFile(null));
  assert.ok(validateDocumentFile({ fileType: 'application/pdf', fileSize: 5000 }));
  assert.ok(validateDocumentFile({ fileType: 'image/png', fileSize: 12 * 1024 * 1024 }));
  assert.equal(validateDocumentFile({ fileType: 'image/jpeg', fileSize: 250_000 }), null);
});

test('validateEnrollmentForm rejects missing/invalid fields including document and accepts valid CIVG input', () => {
  const invalid = validateEnrollmentForm({
    fullName: 'Jo',
    memberId: '',
    phone: '123',
    email: 'invalid-email',
    discipline: 'futbol',
    applicantsCount: 0,
    document: null,
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.memberId);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.applicantsCount);
  assert.ok(invalid.errors.document);

  const valid = validateEnrollmentForm({
    fullName: 'Carlos Mendoza',
    memberId: 'CIVG-4821',
    phone: '+58 424 934 6642',
    email: 'carlos@ejemplo.com',
    discipline: 'beach-tenis',
    applicantsCount: 3,
    document: {
      type: 'ci',
      fileName: 'cedula.jpg',
      fileType: 'image/jpeg',
      fileSize: 320_000,
    },
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildEnrollmentWhatsAppUrl targets +58 424 934 6642 with encoded CIVG form data, applicantsCount, and document type', () => {
  const url = buildEnrollmentWhatsAppUrl({
    fullName: 'Carlos Mendoza',
    memberId: 'CIVG-4821',
    phone: '+58 424 934 6642',
    email: 'carlos@ejemplo.com',
    applicantsCount: 3,
    discipline: 'beach-tenis',
    documentType: 'pasaporte',
    documentFileName: 'pasaporte.png',
    refCode: 'CIVG-12345',
  });

  assert.ok(url.startsWith('https://wa.me/584249346642?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Carlos Mendoza'));
  assert.ok(decoded.includes('CIVG-4821'));
  assert.ok(decoded.includes('Número de solicitantes: 3 solicitantes'));
  assert.ok(decoded.includes('Beach Tenis'));
  assert.ok(decoded.includes('Pasaporte (pasaporte.png)'));
  assert.ok(decoded.includes('$381,00'));
});

test('buildBagWhatsAppUrl formats bag summary and optional document context for WhatsApp +58 424 934 6642', () => {
  const url = buildBagWhatsAppUrl(
    [
      {
        applicantsCount: 2,
        discipline: 'pickleball',
        unitPremiumUsd: 127,
        qty: 1,
      },
    ],
    {
      fullName: 'Carlos Mendoza',
      memberId: 'CIVG-4821',
      document: {
        type: 'ci',
        fileName: 'cedula.jpg',
        fileType: 'image/jpeg',
        fileSize: 220_000,
      },
    }
  );

  assert.ok(url.startsWith('https://wa.me/584249346642?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('2 solicitantes'));
  assert.ok(decoded.includes('Pickleball'));
  assert.ok(decoded.includes('Carlos Mendoza'));
  assert.ok(decoded.includes('Documento: C.I. (cedula.jpg)'));
  assert.ok(decoded.includes('$254,00'));
});
