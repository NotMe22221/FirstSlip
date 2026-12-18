import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { getProblem } from '../data/problems';
import { STORAGE_KEY } from '../lib/session';

const starter = getProblem('starter')!;

function lineButton(n: number) {
  return screen.getByRole('button', { name: new RegExp(`^Line ${n}:`) });
}

describe('App: fresh start', () => {
  it('a fresh browser starts with no progress, attempts or scores', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByText('0 of 13 finished')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'My progress' }));
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(13);
    for (const r of rows) expect(within(r).getAllByRole('cell')[2]).toHaveTextContent('0');
    expect(screen.queryByRole('button', { name: /Reset all progress/ })).not.toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.history).toEqual({});
  });

  it('still works when the browser blocks storage', () => {
    const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    try {
      render(<App />);
      expect(screen.getByText('0 of 13 finished')).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });

  it('moves focus to the new problem after choosing one from the list, so shortcuts work', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Problem'), 'dist-valid');
    expect(screen.getByRole('heading', { name: 'Find the first slip' })).toHaveFocus();
    await user.keyboard('a');
    expect(within(screen.getByRole('article')).getByText(/every line follows/i)).toBeInTheDocument();
  });
});

describe('App: step indicator and the slip moment', () => {
  const stepperText = () => screen.getByRole('list', { name: 'Lesson steps' }).textContent;

  it('the step indicator looks the same for slip and no-slip problems until answered', async () => {
    const user = userEvent.setup();
    render(<App />);
    const onSlipProblem = stepperText();
    await user.selectOptions(screen.getByLabelText('Problem'), 'dist-valid');
    expect(stepperText()).toBe(onSlipProblem);
    await user.keyboard('a');
    expect(stepperText()).toMatch(/not needed: no slip/);
  });

  it('after the slip is found, later lines are marked as carrying the slip', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByText(/carries the slip/)).not.toBeInTheDocument();
    await user.click(lineButton(4));
    await user.click(lineButton(2));
    const row3 = lineButton(3).closest('li')!;
    const row4 = lineButton(4).closest('li')!;
    expect(row3).toHaveClass('is-inherited');
    expect(row4).toHaveClass('is-inherited');
    expect(within(row3).getByText(/Follows from line 2 \(add 6 to both sides\), but it carries the slip from line 2/)).toBeInTheDocument();
    expect(within(row4).getByText(/carries the slip from line 2/)).toBeInTheDocument();
    expect(lineButton(2).closest('li')).toHaveClass('is-slip');
    const current = screen.getByRole('list', { name: 'Lesson steps' }).querySelector('[aria-current="step"]');
    expect(current).toBeNull(); // step 1 done, step 2 not started until Continue
  });
});

describe('App (starter problem)', () => {
  it('shows the four starter lines and an "All steps are valid" choice, with no solution shown', () => {
    render(<App />);
    expect(screen.getByText(/Line 1, the given problem/)).toBeInTheDocument();
    expect(lineButton(2)).toBeInTheDocument();
    expect(lineButton(3)).toBeInTheDocument();
    expect(lineButton(4)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /All steps are valid/ })).toBeInTheDocument();
    // Nothing gives the answer away before the learner picks.
    expect(document.body.textContent).not.toMatch(/Slip:|first slip\.|\+6|−2 times|x = −2|Fix it/);
  });

  it('explains a later line beside it, lets the learner retry, then reveals the slip only once found', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(lineButton(4));
    const row4 = lineButton(4).closest('li')!;
    expect(within(row4).getByText(/Line 4 follows from line 3 above it/)).toBeInTheDocument();
    expect(lineButton(4)).toBeDisabled();
    expect(lineButton(2)).toBeEnabled();
    expect(document.body.textContent).not.toMatch(/−2 times −3/);

    await user.click(lineButton(2));
    const row2 = lineButton(2).closest('li')!;
    expect(within(row2).getByText(/line 2 is the first slip/i)).toBeInTheDocument();
    expect(within(row2).getByText(/−2 times −3 is \+6/)).toBeInTheDocument();
    expect(lineButton(3)).toBeDisabled();
  });

  it('runs the whole lesson: find, fix, then the same trap on a new problem', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(lineButton(2));
    await user.click(screen.getByRole('button', { name: /choose the correct line/ }));
    expect(screen.getByRole('heading', { name: 'Fix it' })).toBeInTheDocument();

    // A wrong fix is explained beside it.
    await user.click(screen.getByRole('button', { name: /Option .:\s?−2x − 3 = 10/ }));
    const wrongRow = screen.getByRole('button', { name: /Option .:\s?−2x − 3 = 10/ }).closest('li')!;
    expect(within(wrongRow).getByText(/has to multiply the 3 as well/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Option .:\s?−2x \+ 6 = 10/ }));
    await user.click(screen.getByRole('button', { name: /same trap, new problem/ }));

    for (const step of starter.twin!.steps) {
      const label = step.correct.math.replace(/-/g, '−');
      await user.click(screen.getByRole('button', { name: new RegExp(`Option .:\\s?${escape(label)}$`) }));
    }
    expect(screen.getByText(starter.twin!.wrapUp)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Finish this problem/ }));
    expect(screen.getByRole('heading', { name: 'Problem finished' })).toBeInTheDocument();
    expect(screen.getByText(/Fixed: −2x \+ 6 = 10/)).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.history.starter).toHaveLength(1);
    expect(saved.history.starter[0]).toMatchObject({ spotWrong: 0, fixWrong: 1, twinWrong: 0 });
  });

  it('supports the keyboard: number keys pick lines, A picks "All steps are valid"', async () => {
    const user = userEvent.setup();
    render(<App />);
    const page = () => within(screen.getByRole('article'));
    await user.keyboard('a');
    expect(page().getByText(/at least one line does not follow/)).toBeInTheDocument();
    await user.keyboard('3');
    expect(page().getByText(/Line 3 follows from line 2 above it/)).toBeInTheDocument();
    await user.keyboard('2');
    expect(page().getByText(/line 2 is the first slip/i)).toBeInTheDocument();
    // In the fix question, letters pick the options shown beside them.
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'Fix it' })).toBeInTheDocument();
    const right = screen.getByRole('button', { name: /Option .:\s?−2x \+ 6 = 10/ });
    const letter = right.textContent!.match(/Option (.):/)![1].toLowerCase();
    await user.keyboard(letter);
    expect(within(right.closest('li')!).getByText(/Correct\./)).toBeInTheDocument();
  });

  it('remembers progress after a reload and lets the learner retake', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(lineButton(3));
    first.unmount();

    render(<App />);
    expect(lineButton(3)).toBeDisabled(); // the pick was restored
    await user.click(lineButton(2));
    await user.click(screen.getByRole('button', { name: /choose the correct line/ }));
    await user.click(screen.getByRole('button', { name: /Option .:\s?−2x \+ 6 = 10/ }));
    await user.click(screen.getByRole('button', { name: /same trap, new problem/ }));
    for (const step of starter.twin!.steps) {
      const label = step.correct.math.replace(/-/g, '−');
      await user.click(screen.getByRole('button', { name: new RegExp(`Option .:\\s?${escape(label)}$`) }));
    }
    await user.click(screen.getByRole('button', { name: /Finish this problem/ }));
    await user.click(screen.getByRole('button', { name: /Retake this problem/ }));
    expect(screen.getByText(/attempt 2/)).toBeInTheDocument();
    expect(lineButton(3)).toBeEnabled();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.history.starter).toHaveLength(1);
    expect(saved.session.attempt).toBe(2);
  });
});

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
