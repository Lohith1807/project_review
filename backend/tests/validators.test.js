import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBatch } from '../src/utils/batchNormalizer.js';
import { validateLoginInput, validateRegisterInput } from '../src/validators/authValidator.js';
import {
  validateEvaluateProjectInput,
  validateObjectId,
  validateSubmitProjectInput
} from '../src/validators/projectValidator.js';

describe('batchNormalizer', () => {
  it('normalizes short and full batch ranges', () => {
    assert.equal(normalizeBatch('24-28'), '2024-28');
    assert.equal(normalizeBatch('2024 / 2028'), '2024-28');
    assert.equal(normalizeBatch(' 2023-27 '), '2023-27');
    assert.equal(normalizeBatch(''), '');
  });
});

describe('authValidator', () => {
  it('validates and normalizes registration input', () => {
    const result = validateRegisterInput({
      name: '  Alice  ',
      email: 'Alice@Example.com ',
      password: 'secret',
      role: 'STUDENT'
    });
    assert.deepEqual(result, {
      name: 'Alice',
      email: 'alice@example.com',
      password: 'secret',
      role: 'student'
    });
  });

  it('rejects invalid email or role', () => {
    assert.throws(() => validateRegisterInput({ name: 'A', email: 'bad', password: 'secret' }), /valid email/i);
    assert.throws(() => validateRegisterInput({ name: 'A', email: 'a@b.com', password: 'secret', role: 'admin' }), /Invalid role/i);
    assert.throws(() => validateLoginInput({ email: 'a@b.com', password: '' }), /Password is required/i);
  });
});

describe('projectValidator', () => {
  it('validates Mongo ObjectId format', () => {
    assert.equal(validateObjectId('507f1f77bcf86cd799439011'), '507f1f77bcf86cd799439011');
    assert.throws(() => validateObjectId('export-all'), /Invalid ID format/i);
  });

  it('validates submission payload and required files', () => {
    const dummyFile = { originalname: 'test.png', mimetype: 'image/png', buffer: Buffer.from('abc') };
    const result = validateSubmitProjectInput(
      {
        teamLead: 'Lead',
        registrationNumber: 'REG1',
        members: JSON.stringify([{ name: 'M1', registrationNumber: 'R2', email: 'M1@Test.com' }]),
        githubLink: 'https://github.com/org/repo',
        deploymentLink: 'https://app.vercel.app',
        batch: '2024-28'
      },
      { initialImage: [dummyFile], finalImage: [dummyFile], report: [dummyFile] }
    );
    assert.equal(result.members[0].email, 'm1@test.com');
    assert.throws(() => validateSubmitProjectInput({ teamLead: 'Lead' }, {}), /Registration number/i);
  });

  it('validates evaluation marks bounds', () => {
    assert.throws(
      () => validateEvaluateProjectInput({ status: 'Approved', marks: [{ studentName: 'A', marks: 11 }] }),
      /between 0 and 10/i
    );
    const valid = validateEvaluateProjectInput({
      feedback: ' Good ',
      status: 'Approved',
      marks: [{ studentName: 'A', marks: 9 }]
    });
    assert.equal(valid.feedback, 'Good');
    assert.equal(valid.marks[0].marks, 9);
  });
});
