import SearchIcon from '@mui/icons-material/Search';
import { MenuItem, SxProps } from '@mui/material';
import { UseFormReturn } from 'react-hook-form';

/* MUI */
import Grid from '@mui/material/Grid2';

import * as yup from 'yup';

import {
  RC5ActivityTypeEnum,
  QuizContent,
  QuizCompletionEnum,
  MoveOnCriteriaEnum,
  QuestionResponse,
  QuestionGrading,
  moveOnCriteriaOptions,
  moveOnCriteriaLabels,
  QuizQuestion,
  QuestionBankApi,
  convertFromApi,
  OuterStyle,
  QuizVarations,
} from '@rapid-cmi5/cmi5-build-common';
import {
  ENUM_GROUP,
  REQUIRED_ERROR,
  REQUIRED_ENTRY,
  SPECIFY_AT_LEAST_ONE_ERROR,
  defaultQuestion,
  FormControlIntegerField,
  FormControlSelectField,
  FormControlTextField,
  FormControlUIProvider,
  FormCrudType,
  FormFieldArray,
  FormStateType,
  MiniForm,
  tFormFieldRendererProps,
  ButtonModalMinorUi,
  useQuizBankApi,
} from '@rapid-cmi5/ui';

import { useState } from 'react';
import { featureFlagShouldShowKSATs } from '../../../featureFlags';
import { toTitleCase } from '../../../shared/forms/formUtils';
import LrsHeaderWithDetails from '../../../shared/forms/LrsStatementHelper';
import { KSATsFieldGroup } from '../../ksats/components/KSATsFieldGroup';
import AddToQuizBankForm from '../../quizBank/components/AddToQuizBankModal';
import QuizBankSearchForm from '../../quizBank/components/SearchQuizBankModal';
import { QuizQuestionsFieldGroup } from './QuizQuestionsFieldGroup';

export function requireField<T>(value: T | undefined | null, field: string): T {
  if (value === undefined || value === null) {
    throw new Error(`Missing "${field}" in quiz bank question`);
  }
  return value;
}

export const QuizForm = ({
  activityType,
  contextMenu,
  crudType,
  defaultFormData,
  deleteButton,
  innerSx,
  outerSx,
  outerStyle,
  onSave,
}: {
  activityType: QuizVarations;
  contextMenu?: JSX.Element;
  crudType: FormCrudType;
  defaultFormData: QuizContent;
  deleteButton?: JSX.Element;
  handleCloseModal?: () => void;
  innerSx?: SxProps;
  outerSx?: SxProps;
  outerStyle?: OuterStyle;
  onSave: (activity: RC5ActivityTypeEnum, data: any) => void;
}) => {
  const [isSearchBankOpen, setIsSearchBankOpen] = useState(false);
  const [bankQuestion, setBankQuestion] = useState<QuizQuestion | null>(null);
  const { isQuizBankEnabled } = useQuizBankApi();
  /* Lesson Theme */
  const validationSchema = yup.object().shape({
    //cmi5QuizId: read-only field auto populated/updated
    completionRequired: ENUM_GROUP(QuizCompletionEnum, false), // Optional for backward compatibility
    moveOnCriteria: ENUM_GROUP(MoveOnCriteriaEnum, true),
    passingScore: yup
      .number()
      .typeError('Должно быть целым числом')
      .required(REQUIRED_ERROR)
      .integer('Должно быть целым числом')
      .min(0, 'Минимальное значение — 0')
      .max(100, 'Максимальное значение — 100'),
    ksats: yup.array().of(
      yup.object().optional().shape({
        element_identifier: REQUIRED_ENTRY,
      }),
    ),
    questions: yup
      .array()
      .of(
        yup.object().shape({
          question: REQUIRED_ENTRY,
          type: ENUM_GROUP(QuestionResponse, true),
          typeAttributes: yup.object().shape({
            correctAnswer: yup.mixed(), // string or number
            grading: ENUM_GROUP(QuestionGrading, true),
            options: yup
              .array()
              .of(
                yup.object().shape({
                  text: REQUIRED_ENTRY,
                }),
              )
              .min(1, SPECIFY_AT_LEAST_ONE_ERROR),
          }),
        }),
      )
      .min(1, SPECIFY_AT_LEAST_ONE_ERROR),
  });

  const onSaveAction = (data: any) => {
    // rename questionids to match quizName
    if (data?.questions && data.questions.length > 0) {
      const idPrefix = `${data.cmi5QuizId}_q`;
      data.questions.forEach((question: any, index: number) => {
        question.cmi5QuestionId = `${idPrefix}${index + 1}`;
      });
    }

    // Sync completionRequired with moveOnCriteria for backward compatibility
    // This ensures both fields have the same value so existing code that reads completionRequired will work
    if (data?.moveOnCriteria) {
      data.completionRequired = data.moveOnCriteria;
    }

    if (onSave) {
      onSave(RC5ActivityTypeEnum.quiz, data as QuizContent);
    }
  };

  /**
   * Returns form fields unique to this form
   * @param {UseFormReturn} formMethods React hook form methods
   * @param {FormStateType} formState React hook form state fields (ex. errors, isValid)
   * @return {JSX.Element} Render elements
   */
  const getFormFields = (
    formMethods: UseFormReturn,
    formState: FormStateType,
  ): JSX.Element => {
    const { control, getValues, setValue } = formMethods;
    const { errors } = formState;

    /**
     * Renumbers the question ids based on reordering
     */
    const handleReorderQuestions = () => {
      const questions = getValues('questions');
      questions.forEach((_question: any, index: number) => {
        setValue(`questions[${index}].cmi5QuestionId`, `q${index + 1}`);
      });
    };

    const mapBankQuestionToFormQuestion = (
      question: QuestionBankApi,
      index: number,
    ): QuizQuestion => {
      const converted = convertFromApi(question);
      converted.cmi5QuestionId = `q${index + 1}`;
      return converted;
    };

    const handleModalResponse = (selectedQuestions: QuestionBankApi[]) => {
      const existingQuestions = getValues('questions') || [];

      const mappedQuestions = selectedQuestions.map((question, idx) =>
        mapBankQuestionToFormQuestion(question, existingQuestions.length + idx),
      );

      const updatedQuestions = [...existingQuestions, ...mappedQuestions].map(
        (question, index) => ({
          ...question,
          cmi5QuestionId: `q${index + 1}`,
        }),
      );

      setValue('questions', updatedQuestions, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setIsSearchBankOpen(false);
    };
    return (
      <>
        <Grid size={3}>
          <FormControlTextField
            control={control}
            placeholder="Идентификатор активности"
            name={'cmi5QuizId'}
            label="Идентификатор активности"
            error={Boolean(errors?.cmi5QuizId)}
            helperText={errors?.cmi5QuizId?.message}
            readOnly={crudType === FormCrudType.view}
            required
          />
        </Grid>

        <Grid size={4}>
          <FormControlIntegerField
            {...formMethods}
            control={control}
            error={Boolean(errors?.passingScore)}
            helperText={errors?.passingScore?.message}
            name={'passingScore'}
            label="Проходной %"
            readOnly={crudType === FormCrudType.view}
            required
          />
        </Grid>
        <Grid size={4}>
          <FormControlSelectField
            control={control}
            name={'moveOnCriteria'}
            required
            label="Критерий перехода"
            error={Boolean(errors?.moveOnCriteria)}
            helperText={errors?.moveOnCriteria?.message}
            readOnly={crudType === FormCrudType.view}
          >
            {moveOnCriteriaOptions.map((item) => (
              <MenuItem key={item} value={item}>
                {moveOnCriteriaLabels[item] ?? item}
              </MenuItem>
            ))}
          </FormControlSelectField>
        </Grid>
        <Grid size={11}>
          <FormControlTextField
            control={control}
            placeholder="Заголовок"
            name={'title'}
            label="Заголовок"
            error={Boolean(errors?.title)}
            helperText={errors?.title?.message}
            readOnly={crudType === FormCrudType.view}
          />
        </Grid>

        {bankQuestion && isQuizBankEnabled && (
          <AddToQuizBankForm
            closeModal={() => setBankQuestion(null)}
            question={bankQuestion}
          />
        )}
        {isSearchBankOpen && isQuizBankEnabled && (
          <QuizBankSearchForm
            submitForm={handleModalResponse}
            closeModal={() => setIsSearchBankOpen(false)}
            activityType={activityType}
          />
        )}
        <Grid size={12}>
          <FormFieldArray
            errors={errors?.questions}
            allowReOrder={true}
            allowSingleItemView={true}
            arrayFieldName={`questions`}
            additionalButtons={
              isQuizBankEnabled
                ? [
                    <ButtonModalMinorUi
                      aria-label="search-question-bank"
                      id="search-question-bank-button"
                      size="small"
                      onClick={() => setIsSearchBankOpen(true)}
                      startIcon={<SearchIcon fontSize="small" />}
                    >
                    Банк вопросов
                    </ButtonModalMinorUi>,
                  ]
                : []
            }
            arrayRenderItem={(props: tFormFieldRendererProps) => {
              return (
                <QuizQuestionsFieldGroup
                  crudType={crudType}
                  formProps={props}
                  activityType={activityType}
                  onAddToBank={
                    isQuizBankEnabled ? (q) => setBankQuestion(q) : undefined
                  }
                />
              );
            }}
            defaultValues={{
              ...defaultQuestion,
              cmi5QuestionId: `q${getValues('questions')?.length + 1 || 1}`,
            }}
            defaultIsExpanded={false}
            defaultSingleItemView={true}
            deleteTooltip="Удалить вопрос"
            expandId={`questions`}
            isExpandable={true}
            title="Вопросы"
            formMethods={formMethods}
            onReorderEntry={handleReorderQuestions}
          />
        </Grid>
        {featureFlagShouldShowKSATs && (
          <Grid size={11.5}>
            <KSATsFieldGroup
              formMethods={formMethods}
              crudType={crudType}
              //#REF scopedKsatsFieldName={scopedKsatsFieldName}
            />
          </Grid>
        )}

        <Grid size={11}>
          <LrsHeaderWithDetails activityType={RC5ActivityTypeEnum.quiz} />
        </Grid>
      </>
    );
  };

  return (
    <FormControlUIProvider>
      <MiniForm
        className="paper-activity"
        contextMenu={contextMenu}
        outerSx={outerSx}
        outerStyle={outerStyle}
        dataCache={defaultFormData}
        titleEndChildren={deleteButton}
        doAction={onSaveAction}
        formTitle={activityType === RC5ActivityTypeEnum.quiz ? 'Тест' : 'CTF'}
        formWidth={null}
        formSxProps={{ width: '100%', flexGrow: 1, ...innerSx, margin: 0 }}
        getFormFields={getFormFields}
        loadingButtonText="Сохранение"
        shouldAutoSave={true}
        shouldCheckIsDirty={true}
        shouldDisplaySave={false}
        showPaper={false}
        submitButtonText="Сохранить"
        validationSchema={validationSchema}
      />
    </FormControlUIProvider>
  );
};
