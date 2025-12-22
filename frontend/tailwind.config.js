/** @type {import('tailwindcss').Config} */
const flowbite = require("flowbite-react/tailwind");
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    flowbite.content(),
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // カスタムカラーを追加
        'name-bgcollar': '#DBEEF4',
        'name-collar': '#4F81BD',
        'self-bgcollar': '#C6D9F1',
        'self-table-collar': '#376092',
        'custom-black': '#17375E',
        'custom-green': '#EBF1DE',
        'dark-green': '#00B050',
      },
    },
  },
  plugins: [
    flowbite.plugin(),
  ],
};
