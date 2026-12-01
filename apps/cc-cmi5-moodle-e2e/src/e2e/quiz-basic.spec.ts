import { test, expect } from '../fixtures/moodle-course-fixture';
import { dismissUnitResultDialog } from '../support/unitResultDialog';

/**
 * Quiz activity tests — the Quiz:Basic lesson (one :::quiz slide = tab-0).
 *
 * **KEY DIFFERENCE from the synthetic suite:** the player-e2e version relied
 * on `?fetch=test` → isTestMode, which let the quiz render/score WITHOUT a
 * real LRS. Under a real Moodle launch there is NO `fetch=test` — the quiz
 * hydrates and reports against the LIVE LRS. So:
 *   - hydration may be slower → generous timeouts.
 *   - submitting posts real xAPI statements; re-running against a persistent
 *     registration may hit "already answered" state. If the interaction tests
 *     prove flaky, they likely need a fresh registration per run.
 *
 * Render tests are safe; interaction tests (@quiz-interaction) reach into L2.
 */

const QUIZ_SLIDE = 'player-slide-tab-0';

test.describe('test basic quiz  @quizzes', () => {
  test.use({ auName: 'Quiz:Basic' });

  test('renders the activity directive', async ({ player }) => {
    await player.getByTestId(QUIZ_SLIDE).click();
    await expect(
      player
        .getByTestId('player-slide-content')
        .getByTestId('directive-activity'),
    ).toBeVisible({ timeout: 15_000 });
  });

  /**
   * Interaction tests — submit against the REAL LRS. Tagged
   * @quiz-interaction so they can be excluded from the stable lane.
   */
  test('submit correct answer → score is 100% @quiz-interaction', async ({
    player,
  }) => {
    await player.getByTestId(QUIZ_SLIDE).click();

    const slideContent = player.getByTestId('player-slide-content');
    await expect(slideContent.getByText('What color is blue')).toBeVisible({
      timeout: 15_000,
    });

    await slideContent.getByPlaceholder('Ваш ответ...').fill('blue');

    const submitButton = slideContent.getByRole('button', { name: 'Отправить' });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    // Submitting completes the AU, which raises the modal unit-result dialog
    // over the slide. Dismiss it (staying on the slide) before asserting.
    await dismissUnitResultDialog(player);

    await expect(slideContent.getByText('Ваш результат: 100%')).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      slideContent.getByRole('button', { name: 'Проверить ответы' }),
    ).toBeVisible();
    await expect(
      slideContent.getByRole('button', { name: 'Попробовать снова' }),
    ).toBeVisible();
  });

  test('submit incorrect answer → score is 0% @quiz-interaction', async ({
    player,
  }) => {
    await player.getByTestId(QUIZ_SLIDE).click();

    const slideContent = player.getByTestId('player-slide-content');
    await expect(slideContent.getByText('What color is blue')).toBeVisible({
      timeout: 15_000,
    });

    await slideContent.getByPlaceholder('Ваш ответ...').fill('red');

    const submitButton = slideContent.getByRole('button', { name: 'Отправить' });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    // A wrong answer still COMPLETES the unit, so the dialog can appear here
    // too (titled "Unit complete" rather than "Unit passed").
    await dismissUnitResultDialog(player);

    await expect(slideContent.getByText('Ваш результат: 0%')).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      slideContent.getByRole('button', { name: 'Попробовать снова' }),
    ).toBeVisible();
  });

  test('Review Answers surfaces the correct-answer hint @quiz-interaction', async ({
    player,
  }) => {
    await player.getByTestId(QUIZ_SLIDE).click();

    const slideContent = player.getByTestId('player-slide-content');
    await slideContent.getByPlaceholder('Ваш ответ...').fill('red');
    await slideContent.getByRole('button', { name: 'Отправить' }).click();

    await dismissUnitResultDialog(player);

    await expect(slideContent.getByText('Ваш результат: 0%')).toBeVisible({
      timeout: 15_000,
    });

    await slideContent.getByRole('button', { name: 'Проверить ответы' }).click();

    await expect(
      slideContent.getByText('Правильный ответ: blue'),
    ).toBeVisible({ timeout: 15_000 });
  });
});
