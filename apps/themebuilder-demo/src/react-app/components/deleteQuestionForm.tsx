import { FC } from 'react';
import { Button } from '@components-react';

type DeleteQuestionFormProps = {
  questionId: string;
};

export const DeleteQuestionForm: FC<DeleteQuestionFormProps> = ({
  questionId,
}) => {
  return (
    <form method="post">
      <input type="hidden" name="question-id" value={questionId} />
      <div className="my-8">
        <Button type="submit">Delete Permanently</Button>
      </div>
    </form>
  );
};
