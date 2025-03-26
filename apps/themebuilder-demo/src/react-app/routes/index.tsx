import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { Page } from '../components/page';
import { PencilIcon } from '../components/pencil.svg';
import { Question } from '../types';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button, Dropdown } from '@components-react';
// import { Button, Dropdown } from '../../../../../libs/components-react/src';

const BASE_URL = '/api/v1';

type SearchParams = {
  key?: string;
};

export const Route = createFileRoute('/')({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    return {
      key: (search.key as string) || '',
    };
  },
  loaderDeps: ({ search: { key } }) => (key ? { key } : {}),
  loader: async ({ deps: { key } }) => {
    try {
      const response = await fetch(
        `${BASE_URL}/questions${key ? `?key=${key}` : ''}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data: { questions: Question[]; isAdmin: boolean } =
        await response.json();
      return data;
    } catch (error) {
      console.error(error);
      return { questions: [], isAdmin: false };
    }
  },
});

type ResponseForm = Record<string, { value: string; label: string }>;

function RouteComponent() {
  const [formValues, setFormValues] = useState<ResponseForm>({});
  const { questions, isAdmin } = Route.useLoaderData();
  const router = useRouter();

  const saveResponseMutation = useMutation({
    mutationFn: async () => {
      await fetch(`${BASE_URL}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          Object.entries(formValues).map(([key, value]) => ({
            questionId: key,
            optionId: value.value,
          }))
        ),
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await saveResponseMutation.mutateAsync();

    router.navigate({
      to: '/results',
      search: { key: router.state.location.search },
    });
  };

  return (
    <Page title="Poll Example">
      <form method="post" onSubmit={handleSubmit}>
        <div className="items-center flex flex-col">
          <div className="max-w-[400px] flex flex-col gap-12">
            {questions.map((q) => (
              <div key={q.id} className="w-full flex-1 flex gap-2">
                <Dropdown
                  name={q.id}
                  label={q.text}
                  className="w-full"
                  options={q.options?.map((option) => ({
                    label: option.text || '',
                    value: option.id,
                  }))}
                  value={formValues[q.id.toString()] || ''}
                  onChange={(e) => {
                    setFormValues((prev) => ({
                      ...prev,
                      [q.id]: e.target.value,
                    }));
                  }}
                />
                {isAdmin && (
                  <Link
                    to="/questions/$id"
                    params={{
                      id: q.id || '',
                    }}
                    search={{ key: router.state.location.search.key || '' }}
                  >
                    <PencilIcon height="30px" width="30px" />
                    <span className="sr-only">Edit</span>
                  </Link>
                )}
              </div>
            ))}
            <Button type="submit">Submit + View Results</Button>
          </div>
        </div>
      </form>
      <div className="block text-center my-6">
        <Link to="/results">View results</Link>
      </div>
    </Page>
  );
}
