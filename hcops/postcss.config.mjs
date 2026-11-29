/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {
      base: true,
      utilities: true,
    },
  },
};

export default config;
