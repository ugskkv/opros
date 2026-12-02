import {
  BlockPaddingEnum,
  ContentWidthEnum,
  DefaultAlignmentEnum,
} from '@rapid-cmi5/cmi5-build-common';

export const contentWidthDescriptions = new Map<ContentWidthEnum, string>([
  [ContentWidthEnum.None, 'Без ограничения ширины (по умолчанию)'],
  [ContentWidthEnum.Small, 'Узкая область содержимого (55% доступной ширины)'],
  [ContentWidthEnum.Medium, 'Стандартная область содержимого (75% доступной ширины)'],
  [ContentWidthEnum.Large, 'Полная ширина области содержимого'],
]);

export const blockPaddingDescriptions = new Map<BlockPaddingEnum, string>([
  [BlockPaddingEnum.None, 'Без отступов между блоками (по умолчанию)'],
  [BlockPaddingEnum.Small, 'Компактный отступ между блоками (8px)'],
  [BlockPaddingEnum.Medium, 'Стандартный отступ между блоками (32px)'],
  [BlockPaddingEnum.Large, 'Большой отступ между блоками (64px)'],
  [BlockPaddingEnum.Custom, 'Пользовательское значение отступа'],
]);

export const defaultAlignmentLabels = new Map<DefaultAlignmentEnum, string>([
  [DefaultAlignmentEnum.Left, 'По левому краю'],
  [DefaultAlignmentEnum.Center, 'По центру'],
  [DefaultAlignmentEnum.Right, 'По правому краю'],
]);

