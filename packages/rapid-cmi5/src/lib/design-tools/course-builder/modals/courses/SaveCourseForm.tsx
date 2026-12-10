import {
  ModalDialog,
  FormControlTextField,
  FormControlUIProvider,
  FormStateType,
  MiniForm,
  FormControlCheckboxField,
  FormControlPassword,
  CommonAppModalState,
  NAME_GROUP_OPT,
  useToaster,
} from '@rapid-cmi5/ui';
import Grid from '@mui/material/Grid2';

import { Alert } from '@mui/material';
import * as yup from 'yup';

import { UseFormReturn } from 'react-hook-form';
import { SuperSaveFormType } from '../../CourseBuilderApiTypes';

import {
  cacheWarning,
  saveCourseFileModalId,
} from '../../../rapidcmi5_mdx/modals/constants';
import { useCallback, useContext, useEffect, useState } from 'react';
import { GitContext } from '../../GitViewer/session/GitContext';
import { useDispatch, useSelector } from 'react-redux';
import { RC5Context } from '../../../rapidcmi5_mdx/contexts/RC5Context';
import {
  courseOperations,
  updateDirtyDisplay,
} from '../../../../redux/courseBuilderReducer';

export function SaveCourseForm({
  defaultData,
  modalId = saveCourseFileModalId,
  modalObj,
  handleCloseModal,
  handleModalAction,
}: {
  defaultData: SuperSaveFormType;
  modalId?: string;
  modalObj: CommonAppModalState;
  handleCloseModal: () => void;
  handleModalAction: (
    modalId: string,
    buttonAction: number,
    data?: any,
  ) => void;
}) {
  const {
    currentGitConfig,
    handleCommit,
    handlePushRepo,
    handleStageAll,
    isRepoConnectedToRemote,
  } = useContext(GitContext);
  const { discardLessonChanges, saveCourseFile, sendMessage } =
    useContext(RC5Context);

  const displayToaster = useToaster();
  const dispatch = useDispatch();
  const courseOperationsSet = useSelector(courseOperations);

  const [superSaveData, setSuperData] =
    useState<SuperSaveFormType>(defaultData);

  const [saveError, setSaveErrorMessage] = useState<string | null>(null);
  const [saveProgressMessage, setSaveProgressMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const handleFormChanges = (data: any) => {
    setSuperData(data);
  };

  // This use effect generates a standard default commit based on the files added, edited, or deleted
  useEffect(() => {
    const courseOperationsList = Object.entries(courseOperationsSet).map(
      ([filepath, operation]) =>
        'File: ' + filepath + ', Operation: ' + operation,
    );
    const defaultCommit = courseOperationsList.join('\n');

    if (
      !superSaveData.commit.commitMessage ||
      superSaveData.commit.commitMessage === ''
    ) {
      setSuperData((prev) => {
        return {
          ...prev,
          commit: {
            ...prev.commit,
            commitMessage: defaultCommit,
          },
        };
      });
    }
  }, [courseOperationsSet]);

  const handleSaveFileActions = useCallback(
    async (whichButton: number, meta?: any) => {
      setIsSaving(false);
      if (whichButton === 0) {
        handleCloseModal();
        await discardLessonChanges();
      } else if (whichButton === 1) {
        handleCloseModal();
        return;
      } else if (whichButton === 2) {
        console.time('saveCourseFile');
        setIsSaving(true);

                let successMessage = 'Файлы сохранены локально';
        if (
          isRepoConnectedToRemote &&
          superSaveData.shouldAutoCommit &&
          superSaveData.shouldAutoPush
        ) {
          successMessage = 'Файлы сохранены и отправлены в удалённый репозиторий';
        } else if (isRepoConnectedToRemote && superSaveData.shouldAutoPush) {
          successMessage = 'Файлы сохранены и отправлены в удалённый репозиторий';
        } else if (superSaveData.shouldAutoCommit) {
          successMessage = 'Файлы сохранены и зафиксированы локально';
        }
        try {
          setSaveProgressMessage('Сохранение файлов курса...');

          const changedFiles = await saveCourseFile();
          console.timeEnd('saveCourseFile');

          setSaveProgressMessage('Обновление изменённых файлов...');
          // @Aaron My Attempt to fix a bug where all files do not get staged

          // Stage
          setSaveProgressMessage('Подготовка файлов...');
          const stagePath = changedFiles;

          await handleStageAll(false, stagePath);

          //Commit
          if (superSaveData.shouldAutoCommit) {
            setSaveProgressMessage('Фиксация изменений...');
            console.log('superSaveData.commit', superSaveData.commit);
            await handleCommit(superSaveData.commit);
          }

          //Push
          if (superSaveData.shouldAutoPush && isRepoConnectedToRemote) {
            setSaveProgressMessage('Отправка в удалённый репозиторий...');
            console.log('superSaveData.push', superSaveData.push);
            await handlePushRepo(superSaveData.push);
          }

          setIsSaving(false);
        } catch (e: any) {
          console.log('e while saving', e);
          //setSaveProgressMessage('Error ' + saveProgressMessage);
          const errorInfo = {
            name: e?.name,
            message: e?.message,
            stack: e?.stack,
          };
          setSaveErrorMessage(errorInfo.message);
          setIsSaving(false);
          return;
        }
        displayToaster({
          message: successMessage,
          severity: 'success',
        });
      }

      delay(2000);

      dispatch(updateDirtyDisplay({ counter: 0 }));

      handleModalAction(modalId, 2, superSaveData);
    },
    [
      superSaveData,
      discardLessonChanges,
      dispatch,
      displayToaster,
      handleCloseModal,
      handleCommit,
      handleModalAction,
      handlePushRepo,
      handleStageAll,
      modalId,
      saveCourseFile,
      sendMessage,
      setIsSaving,
      isRepoConnectedToRemote,
    ],
  );

  const validationSchema = yup.object().shape({
    username: NAME_GROUP_OPT,
  });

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
    const { control, getValues, setValue, trigger, watch } = formMethods;
    const { errors, isValid } = formState;

    const theData = getValues();
    if (Object.keys(theData).length === 0) {
      return <div />;
    }

    const shouldCommit = watch('shouldAutoCommit');
    const shouldPush = watch('shouldAutoPush');
    return (
      <>
        {/* {!isRepoConnectedToRemote && (
          <>

            <Grid size={12}>
              <Alert severity="warning">
                <Stack direction="column">
                  It is highly recommended that you use Version Control to back
                  up your work.
                  <ButtonMinorUi
                    sx={{ marginTop: 1, paddingRight: 1, maxWidth: '200px' }}
                    color="warning"
                    startIcon={<AddIcon />}
                    onClick={handleAddRemoteBeforeSave}
                  >
                    Add Remote
                  </ButtonMinorUi>
                </Stack>
              </Alert>
            </Grid>
          </>
        )} */}

        <>
          {shouldCommit && (
            <Grid size={11.5}>
              <FormControlTextField
                control={control}
                error={Boolean(errors?.commit?.commitMessage)}
                helperText={errors?.commit?.commitMessage?.message}
                name="commit.commitMessage"
                required
                label="Сообщение коммита"
                multiline={true}
                maxRows={8}
                readOnly={false}
              />
            </Grid>
          )}
          <Grid
            size={12}
            sx={{
              display: 'flex',
              flexDirection: 'row',
            }}
          >
            <FormControlCheckboxField
              control={control}
              name={'shouldAutoCommit'}
              label="Зафиксировать изменения"
              infoText={cacheWarning}
            />
            {isRepoConnectedToRemote && (
              <FormControlCheckboxField
                control={control}
                name={'shouldAutoPush'}
                label="Отправить в удалённый репозиторий"
                infoText={
                  <>
                    Отправить коммиты в привязанный удалённый репозиторий
                    <br />
                    <i>{currentGitConfig.remoteRepoUrl}</i>
                  </>
                }
              />
            )}
          </Grid>
          {shouldPush && isRepoConnectedToRemote && (
            <>
              <Grid size={6}>
                <FormControlTextField
                  control={control}
                  error={Boolean(errors?.push?.repoUsername)}
                  helperText={errors?.push?.repoUsername?.message}
                  name="push.repoUsername"
                  placeholder="user.name"
                  required
                  label="Имя пользователя"
                  readOnly={false}
                />
              </Grid>
              <Grid size={6}>
                <FormControlPassword
                  control={control}
                  error={Boolean(errors?.push?.repoPassword)}
                  helperText={errors?.push?.repoPassword?.message}
                  name="push.repoPassword"
                  placeholder="personal access token"
                  required
                  label="Пароль"
                  readOnly={false}
                />
              </Grid>
            </>
          )}
        </>

        {saveError && (
          <Grid size={12}>
            <Alert
              onClose={() => {
                setSaveErrorMessage(null);
                setSaveProgressMessage('');
              }}
              severity="error"
            >
              {saveError}
            </Alert>
          </Grid>
        )}
      </>
    );
  };

  return (
    <ModalDialog
      testId={modalId}
      buttons={['Отменить изменения', 'Отмена', 'Сохранить']}
      dialogProps={{
        fullWidth: true,
        open: modalObj.type === modalId,
      }}
      disableButtons={isSaving}
      handleAction={(whichButton) =>
        handleSaveFileActions(whichButton, modalObj.meta)
      }
      maxWidth={saveError ? 'lg' : 'sm'}
    >
      <FormControlUIProvider>
        <MiniForm
          autoSaveDebounceTime={100}
          dataCache={superSaveData}
          doAction={handleFormChanges}
          formTitle={modalObj?.meta?.title || 'Сохранить изменения?'}
          formWidth="100%"
          getFormFields={getFormFields}
          instructions=""
          isOverrideSubmitting={isSaving}
          savingButtonText={saveProgressMessage}
          submitButtonText="Сохранить"
          shouldAutoSave={true}
          shouldOverrideIsSubmitting={true}
          shouldShowAutoSaveIndicator={false}
          shouldDisplaySave={false}
          showInternalError={true}
          successToasterMessage="Успешно сохранено"
          validationSchema={validationSchema}
        />
      </FormControlUIProvider>
    </ModalDialog>
  );
}

export default SaveCourseForm;
