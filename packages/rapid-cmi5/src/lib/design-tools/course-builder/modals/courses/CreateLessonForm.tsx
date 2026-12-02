/* eslint-disable react/jsx-no-useless-fragment */
import { useState } from 'react';
import {
  FormControlTextField,
  FormControlUIProvider,
  FormStateType,
  MiniForm,
  ModalDialog,
} from '@rapid-cmi5/ui';

import * as yup from 'yup';

import { CommonAppModalState } from '@rapid-cmi5/ui';
import Grid from '@mui/material/Grid2';
import { UseFormReturn } from 'react-hook-form';

import { CreateLessonType } from '../../CourseBuilderApiTypes';
import { UNIQUE_NAME_GROUP } from '@rapid-cmi5/ui';
import { createNewLessonModalId } from '../../../rapidcmi5_mdx/modals/constants';

export function CreateLessonForm({
  defaultData,
  modalObj,
  handleCloseModal,
  handleModalAction,
  onCreateLesson,
}: {
  defaultData: CreateLessonType;
  modalObj: CommonAppModalState;
  handleCloseModal: () => void;
  handleModalAction: (
    modalId: string,
    buttonAction: number,
    data?: any,
  ) => void;
  onCreateLesson: (req: CreateLessonType) => void;
}) {
  const validationSchema = yup.object().shape({
    auName: UNIQUE_NAME_GROUP(
      'existingAuNames',
      'Урок с таким именем уже существует',
    ),
    // courseName: auto-filled in - readOnly
    // existingAuNames: sibling list read by UNIQUE_NAME_GROUP - not validated
  });

  const onCancel = () => {
    handleCloseModal();
  };

  const onClose = () => {
    handleCloseModal();
  };

  const onResponse = (isSuccess: boolean, data: any, message: string) => {
    if (isSuccess) {
      handleModalAction(modalObj.type, 1, data);
    }
  };

  const [createLessonInstructions, setCreateLessonInstructions] = useState('');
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
    const { control, getValues } = formMethods;
    const { errors } = formState;
        setCreateLessonInstructions(
      `Этот урок будет создан в курсе с названием ${getValues('courseName')}.`,
    );

    return (
      <>
        <Grid size={12}>
          <FormControlTextField
            control={control}
            error={Boolean(errors?.auName)}
            helperText={errors?.auName?.message}
            name="auName"
            required
            label="Название урока"
            readOnly={false}
          />
        </Grid>
      </>
    );
  };

  return (
    <ModalDialog
      testId={createNewLessonModalId}
      buttons={[]}
      dialogProps={{
        open: modalObj.type === createNewLessonModalId,
      }}
      maxWidth="xs"
    >
      <FormControlUIProvider>
        <MiniForm
          dataCache={defaultData}
          doAction={onCreateLesson}
                    formTitle="Создать урок AU"
          getFormFields={getFormFields}
          instructions={createLessonInstructions}
          submitButtonText="Создать"
          successToasterMessage="Урок AU успешно создан"
          onClose={onClose}
          onCancel={onCancel}
          onResponse={onResponse}
          validationSchema={validationSchema}
        />
      </FormControlUIProvider>
    </ModalDialog>
  );
}

export default CreateLessonForm;

