import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cloneDefaultCMSData,
  updateOwnerProfile,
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

test('cloneDefaultCMSData: returns full scraped profile for 6emrulhossain9 including avatar, feedbacks, and folioTraining', () => {
  const data = cloneDefaultCMSData();
  assert.equal(data.owner.handle, '6emrulhossain9');
  assert.equal(data.owner.name, 'Md. Emrul Hossain');
  assert.ok(data.owner.avatarUrl.length > 0);
  assert.ok(data.projects.length >= 6);
  assert.ok(data.zooniverseProjects.length >= 7);
  assert.ok(data.folioTraining.knowledgeItems.length >= 3);
  assert.ok(data.feedbacks.length >= 2);
});

test('updateOwnerProfile: updates owner fields including avatarUrl cleanly', () => {
  const initial = cloneDefaultCMSData();
  const updated = updateOwnerProfile(initial, {
    headline: 'Cloud Security Engineer · Dhaka',
    avatarUrl: 'https://example.com/photo.jpg'
  });
  assert.equal(updated.owner.headline, 'Cloud Security Engineer · Dhaka');
  assert.equal(updated.owner.avatarUrl, 'https://example.com/photo.jpg');
  assert.equal(updated.owner.handle, '6emrulhossain9');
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
