import { CreateNewFolder, FolderOpen } from '@mui/icons-material';
import { List, alpha, useTheme } from '@mui/material';
import {
  getSvgStyleIcon,
  StyleIconTypeEnum,
} from '../../styles/styleSvgConstants';
import OptionCard from './OptionCard';
import { GlassCard } from './GlassCard';

interface OptionDocumentation {
  title: string;
  content: string;
}

const documentation: Record<string, OptionDocumentation> = {
  clone: {
    title: 'Клонировать Git-репозиторий',
    content: `Клонируйте удалённый Git-репозиторий по HTTPS с помощью токена личного доступа (PAT)

## Шаги:
1. Выберите локальную папку, в которую будет клонирован репозиторий
2. Введите URL репозитория (в формате HTTPS)
3. Укажите токен личного доступа для аутентификации
4. Репозиторий будет клонирован в выбранное место

**Примечание:** Если вы уже клонировали репозиторий на локальный компьютер, можете вместо этого воспользоваться вариантом «Открыть существующий репозиторий», чтобы работать с ним напрямую

## Токен личного доступа:
- **GitHub:** Settings → Developer settings → Personal access tokens
- **GitLab:** Preferences → Access Tokens
- Убедитесь, что у токена есть права \`repo\` или \`read_repository\``,
  },
  open: {
    title: 'Открыть существующий репозиторий',
    content: `Откройте Git-репозиторий, который уже существует на вашем локальном компьютере

## Требования:
- Папка должна содержать каталог \`.git\`
- Репозиторий должен быть должным образом инициализирован с помощью Git

## Этот вариант идеален, когда:
- Вы уже клонировали репозиторий с помощью Git CLI
- Вы клонировали репозиторий другим Git-клиентом
- Вы хотите работать с существующим локальным репозиторием

В браузере Git использует стандартный каталог \`.git\` для коммитов, веток и индексации. Конфигурация хранится в \`.git/rapid-config\` и копируется один раз из \`.git/config\` при открытии существующего репозитория. Изменения конфигурации в браузере не обновляют настройки Git настольного приложения. Для репозиториев, созданных в браузере, необходимо настроить remote и upstream в настольном Git-клиенте перед push или pull. Хуки и подмодули в браузерном режиме не поддерживаются.`,
  },
  create: {
    title: 'Создать новый репозиторий',
    content: `Инициализируйте новый Git-репозиторий в новой папке проекта

## Шаги:
1. Выберите родительский каталог на вашем компьютере
2. Укажите имя для новой папки проекта
3. Будет создана новая папка с инициализированным Git
4. Начните создавать содержимое курса CMI5

## Этот вариант:
- Создаст новый каталог с указанным вами именем
- Инициализирует Git в новом каталоге
- Настроит базовую структуру проекта CMI5
- Создаст первый коммит

**Идеально для создания абсолютно нового курса CMI5 с нуля**`,
  },
};

export type ProductionModeSelectionProps = {
  openLocalFolder: () => void;
  cloneRepo: () => void;
  onShowDocumentation?: (doc: OptionDocumentation) => void;
  createRepo: () => void;
  isElectron?: boolean;
  isDisabled?: boolean;
};

export default function ProductionModeSelection({
  openLocalFolder,
  cloneRepo,
  onShowDocumentation,
  createRepo,
  isElectron = false,
  isDisabled = false,
}: ProductionModeSelectionProps) {
  const handleShowDocs = (key: string) => {
    if (onShowDocumentation) {
      onShowDocumentation(documentation[key]);
    }
  };
  const theme = useTheme();
  const { palette } = theme;
  const ariaLabelId = 'production-mode';
  return (
    <GlassCard
      ariaLabelId={ariaLabelId}
      title="Рабочий режим"
      icon={<CreateNewFolder sx={{ color: 'white' }} />}
    >
            <nav aria-labelledby={ariaLabelId}>
        <List sx={{ p: 0 }}>
          {/* Clone Git Repository */}
          <OptionCard
            data-testid="clone-repo-button"
            title={'Клонировать Git-репозиторий'}
            handleSelect={cloneRepo}
            handleShowDocs={() => handleShowDocs('clone')}
            disabled={isDisabled}
            icon={
              getSvgStyleIcon(StyleIconTypeEnum.GIT, {
                fontSize: 'inherit',
                color: alpha(palette.primary.main, 0.9),
              }) || <></>
            }
            subText={<>Клонировать удалённый Git-репозиторий на компьютер</>}
          />
          {/* Open Existing Repository */}
          {!isElectron && (
            <OptionCard
              data-testid="open-repo-button"
              title={'Открыть существующий проект'}
              handleSelect={() => openLocalFolder()}
              handleShowDocs={() => handleShowDocs('open')}
              disabled={isDisabled}
              icon={<FolderOpen />}
              subText={<>Выбрать существующий Git-проект на компьютере</>}
            />
          )}
          {/* Open Existing Repository */}
          {isElectron && (
            <OptionCard
              data-testid="open-repo-button"
              title={'Открыть существующий проект'}
              handleSelect={() => openLocalFolder()}
              handleShowDocs={() => handleShowDocs('open')}
              disabled={isDisabled}
              icon={<FolderOpen />}
              subText={<>Выбрать существующий Git-проект на компьютере</>}
            />
          )}
          {/* Create New Repository */}
          <OptionCard
            data-testid="create-repo-button"
            title={'Создать новый проект'}
            handleSelect={() => createRepo()}
            handleShowDocs={() => handleShowDocs('create')}
            disabled={isDisabled}
            icon={<CreateNewFolder />}
            subText={<>Создать новый Git-проект на компьютере</>}
          />
        </List>
      </nav>
    </GlassCard>
  );
}
