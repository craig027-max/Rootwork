/**
 * Student roster for the local purchase screen smoke.
 * Adding the one learner does not call Supabase.
 */
import type { Profile, StudentProfile } from '../../src/core/supabase';

const students: StudentProfile[] = [];

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!userId) return null;
  return null;
}

export async function getStudentProfiles(parentId: string): Promise<StudentProfile[]> {
  return students.filter((student) => student.parent_id === parentId);
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<void> {
  if (!userId || !updates) return;
}

export async function addStudentProfile(
  parentId: string,
  data: { nickname: string; avatar: string },
): Promise<StudentProfile> {
  const now = new Date().toISOString();
  const row: StudentProfile = {
    id: `stu_${students.length + 1}`,
    parent_id: parentId,
    nickname: data.nickname,
    avatar: data.avatar,
    created_at: now,
    updated_at: now,
  };
  students.push(row);
  return row;
}

export async function renameStudentProfile(studentId: string, nickname: string): Promise<StudentProfile> {
  const row = students.find((student) => student.id === studentId);
  if (!row) throw new Error('missing student');
  row.nickname = nickname;
  return row;
}

export async function deleteStudentProfile(studentId: string): Promise<void> {
  const index = students.findIndex((student) => student.id === studentId);
  if (index >= 0) students.splice(index, 1);
}
