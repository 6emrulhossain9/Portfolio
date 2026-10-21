import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cloneDefaultCMSData,
  updateOwnerProfile,
  updateResumeConfig,
  updateCustomThemeConfig,
  updateAdminPasscode,
  upsertProject,
  deleteProject,
  upsertNote,
  deleteNote,
  addContactSubmission,
  toggleSubmissionRead,
  addFeedbackItem,
  upsertFolioKnowledgeItem,
  deleteFolioKnowledgeItem
} from './cms.ts';
import { verifyPasscode } from './validation.ts';
import { synthesizeIntelligentFolioReply, parseAdminTrainingTurn } from './folioEngine.ts';

test('cloneDefaultCMSData: returns full profile, resume config, customTheme, and SHA-256 passcode hash without plaintext passcode', () => {
  const data = cloneDefaultCMSData();
  assert.equal(data.owner.handle, '6emrulhossain9');
  assert.equal(data.owner.name, 'Md. Emrul Hossain');
  assert.ok(data.owner.avatarUrl.length > 0);
  assert.ok(data.resume.title.includes('Curriculum Vitae'));
  assert.ok(data.adminPasscodeHash.startsWith('sha256:'));
  assert.equal((data as Record<string, unknown>).adminPasscode, undefined);
  assert.ok(data.projects.length >= 6);
  assert.ok(data.zooniverseProjects.length >= 7);
  assert.ok(data.customTheme.name.length > 0);
});

test('updateOwnerProfile, updateResumeConfig, and updateCustomThemeConfig: updates owner, resume, and custom theme tokens cleanly', () => {
  const initial = cloneDefaultCMSData();
  const updatedOwner = updateOwnerProfile(initial, {
    headline: 'Cloud Security Engineer · Dhaka',
    avatarUrl: 'https://example.com/photo.jpg'
  });
  assert.equal(updatedOwner.owner.headline, 'Cloud Security Engineer · Dhaka');
  assert.equal(updatedOwner.owner.avatarUrl, 'https://example.com/photo.jpg');

  const updatedResume = updateResumeConfig(updatedOwner, {
    targetRole: 'Principal Cloud Security Architect',
    availability: 'Available Immediately'
  });
  assert.equal(updatedResume.resume.targetRole, 'Principal Cloud Security Architect');
  assert.equal(updatedResume.resume.availability, 'Available Immediately');

  const updatedTheme = updateCustomThemeConfig(updatedResume, {
    name: 'Midnight Titanium',
    accent: '#6366f1',
    glassBlurPx: 40,
    cardRadiusPx: 24
  });
  assert.equal(updatedTheme.customTheme.name, 'Midnight Titanium');
  assert.equal(updatedTheme.customTheme.accent, '#6366f1');
  assert.equal(updatedTheme.customTheme.glassBlurPx, 40);
  assert.equal(updatedTheme.customTheme.cardRadiusPx, 24);
});

test('updateAdminPasscode: permanently replaces previous secret code hash and invalidates old code', () => {
  const initial = cloneDefaultCMSData();
  assert.equal(verifyPasscode('6emrulhossain9', initial.adminPasscodeHash), true);

  const afterChange = updateAdminPasscode(initial, 'ultra-secret-vault-99');
  assert.notEqual(afterChange.adminPasscodeHash, initial.adminPasscodeHash);
  // Old code must be completely rejected
  assert.equal(verifyPasscode('6emrulhossain9', afterChange.adminPasscodeHash), false);
  // New code must be accepted
  assert.equal(verifyPasscode('ultra-secret-vault-99', afterChange.adminPasscodeHash), true);
});

test('upsertProject and deleteProject: adds, modifies, and removes projects', () => {
  const initial = cloneDefaultCMSData();
  const baseCount = initial.projects.length;

  const newProj = {
    ...initial.projects[0],
    id: 'p-custom-99',
    slug: 'custom-security-lab',
    title: 'Custom Security Lab'
  };

  const afterAdd = upsertProject(initial, newProj);
  assert.equal(afterAdd.projects.length, baseCount + 1);
  assert.equal(afterAdd.projects[0].title, 'Custom Security Lab');

  const afterUpdate = upsertProject(afterAdd, {
    ...newProj,
    title: 'Updated Security Lab'
  });
  assert.equal(afterUpdate.projects.length, baseCount + 1);
  assert.equal(afterUpdate.projects[0].title, 'Updated Security Lab');

  const afterDelete = deleteProject(afterUpdate, 'p-custom-99');
  assert.equal(afterDelete.projects.length, baseCount);
});

test('upsertNote and deleteNote: adds and deletes notes', () => {
  const initial = cloneDefaultCMSData();
  const baseCount = initial.notes.length;

  const newNote = {
    ...initial.notes[0],
    id: 'n-custom',
    slug: 'new-writeup',
    title: 'New Writeup'
  };

  const added = upsertNote(initial, newNote);
  assert.equal(added.notes.length, baseCount + 1);

  const removed = deleteNote(added, 'n-custom');
  assert.equal(removed.notes.length, baseCount);
});

test('addContactSubmission and toggleSubmissionRead: manages contact inbox', () => {
  const initial = cloneDefaultCMSData();
  const baseCount = initial.submissions.length;

  const withMsg = addContactSubmission(initial, {
    name: 'Recruiter Jane',
    email: 'jane@example.com',
    intent: 'Internship / Junior role',
    message: 'We would love to interview you for our Cloud Security Internship.'
  });

  assert.equal(withMsg.submissions.length, baseCount + 1);
  const newest = withMsg.submissions[0];
  assert.equal(newest.name, 'Recruiter Jane');
  assert.equal(newest.read, false);

  const toggled = toggleSubmissionRead(withMsg, newest.id);
  assert.equal(toggled.submissions[0].read, true);
});

test('addFeedbackItem and upsertFolioKnowledgeItem: adds visitor feedback and trains Folio AI', () => {
  const initial = cloneDefaultCMSData();
  const withFeedback = addFeedbackItem(initial, {
    name: 'Tanvir Ahmed',
    contact: 'tanvir@example.com',
    category: 'Recommendation',
    rating: 5,
    message: 'Awesome cloud security portfolio!'
  });
  assert.equal(withFeedback.feedbacks[0].name, 'Tanvir Ahmed');

  const baseKnowledge = initial.folioTraining.knowledgeItems.length;
  const trained = upsertFolioKnowledgeItem(initial, {
    id: 'fk-custom',
    topic: 'Preferred Cloud',
    content: 'AWS with Terraform and GitHub Actions.'
  });
  assert.equal(trained.folioTraining.knowledgeItems.length, baseKnowledge + 1);

  const afterRemove = deleteFolioKnowledgeItem(trained, 'fk-custom');
  assert.equal(afterRemove.folioTraining.knowledgeItems.length, baseKnowledge);
});

test('folioEngine: parseAdminTrainingTurn extracts conversational facts and synthesizeIntelligentFolioReply answers accurately', () => {
  const initial = cloneDefaultCMSData();
  const trainingTurn = parseAdminTrainingTurn(
    'When visitors ask about Kubernetes Security, tell them I harden EKS clusters with OPA Gatekeeper and Falco.',
    initial
  );
  assert.equal(trainingTurn.addedKnowledge.length, 1);
  assert.equal(trainingTurn.addedKnowledge[0].topic, 'Kubernetes Security');
  assert.ok(trainingTurn.addedKnowledge[0].content.includes('EKS clusters'));

  const updatedCms = upsertFolioKnowledgeItem(initial, {
    id: 'fk-k8s',
    topic: trainingTurn.addedKnowledge[0].topic,
    content: trainingTurn.addedKnowledge[0].content
  });

  const answer = synthesizeIntelligentFolioReply(
    'What does Emrul do for Kubernetes Security?',
    updatedCms
  );
  assert.ok(answer.includes('EKS clusters'));
});
