import { commitChangesModalId } from '../../modals/constants';

import { UseFormReturn } from 'react-hook-form';

/* MUI */
import Grid from '@mui/material/Grid2';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';

import * as yup from 'yup';
import { useSelector } from 'react-redux';
import React from 'react';
import {
  DEFAULT_SLIDE_DWELL_SECONDS,
  MoveOnCriteriaEnum,
  moveOnCriteriaOptions,
} from '@rapid-cmi5/cmi5-build-common';
import { modal, FormStateType, SelectorMainUi, ModalDialog, FormControlUIProvider, MiniForm } from '@rapid-cmi5/ui';

const moveOnOptionDescriptions = new Map<string, string>([
  [
    'completed',
    'Assignable Unit (AU) считается выполненным, когда весь контент пройден.',
  ],
  [
    'passed',
    'Assignable Unit (AU) считается выполненным, когда весь контент сдан.',
  ],
  [
    'completed-and-passed',
    'Assignable Unit (AU) считается выполненным, когда весь контент пройден и сдан.',
  ],
  ['not-applicable', 'Не применимо'],
]);

export function MoveOnCriteriaForm({
  handleCloseModal,
  handleModalAction,
  currentMoveOn,
  currentSlideDwellSeconds,
}: {
  handleCloseModal: () => void;
  handleModalAction: (
    moveOn: MoveOnCriteriaEnum,
    slideDwellSeconds: number,
  ) => void;
  currentMoveOn?: MoveOnCriteriaEnum;
  currentSlideDwellSeconds?: number;
}) {
  const modalObj = useSelector(modal);

  const [moveOnCriteria, setMoveOnCriteria] = React.useState(
    currentMoveOn || MoveOnCriteriaEnum.CompletedAndPassed,
  );
  const [slideDwellSeconds, setSlideDwellSeconds] = React.useState(
    String(currentSlideDwellSeconds ?? DEFAULT_SLIDE_DWELL_SECONDS),
  );
  const parsedDwellSeconds = Number(slideDwellSeconds);
  const isDwellValid =
    slideDwellSeconds.trim() !== '' &&
    Number.isInteger(parsedDwellSeconds) &&
    parsedDwellSeconds >= 0;

  const validationSchema = yup.object().shape({
    //
  });

  const onClose = () => {
    handleCloseModal();
  };

  const onCancel = () => {
    handleCloseModal();
  };

  const onResponse = (isSuccess: boolean, data: any, message: string) => {
    if (isSuccess && isDwellValid) {
      handleModalAction(moveOnCriteria, parsedDwellSeconds);
    }
  };

  const getFormFields = (
    formMethods: UseFormReturn,
    formState: FormStateType,
  ): JSX.Element => {
    const { control, getValues, setValue, trigger } = formMethods;
    const { errors, isValid } = formState;
    return (
      <>
        <Grid size={11.5}>
          <SelectorMainUi
            defaultValue={moveOnCriteria}
            options={moveOnCriteriaOptions}
            onSelect={setMoveOnCriteria}
            listItemProps={{
              textTransform: 'capitalize',
            }}
          />
          <Typography variant="body2">
            {moveOnOptionDescriptions.get(moveOnCriteria)}
          </Typography>
        </Grid>
        <Grid size={11.5}>
          <TextField
            label="Время пребывания на слайде (секунды)"
            type="number"
            size="small"
            fullWidth
            value={slideDwellSeconds}
            onChange={(e) => setSlideDwellSeconds(e.target.value)}
            error={!isDwellValid}
            helperText={
              isDwellValid
                                ? 'Слайд без активностей засчитывается, когда обучающийся прокрутит его до конца или пробудет на нём указанное время. При 0 слайд засчитывается сразу после просмотра.'
                : 'Введите целое число секунд, 0 или больше.'
            }
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
          />
        </Grid>
      </>
    );
  };

  return (
    <ModalDialog
      testId={commitChangesModalId}
      buttons={[]}
      dialogProps={{
        open: true,
      }}
      maxWidth="sm"
    >
      <FormControlUIProvider>
        <MiniForm
          dataCache={{}}
          // doAction={handleCommit}
          formTitle="Задать критерий перехода"
          getFormFields={getFormFields}
          instructions=""
          submitButtonText="Сохранить"
          failToasterMessage="Не удалось задать критерий перехода для AU"
          //successToasterMessage="Changes Set Successfully"
          onClose={onClose}
          onCancel={onCancel}
          onResponse={onResponse}
          validationSchema={validationSchema}
        />
      </FormControlUIProvider>
    </ModalDialog>
  );
}

export default MoveOnCriteriaForm;
