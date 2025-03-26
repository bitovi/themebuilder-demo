import { Page } from '../components/page';
import { EditQuestionForm } from '../components/editQuestionForm';
import { DeleteQuestionForm } from '../components/deleteQuestionForm';
import { createFileRoute } from '@tanstack/react-router';
import { Question } from '../types';

const BASE_URL = '/api/v1';

type SearchParams = {
  key: string;
};

export const Route = createFileRoute('/questions/$id')({
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    return {
      key: (search.key as string) || '',
    };
  },
  loaderDeps: ({ search: { key } }) => (key ? { key } : {}),
  loader: async ({
    params,
    deps,
  }): Promise<{ question: Question; isAdmin: boolean; key?: string }> => {
    console.log({ params });
    if (params.id === 'new') {
      return {
        question: {
          id: 'new',
          text: '',
          options: [],
        },
        isAdmin: true,
        key: deps.key,
      };
    }
    const response = await fetch(
      `${BASE_URL}/questions/${params.id}${deps.key ? `?key=${deps.key}` : ''}`
    );

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: { question: Question; isAdmin: boolean } =
      await response.json();

    return data;
  },
  component: QuestionPage,
});

function QuestionPage() {
  const { question } = Route.useLoaderData();

  return (
    <Page title="Admin">
      <>
        <EditQuestionForm question={question ?? undefined} />
        {question?.id && <DeleteQuestionForm questionId={question?.id} />}
      </>
    </Page>
  );
}
