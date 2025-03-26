import { createFileRoute } from '@tanstack/react-router';
import { Page } from '../components/page';
import { QuestionResults } from '../types';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { Chart } from '@components-react';

const BASE_URL = '/api/v1';

export const Route = createFileRoute('/results')({
  component: ResultsPage,
  loader: async () => {
    const response = await fetch(`${BASE_URL}/responses`);

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data: QuestionResults[] = await response.json();
    return data;
  },
});

function ResultsPage() {
  const responses = Route.useLoaderData();

  const chartData = responses?.map((question) => ({
    id: question.id,
    text: question.text,
    dataLabels: question.options.map((option) => option.text),
    data: question.options.map((option) => {
      return question.responses.filter(
        (r) => r.optionId?.toString() === option.id.toString()
      ).length;
    }),
  }));

  return (
    <Page title="Results">
      <div className="flex flex-col gap-4">
        {chartData.map((question) => (
          <div
            key={question.id}
            className="flex flex-col items-center gap-2 px-12"
          >
            <Chart
              key={question.id}
              heading={question.text}
              dataLabels={question.dataLabels}
              data={question.data}
              type="bar"
              style={{ height: '300px' }}
            />
            <Grid
              data={question.dataLabels.map((label, index) => ({
                label,
                count: question.data[index],
              }))}
            >
              <GridColumn field="label" title="Response" />
              <GridColumn field="count" title="Votes" width="100px" />
            </Grid>
          </div>
        ))}
      </div>
    </Page>
  );
}
