
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { DraftState } from '@/types';

export async function saveDraft(draftState: DraftState): Promise<void> {
  if (!draftState.id) {
    throw new Error('Draft ID is required to save the draft.');
  }
  const draftRef = doc(db, 'drafts', draftState.id);
  await setDoc(draftRef, draftState);
}

export async function loadDraft(draftId: string): Promise<DraftState | null> {
  const draftRef = doc(db, 'drafts', draftId);
  const draftSnap = await getDoc(draftRef);

  if (draftSnap.exists()) {
    // The data from Firestore is already in the correct shape.
    // We just need to cast it to our DraftState type.
    return draftSnap.data() as DraftState;
  } else {
    return null;
  }
}
