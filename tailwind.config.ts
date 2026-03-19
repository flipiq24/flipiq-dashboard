import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        tenant: {
          acquired: '#22C55E',
          stj: '#A16207',
          dbtm: '#3B82F6',
          hegemark: '#EF4444',
          flipiq: '#D8B4FE',
          devcommand: '#FDE047',
          diversified: '#EC4899',
          command: '#1D4ED8',
        },
      },
    },
  },
  plugins: [],
}
export default config
