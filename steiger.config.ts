import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      'fsd/ambiguous-slice-names': 'off',
      'fsd/excessive-slicing': 'off',
      'fsd/forbidden-imports': 'error',
      'fsd/inconsistent-naming': 'off',
      'fsd/insignificant-slice': 'off',
      'fsd/no-layer-public-api': 'off',
      'fsd/no-public-api-sidestep': 'error',
      'fsd/no-reserved-folder-names': 'off',
      'fsd/no-segmentless-slices': 'off',
      'fsd/no-segments-on-sliced-layers': 'off',
      'fsd/no-ui-in-app': 'off',
      'fsd/public-api': 'error',
      'fsd/repetitive-naming': 'off',
      'fsd/segments-by-purpose': 'off',
      'fsd/shared-lib-grouping': 'off',
      'fsd/typo-in-layer-name': 'off',
      'fsd/no-processes': 'off',
    },
  },
])
