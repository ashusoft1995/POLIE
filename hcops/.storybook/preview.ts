import type { Preview } from '@storybook/react';
import '../styles/globals.css';
import i18n from '../lib/i18n';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'responsive',
    },
  },
  decorators: [
    (Story) => {
      // Initialize i18n for stories
      if (!i18n.isInitialized) {
        i18n.init();
      }
      return <Story />;
    },
  ],
};

export default preview;
