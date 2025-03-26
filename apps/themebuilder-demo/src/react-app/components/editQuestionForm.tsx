import { FC, useState } from 'react';
import { Question } from '../types';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { Button, Input } from '@components-react';

const BASE_URL = '/api/v1';

const emptyQuestion: Question = {
  id: 'new',
  text: '',
  options: [],
};

type EditQuestionFormProps = {
  question?: Question;
};

export const EditQuestionForm: FC<EditQuestionFormProps> = ({
  question = emptyQuestion,
}) => {
  const [removedAnswers, setRemovedAnswers] = useState<string[]>([]);

  const [formValues, setFormValues] = useState<Question>(question);
  const router = useRouter();

  const saveQuestionMutation = useMutation({
    mutationFn: async () => {
      await fetch(`${BASE_URL}/questions/${question.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formValues,
          key: router.state.location.search.key,
        }),
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await saveQuestionMutation.mutateAsync();

    router.navigate({
      to: '/',
      search: router.state.location.search.key
        ? { key: router.state.location.search.key }
        : {},
    });
  };

  return (
    <form method="post" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-8">
        <h2 className="font-semibold text-lg">Edit Question</h2>
        <div className="flex flex-col gap-8">
          <input type="hidden" name="question-id" value={question.id} />
          <fieldset className="flex flex-col gap-4">
            <div className="flex flex-col gap-4">
              <Input
                label="Question"
                name={`question`}
                value={formValues.text}
                onChange={(e) => {
                  const text = e.value?.toString() || '';
                  console.log({ text });
                  setFormValues((prev) => ({
                    ...prev,
                    text,
                  }));
                }}
                required
              />
              {formValues.options.map((option, idx) => (
                <div key={option.id} className="flex flex-row gap-2 pl-8">
                  <Input
                    label={`Answer #${idx + 1}`}
                    name={`answer-${option.id}${
                      removedAnswers.includes(option.id) ? '-delete' : ''
                    }`}
                    value={option.text}
                    onChange={(e) => {
                      const update = {
                        text: e.target.value?.toString() || '',
                        id: option.id,
                      };
                      console.log({ update, formValues });
                      setFormValues((prev) => ({
                        ...prev,
                        options: prev.options.map((opt) =>
                          opt.id === option.id ? update : opt
                        ),
                      }));
                    }}
                    disabled={removedAnswers.includes(option.id)}
                  />
                  <Button
                    type="button"
                    onClick={() =>
                      removedAnswers.includes(option.id)
                        ? setRemovedAnswers((prev) =>
                            prev.filter((id) => id !== option.id)
                          )
                        : setRemovedAnswers((prev) => [...prev, option.id])
                    }
                    title={
                      removedAnswers.includes(option.id) ? 'Restore' : 'Remove'
                    }
                  >
                    {removedAnswers.includes(option.id) ? '+' : '-'}{' '}
                    <span className="sr-only">
                      {removedAnswers.includes(option.id)
                        ? 'Restore'
                        : 'Remove'}{' '}
                      Answer
                    </span>
                  </Button>
                </div>
              ))}
            </div>
            <div className="pl-8">
              <Button
                type="button"
                onClick={() => {
                  setFormValues((prev) => ({
                    ...prev,
                    options: [
                      ...prev.options,
                      {
                        id: `new-${Math.floor(
                          Math.random() * 100000
                        ).toString()}`,
                        text: '',
                      },
                    ],
                  }));
                }}
              >
                + Add Answer
              </Button>
            </div>
          </fieldset>
        </div>

        <div className="my-8">
          <Button type="submit">
            {question.id === 'new' ? 'Create' : 'Update'}
          </Button>
        </div>
      </div>
    </form>
  );
};
