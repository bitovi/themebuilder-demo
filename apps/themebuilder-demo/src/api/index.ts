import { Context, Hono } from 'hono';
import { cors } from 'hono/cors';
import {
  createOrEditQuestion,
  deleteQuestion,
  getQuestion,
  getQuestionResults,
  getQuestions,
} from './data/questions.server';
import { createResponse } from './data/responses.server';
import invariant from 'tiny-invariant';
import { Question } from './types';

type Bindings = {
  ADMIN_KEY: string;
  ASSETS: Fetcher;
  DB: string;
};

const app = new Hono<{ Bindings: Bindings }>();

const isAdmin = (context: Context, key?: string): boolean => {
  return true;
  if (!key) {
    key = context.req.query('key');
  }
  return Boolean(key && key === context.env.ADMIN_KEY);
};

const BASE_API = '/api/v1';

app.use(`${BASE_API}/*`, cors());
app.use(`${BASE_API}/**/*`, cors());

app.get(`${BASE_API}/questions`, async (context) => {
  const questionQuery = await getQuestions({ context });

  return context.json({
    questions: questionQuery,
    isAdmin: isAdmin(context),
  });
});

app.post(`${BASE_API}/responses`, async (context) => {
  const data: Array<{ questionId: string; optionId: string }> =
    await context.req.json();

  const response = await createResponse({ context, submission: data });

  return context.json(response);
});

app.get(`${BASE_API}/responses`, async (context) => {
  const responses = await getQuestionResults({ context });

  return context.json(responses);
});

app.get(`${BASE_API}/questions/:id`, async (context) => {
  const id = context.req.param('id');
  if (id === 'new') {
    return context.json({ question: null, isAdmin: isAdmin(context) });
  }

  const questionQuery = await getQuestion({ context, id });

  return context.json({
    question: questionQuery,
    isAdmin: isAdmin(context),
  });
});

app.post(`${BASE_API}/questions/:id`, async (context) => {
  const { key, ...question }: Question & { key?: string } =
    await context.req.json();
  if (!isAdmin(context, key)) {
    return context.json({ success: false, message: 'Unauthorized' }, 403);
  }
  invariant(question.id, 'Question ID is required');

  return context.json(await createOrEditQuestion({ context, question }));
});

app.post(`${BASE_API}/questions/:id/delete`, async (context) => {
  const body = await context.req.formData();
  const data = [...body.entries()].map(([key, value]) => ({
    key,
    value: value.toString(),
  }));

  const questionId = data.find((item) => item.key === 'question-id')?.value;
  invariant(questionId, 'Question ID is required');

  return context.json(deleteQuestion({ context, id: questionId }));
});

app.get('*', (c) => {
  console.log('fetching', c.req.raw);
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
