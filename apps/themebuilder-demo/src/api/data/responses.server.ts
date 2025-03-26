import { Context } from 'hono';
import { db } from '../drizzle/client.server';
import { responses, surveys } from '../drizzle/schema';

export const responseToDb = (
  response: { id?: string; questionId: string; optionId: string },
  surveyId?: number
) => {
  return {
    id: response.id ? parseInt(response.id) : undefined,
    surveyId,
    questionId: parseInt(response.questionId),
    optionId: parseInt(response.optionId),
  };
};

export const createResponse = async ({
  context,
  submission,
}: {
  context: Context;
  submission: Array<{ questionId: string; optionId: string }>;
}) => {
  console.log('Creating response', submission);
  const client = db(context.env.DB);
  const newSurvey = await client
    .insert(surveys)
    .values({})
    .returning({ id: surveys.id });

  if (!newSurvey) {
    throw new Error('Error creating survey');
  }

  const newResponses = submission
    .filter((r) => r.optionId && r.questionId)
    .map((r) => responseToDb(r, newSurvey[0].id));

  const result = await client.insert(responses).values(newResponses);

  if (result.error || !result.success) {
    throw new Error('Error creating submission');
  }

  return { success: true };
};
