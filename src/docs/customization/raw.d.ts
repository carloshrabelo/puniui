// Vite's `?raw` imports: the file's text, used by the theme pages to list the tokens of theme.css.
declare module '*.css?raw' {
  const text: string
  export default text
}
