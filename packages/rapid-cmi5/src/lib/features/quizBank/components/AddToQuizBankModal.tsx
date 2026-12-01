import {
  FormControlCheckboxField,
  FormControlUIProvider,
  FormStateType,
  MiniForm,
  ModalDialog,
  useQuizBankApi,
} from '@rapid-cmi5/ui';
import * as yup from 'yup';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Stack } from '@mui/system';
import Grid from '@mui/material/Grid2';
import LabelIcon from '@mui/icons-material/Label';
import { useState } from 'react';
import {
  Control,
  FieldValues,
  UseFormReturn,
  UseFormSetValue,
  useWatch,
} from 'react-hook-form';

import { QuizQuestion } from '@rapid-cmi5/cmi5-build-common';
import { FormatQuestionOptions, QuestionTypeChip } from './QuestionCard';

function TagInput({
  control,
  setValue,
}: {
  control: Control;
  setValue: UseFormSetValue<FieldValues>;
}) {
  const tags = (useWatch({ control, name: 'tags' }) as string[]) ?? [];
  const [tagInput, setTagInput] = useState('');

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/,$/, '');
      if (newTag && !tags.includes(newTag)) {
        setValue('tags', [...tags, newTag], { shouldValidate: true });
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setValue(
      'tags',
      tags.filter((t) => t !== tag),
      { shouldValidate: true },
    );
  };

  return (
    <>
      <TextField
        fullWidth
        size="small"
                label="Теги — нажмите Enter, чтобы добавить"
        placeholder="Добавить тег..."
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={handleTagKeyDown}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LabelIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />
      {tags.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
          {tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              color="primary"
              variant="outlined"
              onDelete={() => handleRemoveTag(tag)}
            />
          ))}
        </Box>
      )}
    </>
  );
}

export function AddToQuizBankForm({
  question,
  closeModal,
}: {
  question: QuizQuestion;
  closeModal: () => void;
}) {
  const { createQuestion } = useQuizBankApi();

  const validationSchema = yup.object().shape({
    public: yup.boolean(),
    tags: yup
      .array()
            .of(yup.string().trim().max(50, 'Каждый тег должен быть не длиннее 50 символов'))
      .max(20, 'Можно добавить не более 20 тегов'),
  });

  const doAction = async (data: { public?: boolean; tags?: string[] }) => {
    await createQuestion(data.public ?? false, data.tags ?? [], question);
    closeModal();
  };

  const getFormFields = (
    formMethods: UseFormReturn,
    _formState: FormStateType,
  ): JSX.Element => {
    const { control, setValue } = formMethods;

    return (
      <>
        <Grid size={12}>
          <Box
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              p: 1.5,
              bgcolor: 'action.hover',
            }}
          >
            <Typography variant="h4" fontWeight={600} mb={1}>
              Вопрос: {question.question}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} mb={0.75}>
              <QuestionTypeChip type={question.type} />
            </Stack>
            <Divider sx={{ mb: 1 }} />
            <FormatQuestionOptions q={question} />
          </Box>
        </Grid>

        <Grid size={12} sx={{ paddingTop: 1 }}>
          <TagInput control={control} setValue={setValue} />
        </Grid>

        {/* Whether to show question to all users*/}
        <Grid size={12}>
          <FormControlCheckboxField
            control={control}
            name="public"
                        label="Публичный"
            infoText="Публичные вопросы могут видеть и использовать другие авторы курсов."
          />
        </Grid>
      </>
    );
  };

  return (
    <ModalDialog buttons={[]} dialogProps={{ open: true }} maxWidth="sm">
      <FormControlUIProvider>
        <MiniForm
          dataCache={{
            public: true,
          }}
          doAction={doAction}
          formTitle="Добавить в банк вопросов"
          getFormFields={getFormFields}
          instructions=""
                    submitButtonText="Добавить в банк"
          successToasterMessage="Вопрос добавлен в банк"
          onClose={closeModal}
          onCancel={closeModal}
          validationSchema={validationSchema}
        />
      </FormControlUIProvider>
    </ModalDialog>
  );
}

export default AddToQuizBankForm;
