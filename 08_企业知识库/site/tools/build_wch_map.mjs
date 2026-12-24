#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCHEMA_VERSION = '1.1.0';
const GENERATOR_VERSION = '1.1.0';
const PROJECT_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const INPUTS = [
  { path: 'kb/sources/brand_products.json', required: true },
  { path: 'kb/sources/esab_products.json', required: false },
];

const OUTPUT_JSON = 'kb/sources/wch_cross_reference.json';
const SITE_OUTPUT_JSON = 'site/data/wch-cross-reference.json';
const OUTPUT_CSV = 'kb/sources/wch_cross_reference.csv';
const SITE_OUTPUT_CSV = 'site/data/wch-cross-reference.csv';

const SOURCE_FIELDS = [
  'part_number',
  'brand',
  'process',
  'product_name',
  'compatible_equipment',
  'specifications',
  'category_code',
  'page',
  'source_type',
  'category_zh',
];

const DISCLAIMER =
  'WCH references are internal identification cross-references only. They do not assert compatibility, fitment, interchangeability, engineering verification, inventory availability, production SKUs, or mass-production status. Engineering verification is required before any selection or use.';

const compareText = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function uniqueSorted(values) {
  return [...new Set(values)].sort(compareText);
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function shortHash(value) {
  return sha256(value).slice(0, 8).toUpperCase();
}

function normalizePartNumber(value) {
  return String(value)
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function normalizeBrandIdentity(value) {
  return String(value)
    .normalize('NFKC')
    .trim()
    .replace(/\s+/gu, ' ')
    .toUpperCase();
}

function normalizeBrandForReference(value) {
  const normalized = String(value)
    .normalize('NFKC')
    .toUpperCase()
    .replace(/&/g, ' AND ')
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!normalized) {
    throw new Error(`Brand cannot be normalized to a readable WCH component: ${JSON.stringify(value)}`);
  }
  return normalized;
}

function requiredDisplayText(value, field, sourceFile, sourceIndex) {
  if (value === null || value === undefined || String(value).trim() === '') {
    throw new Error(`Missing ${field} at ${sourceFile} source_index=${sourceIndex}`);
  }
  return String(value);
}

function parseJson(buffer, sourceFile) {
  const text = buffer.toString('utf8').replace(/^\uFEFF/, '');
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON in ${sourceFile}: ${error.message}`, { cause: error });
  }
}

async function readInputs() {
  const loaded = [];

  for (const input of INPUTS) {
    let buffer;
    try {
      buffer = await readFile(resolve(PROJECT_ROOT, input.path));
    } catch (error) {
      if (!input.required && error.code === 'ENOENT') {
        loaded.push({ ...input, present: false, buffer: null, rows: [] });
        continue;
      }
      throw new Error(`Cannot read ${input.required ? 'required' : 'optional'} input ${input.path}: ${error.message}`, {
        cause: error,
      });
    }

    const rows = parseJson(buffer, input.path);
    if (!Array.isArray(rows) || rows.some((row) => !Array.isArray(row))) {
      throw new Error(`${input.path} must be a two-dimensional array`);
    }
    loaded.push({ ...input, present: true, buffer, rows });
  }

  return loaded;
}

function collectMappings(inputs) {
  const groups = new Map();
  const inputByProcess = { MIG: 0, TIG: 0 };
  const sourceFiles = {};
  let sourceRows = 0;
  let inputRows = 0;
  let ignoredRows = 0;

  for (const input of inputs) {
    const fileStats = { present: input.present, sourceRows: 0, inputRows: 0 };
    sourceFiles[input.path] = fileStats;

    for (let index = 0; index < input.rows.length; index += 1) {
      const rawRecord = input.rows[index];
      const sourceIndex = index + 1;
      sourceRows += 1;
      fileStats.sourceRows += 1;

      if (rawRecord.length !== SOURCE_FIELDS.length) {
        throw new Error(
          `Expected ${SOURCE_FIELDS.length} columns at ${input.path} source_index=${sourceIndex}; received ${rawRecord.length}`,
        );
      }

      const process = String(rawRecord[2] ?? '').trim().toUpperCase();
      if (process !== 'MIG' && process !== 'TIG') {
        ignoredRows += 1;
        continue;
      }

      const originalPartNumber = requiredDisplayText(rawRecord[0], 'part_number', input.path, sourceIndex);
      const originalBrand = requiredDisplayText(rawRecord[1], 'brand', input.path, sourceIndex);
      const brandIdentity = normalizeBrandIdentity(originalBrand);
      const normalizedPartNumber = normalizePartNumber(originalPartNumber);
      if (!normalizedPartNumber) {
        throw new Error(
          `Part number has no ASCII letters/digits after normalization at ${input.path} source_index=${sourceIndex}: ${JSON.stringify(originalPartNumber)}`,
        );
      }

      inputRows += 1;
      fileStats.inputRows += 1;
      inputByProcess[process] += 1;

      const groupKey = JSON.stringify([process, brandIdentity, normalizedPartNumber]);
      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          process,
          brandIdentity,
          normalizedPartNumber,
          brandVariants: new Set(),
          originalPartNumbers: new Set(),
          productNames: new Set(),
          sources: new Set(),
          sourceRecords: [],
        });
      }

      const group = groups.get(groupKey);
      group.brandVariants.add(originalBrand);
      group.originalPartNumbers.add(originalPartNumber);
      if (rawRecord[3] !== null && rawRecord[3] !== undefined && String(rawRecord[3]) !== '') {
        group.productNames.add(String(rawRecord[3]));
      }
      group.sources.add(input.path);
      group.sourceRecords.push({
        source_file: input.path,
        source_index: sourceIndex,
        original_part_number: originalPartNumber,
        product_name: rawRecord[3] === null || rawRecord[3] === undefined ? '' : String(rawRecord[3]),
        source_page: rawRecord[7] === null || rawRecord[7] === undefined ? '' : String(rawRecord[7]),
        source_type: rawRecord[8] === null || rawRecord[8] === undefined ? '' : String(rawRecord[8]),
        raw_record: rawRecord,
      });
    }
  }

  const anomalies = [];
  const mappings = [...groups.values()]
    .sort((left, right) =>
      compareText(
        JSON.stringify([left.process, left.brandIdentity, left.normalizedPartNumber]),
        JSON.stringify([right.process, right.brandIdentity, right.normalizedPartNumber]),
      ),
    )
    .map((group) => {
      const originalPartNumbers = [...group.originalPartNumbers].sort(compareText);
      const referenceBrand = [...group.brandVariants].sort(compareText)[0];
      const normalizationCollision = originalPartNumbers.length > 1;
      const baseReference = `WCH-${group.process}-${normalizeBrandForReference(referenceBrand)}-${group.normalizedPartNumber}`;
      const collisionHash = normalizationCollision
        ? shortHash(
            JSON.stringify([
              group.process,
              group.brandIdentity,
              group.normalizedPartNumber,
              originalPartNumbers,
            ]),
          )
        : '';
      const wchReference = normalizationCollision ? `${baseReference}-${collisionHash}` : baseReference;
      const sourceRecords = [...group.sourceRecords].sort(
        (left, right) =>
          compareText(left.source_file, right.source_file) || left.source_index - right.source_index,
      );
      const sourceReferences = originalPartNumbers.map((value) => {
        const records = sourceRecords.filter((record) => record.original_part_number === value);
        const bases = uniqueSorted(records.map((record) => {
          const metadata = Array.isArray(record.raw_record) ? String(record.raw_record[5] ?? '') : '';
          return metadata.match(/(?:^|;\s*)part_number_basis=([^;]+)/)?.[1] ?? 'source_part_number';
        }));
        return {
          value,
          part_number_basis: bases.length === 1 ? bases[0] : 'mixed_source_number_basis',
          catalog_sku_only: bases.every((basis) => basis.startsWith('fallback_')),
          source_record_count: records.length,
        };
      });

      const mapping = {
        wch_reference: wchReference,
        process: group.process,
        reference_brand: referenceBrand,
        normalized_part_number: group.normalizedPartNumber,
        original_part_numbers: originalPartNumbers,
        source_references: sourceReferences,
        part_number_basis: uniqueSorted(sourceReferences.map((reference) => reference.part_number_basis)).join(' | '),
        catalog_sku_only: sourceReferences.every((reference) => reference.catalog_sku_only),
        aliases: originalPartNumbers.slice(1),
        product_names: [...group.productNames].sort(compareText),
        sources: [...group.sources].sort(compareText),
        source_records: sourceRecords,
        source_record_count: sourceRecords.length,
        mapping_type: 'identification_cross_reference',
        verification_status: 'engineering_verification_required',
        normalization_collision: normalizationCollision,
        collision_hash: collisionHash,
      };

      if (normalizationCollision) {
        anomalies.push({
          type: 'normalization_collision',
          process: mapping.process,
          reference_brand: mapping.reference_brand,
          normalized_part_number: mapping.normalized_part_number,
          original_part_numbers: mapping.original_part_numbers,
          wch_reference: mapping.wch_reference,
          collision_hash: collisionHash,
          resolution: 'merged_with_deterministic_sha256_suffix',
        });
      }

      return mapping;
    });

  const references = new Set();
  for (const mapping of mappings) {
    if (!mapping.wch_reference.startsWith('WCH-')) {
      throw new Error(`Invalid WCH prefix: ${mapping.wch_reference}`);
    }
    if (references.has(mapping.wch_reference)) {
      throw new Error(`Duplicate WCH reference detected; refusing to overwrite: ${mapping.wch_reference}`);
    }
    references.add(mapping.wch_reference);
  }

  const coveredRows = mappings.reduce((total, mapping) => total + mapping.source_record_count, 0);
  if (coveredRows !== inputRows) {
    throw new Error(`Coverage check failed: ${coveredRows} mapped source rows versus ${inputRows} input rows`);
  }

  const outputByProcess = { MIG: 0, TIG: 0 };
  for (const mapping of mappings) outputByProcess[mapping.process] += 1;

  const counts = {
    sourceRows,
    inputRows,
    ignoredRows,
    uniqueMappings: mappings.length,
    mergedRows: inputRows - mappings.length,
    MIG: outputByProcess.MIG,
    TIG: outputByProcess.TIG,
    ESAB: mappings.filter((mapping) => normalizeBrandIdentity(mapping.reference_brand) === 'ESAB').length,
    inputMIG: inputByProcess.MIG,
    inputTIG: inputByProcess.TIG,
    inputESAB: mappings
      .filter((mapping) => normalizeBrandIdentity(mapping.reference_brand) === 'ESAB')
      .reduce((total, mapping) => total + mapping.source_record_count, 0),
    catalogSkuOnlyMappings: mappings.filter((mapping) => mapping.catalog_sku_only).length,
    normalizationCollisions: anomalies.length,
    normalizationCollisionRows: anomalies.reduce((total, anomaly) => {
      const mapping = mappings.find((candidate) => candidate.wch_reference === anomaly.wch_reference);
      return total + (mapping?.source_record_count ?? 0);
    }, 0),
    sourceFiles,
  };

  return { mappings, anomalies, counts };
}

function inputFingerprint(inputs) {
  const hash = createHash('sha256');
  hash.update(`wch-map-generator=${GENERATOR_VERSION}\nschema=${SCHEMA_VERSION}\n`);
  for (const input of inputs) {
    hash.update(`${input.path}\0${input.present ? 'present' : 'missing'}\0`);
    if (input.present) hash.update(input.buffer);
    hash.update('\0');
  }
  return hash.digest('hex');
}

async function generatedAtFor(fingerprint) {
  try {
    const previous = parseJson(await readFile(resolve(PROJECT_ROOT, OUTPUT_JSON)), OUTPUT_JSON);
    if (
      previous.schemaVersion === SCHEMA_VERSION &&
      previous.inputFingerprint === fingerprint &&
      typeof previous.generatedAt === 'string'
    ) {
      return previous.generatedAt;
    }
  } catch {
    // A missing, stale, or malformed previous output must not prevent regeneration.
  }
  return new Date().toISOString();
}

function csvCell(value) {
  let text;
  if (value === null || value === undefined) text = '';
  else if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function makeCsv(mappings) {
  const columns = [
    'wch_reference',
    'process',
    'reference_brand',
    'normalized_part_number',
    'original_part_numbers',
    'source_references',
    'part_number_basis',
    'catalog_sku_only',
    'aliases',
    'product_names',
    'sources',
    'source_records',
    'source_record_count',
    'mapping_type',
    'verification_status',
    'normalization_collision',
    'collision_hash',
  ];
  const lines = [columns.map(csvCell).join(',')];
  for (const mapping of mappings) {
    lines.push(columns.map((column) => csvCell(mapping[column])).join(','));
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

async function main() {
  const inputs = await readInputs();
  const { mappings, anomalies, counts } = collectMappings(inputs);
  const fingerprint = inputFingerprint(inputs);
  const output = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: await generatedAtFor(fingerprint),
    inputFingerprint: fingerprint,
    counts,
    disclaimer: DISCLAIMER,
    sourceFields: SOURCE_FIELDS,
    anomalies,
    mappings,
  };

  const json = `${JSON.stringify(output, null, 2)}\n`;
  const csv = makeCsv(mappings);
  const outputPaths = [OUTPUT_JSON, SITE_OUTPUT_JSON, OUTPUT_CSV, SITE_OUTPUT_CSV];
  await Promise.all(
    [...new Set(outputPaths.map((outputPath) => dirname(resolve(PROJECT_ROOT, outputPath))))].map((directory) =>
      mkdir(directory, { recursive: true }),
    ),
  );

  await writeFile(resolve(PROJECT_ROOT, OUTPUT_JSON), json, 'utf8');
  await writeFile(resolve(PROJECT_ROOT, SITE_OUTPUT_JSON), json, 'utf8');
  await writeFile(resolve(PROJECT_ROOT, OUTPUT_CSV), csv, 'utf8');
  await writeFile(resolve(PROJECT_ROOT, SITE_OUTPUT_CSV), csv, 'utf8');

  console.log(
    JSON.stringify(
      {
        outputs: outputPaths,
        counts,
        anomalyTotal: anomalies.length,
        anomalyPreview: anomalies.slice(0, 20),
        publicUrl: '/data/wch-cross-reference.json',
      },
      null,
      2,
    ),
  );
}

await main();
