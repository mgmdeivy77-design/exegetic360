import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc} from 'firebase/firestore';
import {afterAll, beforeAll, beforeEach, describe, it} from 'vitest';

const PROJECT_ID = 'crypto-analogy-88gvj';

function buildValidSermonPayload(ownerId: string, id = 'sermon-1') {
  return {
    id,
    ownerId,
    title: 'La mente de Cristo',
    seriesName: 'Filipenses',
    biblicalBook: 'Filipenses',
    passage: 'Filipenses 2:1-11',
    passageText: 'Por tanto, si hay alguna consolación en Cristo...',
    passageHighlights: [],
    targetDate: '2026-12-06',
    updatedAt: '2026-12-03T10:00:00.000Z',
    completedTasks: {P1: true},
    reachedMilestones: {'0': true, '1': false, '2': false, '3': false, '4': false, '5': false, '6': false, '7': false},
    prep: {
      panoramicReadings: 1,
      observationsAndQuestions: '',
      resourcesList: '',
      authorAndDate: '',
      recipientsAndCircumstances: '',
      bookPurposeAndTheology: '',
      masterLines: '',
      pericopes: [],
    },
    monday: {
      precedingContext: '',
      followingContext: '',
      repeatedReadingsCount: 0,
      readingObservations: '',
      contributionToArgument: '',
      contextualQuestions: '',
    },
    tuesday: {
      literaryGenre: 'Epístola / Discurso parenético',
      genreImplications: '',
      literaryRelations: '',
      blocks: [],
    },
    wednesday: {
      keyWords: [],
      commentaryNotes: '',
      exegeticalSubject: '',
      exegeticalComplement: '',
      exegeticalIdea: '',
    },
    thursday: {
      points: [],
      culturalAndTheologicalNotes: '',
    },
    friday: {
      homileticSubject: '',
      homileticComplement: '',
      homileticIdea: '',
      sermonPurpose: '',
      plotType: 'Deductiva',
      points: [],
    },
    saturday: {
      introductionHook: '',
      introductionNeedAndBridge: '',
      conclusionSummary: '',
      conclusionCall: '',
      revisionNotes: '',
    },
    sunday: {
      pulpitNotesFormat: 'bosquejo',
      rehearsalCount: 0,
      targetDurationMinutes: 35,
      prayerAndPastoralBurden: '',
      postSermonReflection: '',
    },
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  };
}

describe('Exegética Firestore Security Rules — Dirty Dozen', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows verified owner to create profile and sermon, and rejects Dirty Dozen attacks', async () => {
    const userA = testEnv.authenticatedContext('userA', {email: 'a@test.com', email_verified: true});
    const userB = testEnv.authenticatedContext('userB', {email: 'b@test.com', email_verified: true});
    const unverifiedA = testEnv.authenticatedContext('userA', {email: 'a@test.com', email_verified: false});
    const anon = testEnv.unauthenticatedContext();

    // Setup valid userA profile
    await assertSucceeds(
      setDoc(doc(userA.firestore(), 'users/userA'), {
        uid: 'userA',
        displayName: 'Predicador A',
        email: 'a@test.com',
        photoURL: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // Valid sermon create
    await assertSucceeds(
      setDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-1'), buildValidSermonPayload('userA', 'sermon-1')),
    );

    // 1. Unauthenticated Write
    await assertFails(
      setDoc(doc(anon.firestore(), 'users/userA/sermons/sermon-2'), buildValidSermonPayload('userA', 'sermon-2')),
    );

    // 2. Unverified Email Write
    await assertFails(
      setDoc(doc(unverifiedA.firestore(), 'users/userA/sermons/sermon-2'), buildValidSermonPayload('userA', 'sermon-2')),
    );

    // 3. Cross-Tenant PII Read
    await assertFails(getDoc(doc(userB.firestore(), 'users/userA')));

    // 4. Cross-Tenant Sermon List
    await assertFails(getDocs(collection(userB.firestore(), 'users/userA/sermons')));

    // 5. Owner Spoofing on Create
    await assertFails(
      setDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-2'), buildValidSermonPayload('userB', 'sermon-2')),
    );

    // 6. Orphan Sermon Create (userC has no profile doc)
    const userC = testEnv.authenticatedContext('userC', {email: 'c@test.com', email_verified: true});
    await assertFails(
      setDoc(doc(userC.firestore(), 'users/userC/sermons/sermon-1'), buildValidSermonPayload('userC', 'sermon-1')),
    );

    // 7. Shadow Ghost Field
    await assertFails(
      setDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-2'), {
        ...buildValidSermonPayload('userA', 'sermon-2'),
        isAdmin: true,
      }),
    );

    // 8. ID Poisoning
    await assertFails(
      setDoc(doc(userA.firestore(), 'users/userA/sermons/bad$id'), buildValidSermonPayload('userA', 'bad$id')),
    );

    // 9. Client Timestamp Spoofing
    await assertFails(
      setDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-2'), {
        ...buildValidSermonPayload('userA', 'sermon-2'),
        createdAt: new Date(2020, 1, 1),
      }),
    );

    // 10. Immutable Owner Mutation
    await assertFails(
      updateDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-1'), {
        ownerId: 'userB',
        updatedAtServer: serverTimestamp(),
      }),
    );

    // 11. Value Poisoning (Invalid duration)
    await assertFails(
      updateDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-1'), {
        'sunday.targetDurationMinutes': 9999,
        updatedAtServer: serverTimestamp(),
      }),
    );

    // 12. Unbounded Array Attack
    await assertFails(
      updateDoc(doc(userA.firestore(), 'users/userA/sermons/sermon-1'), {
        passageHighlights: Array.from({length: 65}, (_, i) => ({id: `${i}`})),
        updatedAtServer: serverTimestamp(),
      }),
    );
  });
});
