import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Password123!';

const DEMO_USERS = [
  { email: 'teacher@joraiq.demo', name: 'Dr. Elena Vance', role: 'TEACHER' },
  { email: 'student1@joraiq.demo', name: 'Maya Lin', role: 'STUDENT' },
  { email: 'student2@joraiq.demo', name: 'Arjun Patel', role: 'STUDENT' },
  { email: 'student3@joraiq.demo', name: 'Liam Brooks', role: 'STUDENT' },
] as const;

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !serviceKey || serviceKey.includes('your_supabase')) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function ensureSupabaseAuthUser(
  admin: SupabaseClient | null,
  user: { email: string; name: string; role: string },
): Promise<string | null> {
  if (!admin) return null;

  const { data: created, error } = await admin.auth.admin.createUser({
    email: user.email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { name: user.name },
    app_metadata: { role: user.role },
  });

  if (!error && created?.user?.id) {
    return created.user.id;
  }

  // If already exists in Supabase Auth, look up its UID
  const { data: listed } = await admin.auth.admin.listUsers({ perPage: 200 });
  const existing = listed?.users?.find((u) => u.email?.toLowerCase() === user.email.toLowerCase());
  return existing?.id || null;
}

async function main() {
  const admin = getSupabaseAdmin();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const userMap = new Map<string, string>();

  for (const demo of DEMO_USERS) {
    const supabaseUid = await ensureSupabaseAuthUser(admin, demo);
    const record = await prisma.user.upsert({
      where: { email: demo.email },
      update: {
        name: demo.name,
        role: demo.role,
        password: passwordHash,
        ...(supabaseUid ? { supabaseUid } : {}),
      },
      create: {
        email: demo.email,
        name: demo.name,
        role: demo.role,
        password: passwordHash,
        supabaseUid,
      },
    });
    userMap.set(demo.email, record.id);
    console.log(`[seed] Upserted ${demo.role}: ${demo.email}`);
  }

  const teacherId = userMap.get('teacher@joraiq.demo')!;
  const s1Id = userMap.get('student1@joraiq.demo')!;
  const s2Id = userMap.get('student2@joraiq.demo')!;
  const s3Id = userMap.get('student3@joraiq.demo')!;

  // Create a baseline seeded quiz if none exists for the demo teacher
  const existingQuiz = await prisma.quiz.findFirst({
    where: { teacherId, title: 'Foundations of Distributed Systems' },
  });

  if (!existingQuiz) {
    const quiz = await prisma.quiz.create({
      data: {
        title: 'Foundations of Distributed Systems',
        description: 'Core concepts covering consensus, idempotency, and database indexing.',
        teacherId,
        questions: {
          create: [
            {
              text: 'Which property ensures that repeating the same HTTP request produces the same server state?',
              order: 0,
              options: {
                create: [
                  { text: 'Eventual consistency', isCorrect: false, order: 0 },
                  { text: 'Idempotency', isCorrect: true, order: 1 },
                  { text: 'Horizontal sharding', isCorrect: false, order: 2 },
                  { text: 'Optimistic locking', isCorrect: false, order: 3 },
                ],
              },
            },
            {
              text: 'Why should quiz answer keys stay exclusively on the backend before submission?',
              order: 1,
              options: {
                create: [
                  { text: 'To reduce JSON payload size only', isCorrect: false, order: 0 },
                  { text: 'To prevent clients from inspecting correct answers before grading', isCorrect: true, order: 1 },
                  { text: 'Because PostgreSQL cannot serialize booleans', isCorrect: false, order: 2 },
                  { text: 'To bypass authentication headers', isCorrect: false, order: 3 },
                ],
              },
            },
          ],
        },
      },
      include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } },
    });

    const [a1, a2] = await Promise.all([
      prisma.quizAssignment.create({
        data: { quizId: quiz.id, studentId: s1Id, status: 'COMPLETED', completedAt: new Date() },
      }),
      prisma.quizAssignment.create({
        data: { quizId: quiz.id, studentId: s2Id, status: 'COMPLETED', completedAt: new Date() },
      }),
      prisma.quizAssignment.create({
        data: { quizId: quiz.id, studentId: s3Id, status: 'PENDING' },
      }),
    ]);

    const q1 = quiz.questions[0];
    const q2 = quiz.questions[1];
    const q1Correct = q1.options.find((o) => o.isCorrect)!;
    const q2Correct = q2.options.find((o) => o.isCorrect)!;

    await Promise.all([
      prisma.quizAttempt.create({
        data: {
          assignmentId: a1.id,
          quizId: quiz.id,
          studentId: s1Id,
          totalQuestions: 2,
          correctAnswers: 2,
          incorrectAnswers: 0,
          score: 2,
          accuracy: 100,
          answers: {
            create: [
              { questionId: q1.id, selectedOptionId: q1Correct.id, isCorrect: true },
              { questionId: q2.id, selectedOptionId: q2Correct.id, isCorrect: true },
            ],
          },
        },
      }),
      prisma.quizAttempt.create({
        data: {
          assignmentId: a2.id,
          quizId: quiz.id,
          studentId: s2Id,
          totalQuestions: 2,
          correctAnswers: 2,
          incorrectAnswers: 0,
          score: 2,
          accuracy: 100,
          answers: {
            create: [
              { questionId: q1.id, selectedOptionId: q1Correct.id, isCorrect: true },
              { questionId: q2.id, selectedOptionId: q2Correct.id, isCorrect: true },
            ],
          },
        },
      }),
    ]);

    console.log(`[seed] Created sample quiz "${quiz.title}" with 2 completed & 1 pending assignment.`);
  } else {
    console.log(`[seed] Sample quiz "${existingQuiz.title}" already exists.`);
  }
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
